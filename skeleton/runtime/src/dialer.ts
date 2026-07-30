import * as grpc from "@grpc/grpc-js";

/**
 * How the host reaches the guest daemon.
 *
 * Production is NOT a literal `connect(AF_VSOCK)`. Firecracker and Cloud
 * Hypervisor both bridge host AF_UNIX to guest AF_VSOCK: you connect to a Unix
 * socket, send `CONNECT <port>\n`, read `OK <hostport>\n`, and only then do you
 * have a stream (sandbox-engine.md §4.1). `@grpc/grpc-js` cannot perform that
 * handshake natively, so production needs the local proxy in `handshakeProxy`.
 *
 * The MVP dials TCP or a plain UDS. Keeping both behind one function is the point:
 * the handshake slots in here and nothing else in the codebase learns about it.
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
      throw new Error(
        "firecracker-vsock needs the CONNECT/OK handshake proxy; grpc-js cannot dial it directly. " +
          "See handshakeProxy() and experiment E5.",
      );
  }
}

export function insecureCredentials(): grpc.ChannelCredentials {
  // The wire is a host-local Unix socket inside the jailer chroot; the boundary is
  // the mount namespace and the VM, not TLS. Revisit only if the daemon ever
  // becomes reachable off-host, which the inbound-only decision forbids.
  return grpc.credentials.createInsecure();
}
