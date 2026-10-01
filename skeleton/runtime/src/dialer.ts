import * as grpc from "@grpc/grpc-js";
import * as fs from "node:fs";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";

/**
 * How the host reaches the guest daemon.
 *
 * Production is NOT a literal `connect(AF_VSOCK)`. Firecracker and Cloud
 * Hypervisor both bridge host AF_UNIX to guest AF_VSOCK: you connect to a Unix
 * socket, send `CONNECT <port>\n`, read `OK <hostport>\n`, and only then do you
 * have a stream (sandbox-engine.md §4.1). `@grpc/grpc-js` cannot perform that
 * handshake natively, so production needs the local proxy in `handshakeProxy`.
 *
 * TCP and plain UDS are dialed directly; `vsock://<uds>:<port>` goes through the
 * handshake proxy below. Nothing else in the codebase learns about the handshake.
 */
export type Transport =
  | { kind: "tcp"; host: string; port: number }
  | { kind: "unix"; path: string }
  | { kind: "firecracker-vsock"; uds: string; port: number };

export function parseTransport(spec: string): Transport {
  if (spec.startsWith("unix://")) return { kind: "unix", path: spec.slice("unix://".length) };
  if (spec.startsWith("vsock://")) {
    // vsock://<uds-path>:<guest-port>
    const rest = spec.slice("vsock://".length);
    const i = rest.lastIndexOf(":");
    if (i < 0) throw new Error(`vsock spec needs a port: ${spec}`);
    return { kind: "firecracker-vsock", uds: rest.slice(0, i), port: Number(rest.slice(i + 1)) };
  }
  if (spec.startsWith("tcp://")) {
    const rest = spec.slice("tcp://".length);
    const i = rest.lastIndexOf(":");
    if (i < 0) throw new Error(`tcp spec needs a port: ${spec}`);
    return { kind: "tcp", host: rest.slice(0, i), port: Number(rest.slice(i + 1)) };
  }
  throw new Error(`unsupported transport spec: ${spec}`);
}

/** grpc-js target string. Unix and TCP are native; vsock is not. */
export function grpcTarget(t: Transport): string {
  switch (t.kind) {
    case "tcp":
      return `${t.host}:${t.port}`;
    case "unix":
      return `unix://${t.path}`;
    case "firecracker-vsock":
      return `unix://${handshakeProxy(t.uds, t.port)}`;
  }
}

const proxies = new Map<string, { path: string; server: net.Server }>();

/**
 * A host-local Unix socket that performs Firecracker's vsock handshake for each
 * connection and then splices bytes: connect to the VM's vsock UDS, write
 * `CONNECT <port>\n`, require `OK ...\n`, and only then pass the gRPC stream through.
 *
 * One proxy per (uds, port), in a private 0700 directory, kept for the life of the
 * process unless `closeHandshakeProxy` is called. The proxy adds no authority: it can
 * only reach the one VM socket it was created for, and the daemon still demands its token.
 */
export function handshakeProxy(uds: string, port: number): string {
  const key = `${uds}:${port}`;
  const existing = proxies.get(key);
  if (existing) return existing.path;

  const dir = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agentenv-vsock-"));
  fs.chmodSync(dir, 0o700);
  const path = nodePath.join(dir, "proxy.sock");
  const server = net.createServer((client) => {
    client.pause();
    const upstream = net.connect(uds);
    let buf = Buffer.alloc(0);
    const fail = () => {
      client.destroy();
      upstream.destroy();
    };
    const onData = (chunk: Buffer) => {
      buf = Buffer.concat([buf, chunk]);
      const nl = buf.indexOf(0x0a);
      if (nl < 0) {
        if (buf.length > 256) fail();
        return;
      }
      upstream.off("data", onData);
      if (!buf.subarray(0, nl).toString("ascii").startsWith("OK ")) return fail();
      const rest = buf.subarray(nl + 1);
      if (rest.length) client.write(rest);
      upstream.pipe(client);
      client.pipe(upstream);
      client.resume();
    };
    upstream.on("connect", () => upstream.write(`CONNECT ${port}\n`));
    upstream.on("data", onData);
    upstream.on("error", fail);
    client.on("error", fail);
    client.on("close", () => upstream.destroy());
    upstream.on("close", () => client.destroy());
  });
  server.listen(path);
  server.unref();
  proxies.set(key, { path, server });
  return path;
}

export function closeHandshakeProxy(uds: string, port: number): void {
  const key = `${uds}:${port}`;
  const p = proxies.get(key);
  if (!p) return;
  proxies.delete(key);
  p.server.close();
  fs.rmSync(nodePath.dirname(p.path), { recursive: true, force: true });
}

export function insecureCredentials(): grpc.ChannelCredentials {
  // The wire is a host-local Unix socket inside the jailer chroot; the boundary is
  // the mount namespace and the VM, not TLS. Revisit only if the daemon ever
  // becomes reachable off-host, which the inbound-only decision forbids.
  return grpc.credentials.createInsecure();
}
