import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";
import { decide, hostAllowed, ipv4Cidr, isPublicAddress, startEgressProxy } from "./egress.ts";

const ALLOW = ["pypi.org", "github.com"];
const head = (target: string) => `CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\n\r\n`;

test("allowlist matches the domain and its subdomains, never lookalikes or IP literals", () => {
  for (const h of ["pypi.org", "files.pypi.org", "PYPI.ORG", "api.github.com."]) assert.ok(hostAllowed(h, ALLOW), h);
  for (const h of ["evilpypi.org", "pypi.org.evil.com", "github.co", "1.2.3.4", "localhost", "", "pypi.org:443"]) {
    assert.ok(!hostAllowed(h, ALLOW), h);
  }
});

test("* admits any domain name but never an IP literal", async () => {
  assert.ok(hostAllowed("news.example.org", ["*"]));
  assert.ok(!hostAllowed("1.2.3.4", ["*"]));
  assert.ok(!hostAllowed("localhost", ["*"]));
  const internal = async () => ["10.0.0.7"];
  assert.equal((await decide(head("intranet.example.com:443"), ["*"], internal)).ok, false, "still public addresses only");
});

test("only globally routable unicast addresses are public", () => {
  for (const ip of ["151.101.0.223", "140.82.112.3", "2a04:4e42::223"]) assert.ok(isPublicAddress(ip), ip);
  for (const ip of [
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.1.1", "100.86.7.61", "100.64.0.1", "169.254.169.254",
    "0.0.0.0", "224.0.0.1", "255.255.255.255", "::1", "::", "fc00::1", "fe80::1", "::ffff:127.0.0.1", "2001:db8::1",
  ]) {
    assert.ok(!isPublicAddress(ip), ip);
  }
});

test("decide: CONNECT to an allowlisted host on 443 resolving to public addresses only", async () => {
  const pub = async () => ["151.101.0.223"];
  assert.deepEqual(await decide(head("pypi.org:443"), ALLOW, pub), { ok: true, host: "pypi.org", address: "151.101.0.223" });
  assert.equal((await decide(head("pypi.org:80"), ALLOW, pub)).ok, false, "port 80");
  assert.equal((await decide(head("example.com:443"), ALLOW, pub)).ok, false, "not allowlisted");
  assert.equal((await decide("GET http://pypi.org/ HTTP/1.1\r\n\r\n", ALLOW, pub)).ok, false, "plain HTTP");
  // DNS rebinding / internal answers: any non-public answer refuses the whole tunnel.
  const mixed = async () => ["151.101.0.223", "127.0.0.1"];
  assert.equal((await decide(head("pypi.org:443"), ALLOW, mixed)).ok, false, "mixed answers");
  const tailnet = async () => ["100.121.58.122"];
  assert.equal((await decide(head("pypi.org:443"), ALLOW, tailnet)).ok, false, "tailnet address");
  const nx = async () => { throw new Error("ENOTFOUND"); };
  assert.equal((await decide(head("pypi.org:443"), ALLOW, nx)).ok, false, "unresolvable");
});

test("fake-IP opt-in accepts only its own range, and only for allowlisted names", async () => {
  const fake = ipv4Cidr("198.18.0.0/15");
  assert.ok(fake("198.18.0.25") && fake("198.19.255.1") && !fake("198.20.0.1") && !fake("10.0.0.1"));
  const r = async () => ["198.18.0.25"];
  assert.equal((await decide(head("pypi.org:443"), ALLOW, r)).ok, false, "off by default");
  assert.equal((await decide(head("pypi.org:443"), ALLOW, r, fake)).ok, true, "opted in");
  assert.equal((await decide(head("example.com:443"), ALLOW, r, fake)).ok, false, "allowlist still applies");
  const internal = async () => ["198.18.0.25", "10.0.0.5"];
  assert.equal((await decide(head("pypi.org:443"), ALLOW, internal, fake)).ok, false, "other private answers still refused");
  assert.throws(() => ipv4Cidr("198.18.0.0"), /CIDR/);
});

test("the proxy refuses over its socket and audits every decision", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "egress-"));
  const sock = nodePath.join(dir, "v.sock_3128");
  const audit = nodePath.join(dir, "egress.log");
  const proxy = startEgressProxy({ socketPath: sock, allow: () => ALLOW, auditPath: audit, resolve: async () => ["127.0.0.1"] });
  const ask = (req: string) =>
    new Promise<string>((resolve, reject) => {
      const c = net.connect(sock, () => c.write(req));
      let out = "";
      c.on("data", (d) => (out += d.toString()));
      c.on("end", () => resolve(out));
      c.on("error", reject);
    });
  try {
    await new Promise((r) => setTimeout(r, 50));
    assert.match(await ask(head("example.com:443")), /^HTTP\/1\.1 403 .*allowlist/s);
    assert.match(await ask(head("pypi.org:443")), /^HTTP\/1\.1 403 .*non-public address 127\.0\.0\.1/s);
    assert.match(await ask("GET http://pypi.org/ HTTP/1.1\r\n\r\n"), /^HTTP\/1\.1 403 .*only CONNECT/s);
    const lines = (await fs.readFile(audit, "utf8")).trim().split("\n").map((l) => JSON.parse(l));
    assert.equal(lines.length, 3);
    assert.ok(lines.every((l) => l.decision === "deny"));
    assert.equal((await fs.stat(audit)).mode & 0o777, 0o600);
  } finally {
    proxy.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
});
