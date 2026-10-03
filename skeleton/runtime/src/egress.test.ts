import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";
import * as http from "node:http";
import * as https from "node:https";
import * as tls from "node:tls";
import { decide, hostAllowed, ipv4Cidr, isPublicAddress, startEgressProxy } from "./egress.ts";
import { EgressCa } from "./egress-ca.ts";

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

/** CONNECT through the proxy socket, then speak HTTPS to whatever answers, trusting `ca`. */
async function viaProxy(sock: string, host: string, ca: string, headers: Record<string, string>): Promise<{ status: number; body: string }> {
  const raw = net.connect(sock);
  await new Promise<void>((resolve, reject) => {
    raw.once("error", reject);
    raw.write(head(`${host}:443`));
    raw.once("data", (d) => (String(d).startsWith("HTTP/1.1 200") ? resolve() : reject(new Error(String(d)))));
  });
  return new Promise((resolve, reject) => {
    const req = https.request(
      { host, port: 443, defaultPort: 443, path: "/echo?q=1", headers, createConnection: () => tls.connect({ socket: raw, servername: host, ca }) },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, body }));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

test("an injected host: TLS terminated with the platform CA, header added, Host pinned", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "egress-inject-"));
  const proxyCa = EgressCa.open(nodePath.join(dir, "platform"));
  const upstreamCa = EgressCa.open(nodePath.join(dir, "upstream"));
  assert.equal((await fs.stat(nodePath.join(dir, "platform", "egress-ca", "ca.key"))).mode & 0o777, 0o600);
  const upstream = https.createServer({ SNICallback: (name, cb) => cb(null, upstreamCa.contextFor(name)) }, (req, res) => {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ headers: req.headers, url: req.url }));
  });
  await new Promise<void>((r) => upstream.listen(0, "127.0.0.1", r));
  const port = (upstream.address() as net.AddressInfo).port;
  const sock = nodePath.join(dir, "egress.sock");
  const audit = nodePath.join(dir, "egress.log");
  const proxy = startEgressProxy({
    socketPath: sock,
    allow: () => ["api.example.com"],
    auditPath: audit,
    resolve: async () => ["93.184.216.34"],
    inject: [{ host: "api.example.com", header: "X-Api-Key", value: "Bearer s3cr3t-value" }],
    ca: proxyCa,
    dialUpstream: (address, host) => {
      assert.equal(address, "93.184.216.34", "upstream is the address that was checked");
      return tls.connect({ host: "127.0.0.1", port, servername: host, ca: upstreamCa.certPem });
    },
  });
  try {
    const ok = await viaProxy(sock, "api.example.com", proxyCa.certPem, { "x-api-key": "forged-by-tenant", accept: "application/json" });
    assert.equal(ok.status, 200);
    const seen = JSON.parse(ok.body) as { headers: Record<string, string>; url: string };
    assert.equal(seen.headers["x-api-key"], "Bearer s3cr3t-value", "the proxy's value replaces the tenant's");
    assert.equal(seen.headers.accept, "application/json");
    assert.equal(seen.url, "/echo?q=1");

    const misdirected = await viaProxy(sock, "api.example.com", proxyCa.certPem, { host: "other.example.com" });
    assert.equal(misdirected.status, 421, "the credential only goes to the host the tunnel was checked for");

    await assert.rejects(viaProxy(sock, "api.example.com", upstreamCa.certPem, {}), /self.signed|unable to (get|verify)|certificate/i,
      "a client that does not trust the platform CA does not accept the proxy's certificate");

    const log = await fs.readFile(audit, "utf8");
    assert.match(log, /"decision":"inject".*"path":"\/echo".*"headers":\["X-Api-Key"\]/);
    assert.ok(!log.includes("s3cr3t") && !log.includes("q=1"), "the audit log has neither the value nor the query");
  } finally {
    proxy.close();
    upstream.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test("an upstream with a certificate for another name is refused, not trusted", async () => {
  const dir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "egress-inject-"));
  const proxyCa = EgressCa.open(nodePath.join(dir, "platform"));
  const upstreamCa = EgressCa.open(nodePath.join(dir, "upstream"));
  const upstream = https.createServer({ SNICallback: (_n, cb) => cb(null, upstreamCa.contextFor("wrong.example.com")) }, (_q, res) => res.end("x"));
  await new Promise<void>((r) => upstream.listen(0, "127.0.0.1", r));
  const port = (upstream.address() as net.AddressInfo).port;
  const sock = nodePath.join(dir, "egress.sock");
  const proxy = startEgressProxy({
    socketPath: sock,
    allow: () => ["api.example.com"],
    auditPath: nodePath.join(dir, "egress.log"),
    resolve: async () => ["93.184.216.34"],
    inject: [{ host: "api.example.com", header: "X-Api-Key", value: "v" }],
    ca: proxyCa,
    dialUpstream: (_a, host) => tls.connect({ host: "127.0.0.1", port, servername: host, ca: upstreamCa.certPem }),
  });
  try {
    const r = await viaProxy(sock, "api.example.com", proxyCa.certPem, {});
    assert.equal(r.status, 502);
    assert.match(r.body, /altnames|does not match|hostname/i);
  } finally {
    proxy.close();
    upstream.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
});
