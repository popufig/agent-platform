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
/**
 * Both certificates start a day in the past. `[V]` A leaf valid from "now" was refused by a
 * guest as "certificate is not yet valid": the microVM's clock may trail the host's by a
 * moment, and the leaf is minted right before its first use. (mitmproxy backdates too.)
 */
const BACKDATE_MS = 24 * 3600_000;

function openssl(args: string[], cwd: string): void {
  const r = spawnSync("openssl", args, { cwd, encoding: "utf8" });
  if (r.error) throw new Error(`openssl is required for credential injection: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`openssl ${args[0]} failed: ${r.stderr || r.stdout}`);
}

/** UTCTime, the one date form `openssl ca -startdate` accepts in both OpenSSL and LibreSSL. */
const utcTime = (ms: number): string => new Date(ms).toISOString().replace(/^\d\d(\d\d)-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d).*$/, "$1$2$3$4$5$6Z");

/**
 * Sign `csr` with `openssl ca` -- the only portable way to set notBefore -- in a throwaway
 * directory holding the database files it insists on. `ext` is the extension section body.
 */
function sign(work: string, opts: { csr: string; ext: string[]; days: number; caCert?: string; caKey: string; selfSign?: boolean }): void {
  writeFileSync(nodePath.join(work, "index.txt"), "");
  writeFileSync(nodePath.join(work, "serial"), `${crypto.randomBytes(16).toString("hex").replace(/^0/, "1")}\n`);
  writeFileSync(
    nodePath.join(work, "sign.cnf"),
    [
      "[ca]", "default_ca=d",
      "[d]", "database=index.txt", "new_certs_dir=.", "serial=serial", "default_md=sha256", "policy=p", "unique_subject=no",
      "[p]", "commonName=supplied",
      "[ext]", ...opts.ext, "",
    ].join("\n"),
  );
  const now = Date.now();
  openssl(
    ["ca", "-config", "sign.cnf", "-batch", "-notext", "-in", opts.csr, "-keyfile", opts.caKey,
      ...(opts.selfSign ? ["-selfsign"] : ["-cert", opts.caCert!]),
      "-startdate", utcTime(now - BACKDATE_MS), "-enddate", utcTime(now + opts.days * 24 * 3600_000),
      "-extensions", "ext", "-out", "out.pem"],
    work,
  );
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
      const work = mkdtempSync(nodePath.join(os.tmpdir(), "egress-ca-"));
      try {
        openssl(["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", "ca.key"], work);
        writeFileSync(nodePath.join(work, "req.cnf"), "[req]\ndistinguished_name=dn\n[dn]\n");
        openssl(["req", "-new", "-key", "ca.key", "-config", "req.cnf", "-subj", "/CN=agent-platform egress CA", "-out", "ca.csr"], work);
        sign(work, {
          csr: "ca.csr",
          caKey: "ca.key",
          selfSign: true,
          days: 3650,
          ext: ["basicConstraints=critical,CA:TRUE,pathlen:0", "keyUsage=critical,keyCertSign,cRLSign", "subjectKeyIdentifier=hash"],
        });
        writeFileSync(pem, readFileSync(nodePath.join(work, "out.pem")), { mode: 0o644 });
        // The key last: a crash in between leaves no key without its certificate.
        writeFileSync(key, readFileSync(nodePath.join(work, "ca.key")), { mode: 0o600 });
      } finally {
        rmSync(work, { recursive: true, force: true });
      }
    }
    return new EgressCa(dir, readFileSync(pem, "utf8"));
  }

  /** TLS server context presenting a fresh leaf for `host`, signed by this CA. */
  contextFor(host: string): tls.SecureContext {
    const cached = this.#leaves.get(host);
    if (cached && Date.now() - cached.at < LEAF_REFRESH_MS) return cached.ctx;
    const work = mkdtempSync(nodePath.join(os.tmpdir(), "egress-leaf-"));
    try {
      openssl(["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", "leaf.key"], work);
      writeFileSync(nodePath.join(work, "req.cnf"), "[req]\ndistinguished_name=dn\n[dn]\n");
      openssl(["req", "-new", "-key", "leaf.key", "-config", "req.cnf", "-subj", `/CN=${host}`, "-out", "leaf.csr"], work);
      sign(work, {
        csr: "leaf.csr",
        caCert: nodePath.join(this.#dir, "ca.pem"),
        caKey: nodePath.join(this.#dir, "ca.key"),
        days: LEAF_DAYS,
        ext: [
          "basicConstraints=critical,CA:FALSE",
          "keyUsage=critical,digitalSignature",
          "extendedKeyUsage=serverAuth",
          `subjectAltName=DNS:${host}`,
          "subjectKeyIdentifier=hash",
          "authorityKeyIdentifier=keyid:always",
        ],
      });
      const ctx = tls.createSecureContext({
        key: readFileSync(nodePath.join(work, "leaf.key")),
        cert: readFileSync(nodePath.join(work, "out.pem")) + this.certPem,
      });
      this.#leaves.set(host, { ctx, at: Date.now() });
      return ctx;
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
}
