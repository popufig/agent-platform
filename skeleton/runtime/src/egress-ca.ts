/**
 * The platform's egress CA: signs the certificates the egress proxy presents for the few
 * hosts it injects credentials for (decision #85). One per install, created on first use:
 *
 *   <stateDir>/egress-ca/     0700
 *     ca.key                  0600  never leaves the host
 *     ca.pem                  0644  delivered into the sandboxes of Agents with injections
 *
 * Only sandboxes of an Agent with at least one injected credential trust it, and the proxy
 * only terminates TLS for exactly those hosts; every other connection stays an end-to-end
 * tunnel. The OpenSSL CLI does the X.509 work (Node can verify certificates, not issue
 * them); it runs once per host per day.
 */
import * as crypto from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import * as nodePath from "node:path";
import * as os from "node:os";
import * as tls from "node:tls";
import { spawnSync } from "node:child_process";

const LEAF_DAYS = 7;
const LEAF_REFRESH_MS = 24 * 3600_000;

function openssl(args: string[], cwd: string): void {
  const r = spawnSync("openssl", args, { cwd, encoding: "utf8" });
  if (r.error) throw new Error(`openssl is required for credential injection: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`openssl ${args[0]} failed: ${r.stderr || r.stdout}`);
}

export class EgressCa {
  readonly certPem: string;
  readonly #dir: string;
  readonly #leaves = new Map<string, { ctx: tls.SecureContext; at: number }>();

  private constructor(dir: string, certPem: string) {
    this.#dir = dir;
    this.certPem = certPem;
  }

  static open(stateDir: string): EgressCa {
    const dir = nodePath.join(stateDir, "egress-ca");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    chmodSync(dir, 0o700);
    const key = nodePath.join(dir, "ca.key");
    const pem = nodePath.join(dir, "ca.pem");
    if (!existsSync(key) || !existsSync(pem)) {
      writeFileSync(
        nodePath.join(dir, "ca.cnf"),
        [
          "[req]",
          "distinguished_name=dn",
          "[dn]",
          "[v3_ca]",
          "basicConstraints=critical,CA:TRUE,pathlen:0",
          "keyUsage=critical,keyCertSign,cRLSign",
          "subjectKeyIdentifier=hash",
          "",
        ].join("\n"),
        { mode: 0o600 },
      );
      openssl(["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", "ca.key.tmp"], dir);
      chmodSync(nodePath.join(dir, "ca.key.tmp"), 0o600);
      openssl(
        ["req", "-new", "-x509", "-key", "ca.key.tmp", "-subj", "/CN=agent-platform egress CA", "-days", "3650", "-sha256",
          "-config", "ca.cnf", "-extensions", "v3_ca", "-out", "ca.pem"],
        dir,
      );
      // The key last: a crash in between leaves no key without its certificate.
      writeFileSync(key, readFileSync(nodePath.join(dir, "ca.key.tmp")), { mode: 0o600 });
      rmSync(nodePath.join(dir, "ca.key.tmp"));
      rmSync(nodePath.join(dir, "ca.cnf"));
    }
    return new EgressCa(dir, readFileSync(pem, "utf8"));
  }

  /** TLS server context presenting a fresh leaf for `host`, signed by this CA. */
  contextFor(host: string): tls.SecureContext {
    const cached = this.#leaves.get(host);
    if (cached && Date.now() - cached.at < LEAF_REFRESH_MS) return cached.ctx;
    const work = mkdtempSync(nodePath.join(os.tmpdir(), "egress-leaf-"));
    try {
      writeFileSync(
        nodePath.join(work, "ext.cnf"),
        [
          "[v3]",
          "basicConstraints=critical,CA:FALSE",
          "keyUsage=critical,digitalSignature",
          "extendedKeyUsage=serverAuth",
          `subjectAltName=DNS:${host}`,
          "subjectKeyIdentifier=hash",
          "authorityKeyIdentifier=keyid:always",
          "",
        ].join("\n"),
      );
      openssl(["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", "leaf.key"], work);
      openssl(["req", "-new", "-key", "leaf.key", "-subj", `/CN=${host}`, "-out", "leaf.csr"], work);
      openssl(
        ["x509", "-req", "-in", "leaf.csr", "-CA", nodePath.join(this.#dir, "ca.pem"), "-CAkey", nodePath.join(this.#dir, "ca.key"),
          "-set_serial", `0x${crypto.randomBytes(16).toString("hex")}`, "-days", String(LEAF_DAYS), "-sha256",
          "-extfile", "ext.cnf", "-extensions", "v3", "-out", "leaf.pem"],
        work,
      );
      const ctx = tls.createSecureContext({
        key: readFileSync(nodePath.join(work, "leaf.key")),
        cert: readFileSync(nodePath.join(work, "leaf.pem")) + this.certPem,
      });
      this.#leaves.set(host, { ctx, at: Date.now() });
      return ctx;
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
}
