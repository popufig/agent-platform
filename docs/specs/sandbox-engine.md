# Spec: sandbox engine (closes O1)

Researched 2026-07-29 across six candidate families with an adversarial verification pass per family.
Evidence markers as in [CLAUDE.md](../../CLAUDE.md).

**Verdict: Firecracker in production, driven directly via its own API + jailer on bare-metal nodes,
with sandboxes that are _not_ Kubernetes pods. `apple/container` for the local macOS dev loop.**

---

## 0. The three findings that decided it

**1. `[V]` Gate B is not a VMM property — it is a real-kernel property.** For every microVM running a
genuine Linux kernel, `openat2(RESOLVE_IN_ROOT|RESOLVE_NO_MAGICLINKS)` is executed by the *guest's own*
`fs/namei.c`. There is no interception layer that could be unfaithful. So Gate B does not discriminate
between Firecracker / Cloud Hypervisor / crosvm / QEMU / libkrun / Kata at all — **it discriminates
between real kernels and everything else, and it kills gVisor, Sysbox, Hyperlight and microsandbox
outright.**

**2. `[V]` Gate A passes, but not as literal host `AF_VSOCK`.** Firecracker and Cloud Hypervisor bridge
host `AF_UNIX` → guest `AF_VSOCK`. We write a custom gRPC dialer. That cost buys four things: no
`vhost_vsock` module in the host TCB, no global CID allocator with crash reclaim across 5,000 short-lived
VMs, no containerd seccomp exception (its default profile deliberately blocks `socket(AF_VSOCK)`), and
no Linux 7.0 kernel floor.

**3. `[R]` The binding constraint is not the hypervisor — it is Kubernetes.** Firecracker creates
~5 microVMs per host core per second (~180/s on a 36-core host). A kubelet takes **1–3 s** from pod
admission to running. **Pod-per-sandbox cannot serve "lazily created on first tool call."** This
contradicts decision #8 as written; see §3.

---

## 1. Gate table

### 1a. Production candidates

| Engine | Gate A vsock | Gate B openat2 | Linux | macOS | Weight | License | Verdict |
|---|---|---|---|---|---|---|---|
| **Firecracker** | **PASS** — UDS + `CONNECT <port>\n` handshake | **PASS** (guest kernel) | x86_64 + aarch64 | No | Only published spec in the field: ≤5 MiB VMM overhead — **explicitly voided for multi-vsock workloads, i.e. ours**; ≤125 ms to `/sbin/init` | Apache-2.0 | **SELECTED** |
| **Cloud Hypervisor** | PASS — same UDS bridge | PASS | x86_64 + aarch64 | No | **UNKNOWN**, no published per-VM figure. Has **virtio-mem hotplug** | Apache-2.0 + BSD-3 | **RUNNER-UP** |
| crosvm | PASS — *real* vsock, stock dialer | PASS | + Windows | No | One process **per virtual device** → worst density at 5,000 | BSD-3 | Rejected — **zero releases ever**, no semver, no advisory feed, no CRI path |
| QEMU `-M microvm` | PASS (vhost-vsock, Linux only) | PASS under KVM | **x86_64 only** | No vsock | ~3× FC cold start | GPL-2.0 | Rejected — x86-only; largest C attack surface vs hostile guests |
| libkrun | PASS — cleanest API, no handshake | PASS in guest | KVM | **YES** (HVF) | UNKNOWN | Apache-2.0 | **Rejected for prod — no jailer.** Its README tells you to build host confinement yourself. Dev-loop only. |
| Dragonball | unverified | PASS | via Kata only | No | UNKNOWN | Apache-2.0 | **DISQUALIFIED** — confirmed 2026 guest→host escape (GHSA-fgm4-mv68-h344) **and it runs as a thread inside the root `containerd-shim-kata-v2`**: VMM memory corruption *is* host-root corruption, no further boundary |
| StratoVirt | PASS | PASS | KVM | No | UNKNOWN | Mulan PSL v2 (OSI, thin precedent) | Rejected — public releases stale since 2023-09; Kata support is legacy-Go-runtime only |
| **gVisor / runsc** | **FAIL** — no `AF_VSOCK` provider anywhere | **FAIL** — `[V]` syscall **437 is absent from both the amd64 and arm64 tables (436 → 438)**; no `RESOLVE_*` constants, no `open_how` struct; returns ENOSYS | Linux, **no KVM needed** | via VM | Lightest credible: ~20–40 MB sentry | Apache-2.0 | **DISQUALIFIED on Gate B** |
| Sysbox | FAIL | **FAIL, SILENTLY** — `[V]` `seccomp/openat2.go:146` **strips `RESOLVE_NO_MAGICLINKS` and returns success**; `RESOLVE_IN_ROOT` emulated with lexical `filepath.Clean` in Go userspace + TOCTOU window | Linux | No | seccomp user-notify round trip per `openat2` | Apache-2.0 | **DISQUALIFIED — worst failure mode evaluated** |
| runc + seccomp + userns | FAIL | **PASS perfectly** (host's own `fs/namei.c`) | universal | via VM | lightest | Apache-2.0 | Rejected **as the boundary** (shared kernel vs hostile code). **Keep as the INNER layer inside the guest.** |
| Hyperlight | FAIL | **FAIL categorically** — no kernel, no VFS | KVM/mshv/WHP | No | 1–2 ms, tens of KB | Apache-2.0 | DISQUALIFIED — fails both gates by construction; no process model for tenant subprocesses |
| Kata 4.0 *(as wrapper)* | PASS | PASS | KVM | No | ~512 Mi/pod → **~2.44 TiB at 5,000** | Apache-2.0 | **Rejected as a dependency** — see §2 |
| apple/containerization (CH/KVM backend) | PASS | **PASS — and it's the only project that _ships_ the shim** | **merged 2026-07-02, 27 days old** | n/a | UNKNOWN; no balloon ever attached | Apache-2.0 | Rejected for prod. **Best reference architecture in the evaluation — see §5.** |

### 1b. Dev-loop candidates

| Engine | Note | Verdict |
|---|---|---|
| **apple/container + Containerization** | Real Linux 6.18.5 guest, real `openat2`, real vsock in-guest. `[V]` arm64 config uses **4 K pages, matching x86_64** — a real parity win for native addons/jemalloc. **But** the host endpoint is an in-process `VZVirtioSocketConnection` fd reachable only from a code-signed Swift process → needs a ~200-line Swift broker re-exporting it as a UDS. macOS 26 + Apple Silicon hard requirement. `[V]` VZ ballooning is partial and freed guest pages are never returned — Apple's documented remedy is *"restart the container"*. | **SELECTED for local macOS** |
| libkrun / krunkit | Alternate. `[R]` **"Same kernel binary dev and prod" is FALSE** — different kernel binary from a different config per arch, and the **arm64 config has `CONFIG_SECURITY` unset (entire LSM framework compiled out)** plus `DEBUG_FS_ALLOW_ALL=y`, while x86_64 is the exact inverse. Balloon reclaim broken on macOS (#794); open unacknowledged host→guest vsock corruption bug (#795) on **our exact traffic shape**. | Alternate, with caveats |
| vfkit | Cleanest statement of the cross-cutting fact: *"macOS does not have host support for `AF_VSOCK` sockets so the vsock port will be exposed as a unix socket on the host."* Thin Go wrapper over VZ. | Viable if we want the UDS shape without writing Swift |
| krunvm | **virtio-fs rootfs by design** — the exact host-parses-guest-paths pattern we eliminated. Dormant. | Rejected |
| microsandbox | **Fails both gates** — zero `vsock` in the codebase; host broker uses `RESOLVE_BENEATH` (the flag we rejected) **plus** `RESOLVE_NO_SYMLINKS` | DISQUALIFIED |
| Lima / Colima / Podman machine | **Podman machine is the most dangerous option evaluated: VM isolation in dev, plain namespaces in prod.** | Rejected |
| Docker Desktop VMM | Proprietary, subscription-gated, one *shared* VM for all containers | DISQUALIFIED |

### 1c. Managed services — comparison baseline only

**Historical capacity model (superseded by decision #28).** The 2.7×–10× comparison and ~$3.6k/mo
self-hosted figure were calculated for the earlier 2,000-instance model. They remain historical evidence,
but decision #28 requires a new price model for
5,000 concurrently active sandboxes before they can support the current business case. Historical monthly:
Fly Sprites
~$112–138k · Modal ~$36.4k · E2B ~$25.3k · Blaxel ~$25.2k · Vercel ~$19.0k · Cloudflare ~$14.9k ·
Northflank ~$10.3k · Bedrock AgentCore ~$9.8k · Fly Machines ~$5–6.5k.

Two things worth taking from this family:
- **E2B is the highest-value artifact.** `[V]` Its entire data plane is Apache-2.0 and it is the closest
  public analogue to this design — one Firecracker microVM per agent sandbox. **Read its orchestrator
  before finalising ours.** `[V]` It chose Terraform + Nomad + Consul over Kubernetes for exactly the
  layer §3 is about.
- `[V]` **Daytona is disqualified as a reference: repo root emptied June 2026, core moved private.**
  72k stars did not prevent it. Weight vendor-continuity risk accordingly.

---

## 2. Why Firecracker, and when we would switch

1. **Its single biggest weakness is the thing we are deleting anyway.** Every survey ranked Cloud
   Hypervisor ahead *because Kata 4.0 supports CH and not FC*. Once sandboxes are not pods (§3),
   "Kata supports CH" stops being a decision input — and not adopting Kata deletes its 2026 CVE surface.
2. **It is the only engine with a published, trustworthy weight spec.** CH, crosvm, libkrun, Dragonball
   and StratoVirt publish **nothing** on per-VM overhead. *At 5,000 concurrently active instances you
   cannot plan a fleet from silence.*
3. **It ships the jailer.** Decision #7 puts hostile tenant code inside the guest. Firecracker gives
   namespaces, a dedicated unprivileged uid/gid, cgroups, chroot and a seccomp filter around the VMM by
   default. libkrun hands you a README telling you to build that; Dragonball runs as a thread in a root
   process; CH has `--landlock`, real but narrower.
4. **Smallest device model reachable from a hostile guest** — ~83k LoC vs CH's ~106k, five devices, all
   Rust. `[V]` CH took two guest-triggerable CVEs in the block path in six months, one of them
   (CVE-2026-27211) **reading arbitrary host files via a forged QCOW2 header written from inside the
   guest** — a direct hit on decision #7.
5. **The only public production record for this exact shape** (ephemeral, multi-tenant, high-churn):
   Lambda, Fargate, Bedrock AgentCore, Fly.io, E2B, Koyeb, CodeSandbox.

**Switch to Cloud Hypervisor if:** E3 shows guest RAM at 5,000 instances blows the budget and
Firecracker's balloon + free-page-reporting cannot reclaim enough (**most likely trigger** — virtio-mem
is CH's one real remaining lever); **or** we are forced back onto pods/RuntimeClass; **or** a second
Firecracker device-transport CVE class emerges in the default MMIO path.

**Do not switch to crosvm/QEMU for "real AF_VSOCK".** `[R]` The claimed 25–40× latency advantage of
vhost-vsock is derived from two measurements with **no shared experimental control** — a pinned
i7-10700KF vs an unpinned Intel N100. Nobody has published the controlled experiment. Measure first (E2).

**Kata is rejected as a dependency.** `[V]` Its 2026 record is 5 Critical + 2 High, and the pattern is
**Kata's own orchestration glue, not the hypervisors** — pod annotations ×3, virtiofsd ×2, config-path
loading, and a kata-agent ttRPC authorization bypass. CVE-2026-47243 (guest-root → host-root via
`virtiofsd --sandbox none --seccomp none` + raw `FUSE_SYMLINK`) is *host code parsing guest-controlled
paths* — the exact class our transport decision eliminates. Adopting Kata buys that surface for
flexibility we have already decided we do not need.

---

## 3. Sandboxes stop being Kubernetes pods — this changes decision #8

`[R]` **The evidence does not support pod-per-sandbox.** Pod admission-to-running is 1–3 s, which
directly contradicts "lazily created on first tool call, first RPC must land fast". Sustained
create/delete churn also costs etcd writes and watch fan-out cluster-wide. **The decision does not
depend on the churn rate — it depends on pod startup latency, which is fatal at any rate.**

**Replacement:**

```
Kubernetes schedules  →  sandbox-host pod (DaemonSet, long-lived, one per node)
                            · holds /dev/kvm
                            · runs the jailer
                            · drives the Firecracker API directly, in-process
                            · per-session churn never touches etcd or the kubelet
placement service     →  routes sessions to hosts, owns session → UDS-path mapping
```

- **RuntimeClass becomes vestigial for the sandbox tier.** Keep it only if we want the *host pods*
  themselves on a hardened runtime — a separate, optional decision.
- **The host pod is now part of the TCB**: it holds `/dev/kvm` and every session's UDS. Dedicated node
  pool, restricted RBAC, no co-tenancy.

`[V]` Corroboration: E2B — the closest public analogue — chose Nomad over Kubernetes for exactly this.

---

## 4. What this changes in the rest of the design

### 4.1 Gate A — we are writing a dialer, not calling `connect(AF_VSOCK)`

Host side: connect to the per-VM UDS under the jailer chroot, send `CONNECT <port>\n`, read
`OK <hostport>\n`, hand the established fd to gRPC. `[V]` `@grpc/grpc-js` cannot do this natively —
write a custom Node transport or a tiny local proxy.

Budget explicitly for: partial/split handshake reads, VMM crash mid-handshake, socket path reuse after
unclean exit, fleet-wide routing pressure from ~5,000 concurrent UDS paths, per-host fd/inode limits, and
cleanup on host-pod restart. **A stale
path that gets reused is a cross-session misrouting hazard.**

`[V]` The current daemon has a narrow fail-closed primitive for this future host: it will not unlink an
existing UDS before bind, and cleanup removes the pathname only when it still names the inode this process
bound. That removes the daemon-side unlink ABA; it does **not** allocate paths or fence generations.
Production sandbox-host must allocate a generation/instance-unique directory, bind it to the opaque Session
route lease, and retire it conditionally. Decision #29's same-port TCP rotation proves the desired stale-
channel failure shape, not this UDS/Firecracker integration.

`[V]` One vsock device per microVM is a hard limit, but **multiple ports on that one device are
supported** — so control-plane RPC and bulk filesystem I/O can be split onto separate channels. That is
a real mitigation for head-of-line blocking, and it is the mechanism
[lifecycle.md](lifecycle.md) §5 wants for the bulk channel.

### 4.2 Gate B — four mandatory daemon requirements

1. **`[V]` Do NOT use Go's `os.Root`.** It uses `RESOLVE_BENEATH` — exactly the flag we rejected over
   the `nd_jump_root()` `-EXDEV` behaviour — and would reintroduce the `node_modules/.bin` / pnpm-store
   / venv breakage we designed around. Issue `openat2` directly, or use `cyphar/filepath-securejoin`.
2. **Probe at startup and fail closed.** Call `openat2(AT_FDCWD, ".", &how, sizeof how)` with both flags
   at daemon boot and **refuse to boot on ENOSYS**. `[V]` This matters more than it looks:
   `cyphar/filepath-securejoin` and Go's stdlib treat ENOSYS as the signal to **silently fall back to
   component-walk resolution** — the exact race `openat2` exists to eliminate. The probe converts a
   silent security downgrade into a loud refusal, and it is cheap insurance against anyone later
   reaching for a "cheaper tier".
3. **Deadline-bounded `EAGAIN` retry.** `RESOLVE_IN_ROOT` returns `EAGAIN` when the kernel cannot prove
   a `..` component did not escape during a racing rename or mount. `[V]` runc measured ~3% container-
   start failures under an adversarial rename script saturating 16 cores; their fix was 128 internal
   retries **plus** a 2 ms deadline-bounded loop. Decision #7 means a tenant can trigger this
   deliberately. Blast radius is self-DoS, not escape — but a daemon treating `EAGAIN` as fatal produces
   flaky failures a tenant can summon on demand. (This supersedes the looser rule in
   [rpc-executionenv.md](rpc-executionenv.md) §2: retry internally, but **bound it**.)
4. **`[V]` `RESOLVE_IN_ROOT` does not prevent crossing mount points.** It is documented as per-open
   `chroot(2)` equivalence, and `chroot` has always permitted descent into mounts beneath the new root.
   Only `RESOLVE_NO_XDEV` blocks it, and `NO_XDEV` disallows *all* bind mounts — so this is a
   mount-topology decision, not a flag to flip. **Audit every mount beneath the sandbox root.**

### 4.3 The real boundary — build it now, not as a fallback

Our own rule (decision #9) says a control is a boundary only if it is *"those bytes are not in this
namespace"* or *"the kernel guarantees resolution cannot escape."* Userspace path walking satisfies
neither, so it is **not** an acceptable fallback.

**The boundary is a per-session mount namespace, `pivot_root`ed into the session root, with nothing
else mounted beneath it.** Then a total failure of path resolution lands on an *empty namespace* — the
bytes are not there. **Build this from the start**, so `openat2` is defence-in-depth rather than the
sole boundary. It also neutralises the mount-crossing gap in 4.2(4), and it is the layer where in-guest
`landlock_restrict_self()` and a seccomp filter belong — called from the daemon **before** it handles
the first tenant RPC and before spawning any tenant subprocess.

**`[V]` Also load-bearing and previously unstated: tenant code must run UNPRIVILEGED in-guest** — no
`CAP_SYS_ADMIN`, no module loading, no raw access to the vsock device node. Precedent: CVE-2026-46695
(CVSS 10.0) against a libkrun consumer was root-caused **not** to the hypervisor but to guest code
holding `CAP_SYS_ADMIN` and simply remounting a read-only virtio-fs rw. *Guest-side mount enforcement is
worthless against a tenant who can become root in the guest.*

`[V]` The walking skeleton now makes the transition explicit rather than relying on `setuid` alone. A
trusted single-threaded re-exec helper sets `PR_SET_NO_NEW_PRIVS`, drops the capability bounding and ambient
sets, clears supplementary groups, sets real/effective/saved gid and uid, then zeroes inheritable,
permitted, and effective capabilities before executing the tenant shell. Writable mounts are recursively
`nosuid,nodev`; isolated boot refuses root/invalid tenant ids. `/proc/self/status` and a setuid canary are
gate assertions. This is evidence for the guest mechanism; it is not evidence that the selected Firecracker
rootfs, seccomp, device allowlist, or jailer configuration has been integrated.

### 4.3.1 Network plane — address families are separate claims

`[V]` Decision #29 closes the current Docker rig's known **IP** T1/T2 paths. Stage 1 binds the trusted TCP
listener, stage 2 starts in a fresh `CLONE_NEWNET` namespace and inherits only that open fd, and loopback is
the only interface brought up. A no-network-namespace and mount-only child both reach the live parent
listener (negative controls); the Session child cannot, same-Session loopback succeeds, the inherited
listener remains usable, and all 12 ordered peer-daemon probes return exact `ENETUNREACH`.

Do not generalise that result to production AF_VSOCK. The guest-local vsock listener remains reachable in
the separate O10 experiment, and Linux network-namespace behaviour for IP is not an AF_VSOCK boundary.
Production must choose and prove one of these shapes through the real Firecracker path:

1. preferred: no tenant-addressable guest listener; the trusted daemon dials out during boot and the host
   serves RPC over that one established connection;
2. alternatively: a tenant seccomp/device policy that denies `AF_VSOCK`, tested after the same privilege
   transition used for every tenant command.

Tenant workloads get no general-purpose NIC or default route merely because a microVM was created. Allowed
external actions and egress go through the control-plane-selected broker/proxy; its policy, credential
projection, DNS behaviour, and failure gates remain `[U]`. “No network” in the current rig is a containment
test fixture, not the completed egress product.

### 4.4 Storage: virtio-blk only

- **Accepted target invariant: no virtio-fs, ever.** This deletes an entire CVE class:
  Kata CVE-2026-47243 (guest-root → host-root via `virtiofsd`), libkrun issue #329 (open 14 months, one
  maintainer comment, working PoC writing to host `/tmp`), and every "host code parses guest-controlled
  path" bug. The current repo has no production VMM/storage builder, so Firecracker integration and an
  executable configuration guard remain **`[U]`**; the target builder must omit virtio-fs structurally.
- Rootfs: shared **read-only EROFS/squashfs base over virtio-blk + per-VM writable overlay**. Host page
  cache holds one copy of the base across all VMs.
- **`[V]` The trap nobody flags: host page-cache dedup does not solve memory.** Each guest still caches
  what it reads **in its own guest RAM**. A 500 MiB rootfs across 200 VMs costs 100 GiB of duplicated
  *guest* page cache. **Duplicated guest caching, not host storage, is the dominant memory cost.** Only
  DAX escapes it.
- **`[V]` And the DAX trade is not free.** Firecracker's own docs: *"It is not recommended to use the
  same backing file for virtio-pmem across different VMs… could be exploited as a side channel by an
  attacker inside the microVM."* The most attractive optimization here — one shared pmem-backed
  dependency backing file mapped into all co-resident active microVMs on one host — at a fleet peak of
  5,000 microVMs — **is explicitly discouraged by the vendor under
  exactly our threat model.** If the shared layer is genuinely public content (public npm/PyPI) the
  leak is low-value and the trade is acceptable — **but make it an explicit written decision.** If any
  tenant-private content can land in a shared layer, it is not. Note virtio-pmem has no macOS
  equivalent, so building on it breaks Tier-3 dev parity.
- Do not use initramfs for the dependency layer — zero sharing, worst possible density.

### 4.5 Protocol: batch, don't syscall-tunnel

`[V]` A dependency install doing ~100k `stat()` calls costs ~1.4 s at 13.6 µs/op and **~51 s at
508 µs/op**. `[V]` gRPC framing + protobuf marshalling + Node event-loop scheduling plausibly add
**50–150 µs per unary call** — at the fast end of the range that is >80% of the budget. **The
highest-leverage optimization is protocol shape, not transport tuning.** This confirms
[rpc-executionenv.md](rpc-executionenv.md) §4 and raises its priority.

### 4.6 `[V]` A transport risk we had not accounted for: the vsock packet-count ceiling

Upstream commit `059b7dbd20a6` added a **packet-count** receive ceiling to virtio-vsock
(`virtio_transport_inc_rx_pkt()` charges `(skb_queue_len + 1) * SKB_TRUESIZE(0)` against `buf_alloc`).
**The vsock credit protocol meters bytes only and cannot express this ceiling.** A saturating host→guest
sender of small packets exhausts the count ceiling long before the byte credit and gets data dropped
(6.12.92) or the connection RST with `ENOBUFS` (6.12.94+).

This lives in the **guest-side common transport**, so it applies to every engine whose guest kernel
carries the backport — not just libkrun, where it was reported. **Our traffic is exactly this shape:
every filesystem and shell op is a small inbound RPC.** Expect to need sender-side packet-count
throttling. Test before committing (E2).

### 4.7 Host and kernel posture

- **`[V]` Guest kernel 6.18 from day one.** Firecracker's 6.1 guest support hits end-of-support
  **2026-09-02 — five weeks out**. Host 6.1 support already expired 2025-10-12.
- **`[V]` Patch the host kernel past 2026-06-19** for the KVM shadow-MMU use-after-free (CVE-2026-53359
  "Januscape" / CVE-2026-46113). Do not expose VMX/SVM to guests (`kvm_intel.nested=0`) — Firecracker's
  default posture anyway. The vulnerable path is only reached under nested paging, so on bare metal with
  EPT/NPT this is not reachable by tenant code. **But if our nodes are themselves cloud VMs with nested
  virt, our microVMs are L2 and the exposed hypervisor is the provider's L0, which we cannot patch.**
  That makes "use metal" a security argument, not only a performance one.
- **Prefer bare metal.** `[V]` Nested virt on virtual EC2 exists since 2026-02-16 (C8i/M8i/R8i, Intel
  Xeon 6 only, no Graviton) and on GCP (Intel only, documented *">10% decrease for CPU-bound, possibly
  greater for I/O-bound"*), but it sits outside Firecracker's CI and published perf baselines.
  **`[U]` Re-price the historical ~$3.6k/mo model for 5,000 active sandboxes on bare metal.**
- **`[V]` Keep `--enable-pci` OFF.** CVE-2026-5747 (OOB write in the new virtio-pci transport) affects
  only the opt-in path. Broader lesson: new device transports are where the bugs are.
- **Jailer hygiene:** create jailer directories immediately before use rather than pre-creating them;
  strict permissions; SELinux/AppArmor (CVE-2026-1386, host-side arbitrary file overwrite via symlink).
- Apply `favordynmods` or `kvm.nx_huge_pages=never` for the documented Linux 6.1+ `KVM_CREATE_VM`
  slowdown, which lands directly on the lazy-create path.

---

## 5. `apple/containerization` is independent validation of this architecture

`[V]` Apple has built the same design: **`vminitd` as PID 1 inside the guest, exposing a gRPC service
over vsock port 1024**, with `Sources/CShim/openat2.c` issuing raw `SYS_openat2` with `RESOLVE_IN_ROOT`
for mount-target resolution inside a Linux 6.18.5 guest.

That is strong external validation that runtime-outside + gRPC-over-vsock + openat2-in-guest is right,
and it is a free reference implementation of the guest side.

**Take the design ideas; do not take the dependency.** `[V]` The Linux backend is 27 days old with
compile-only CI, the integration suite runs `process true` / `echo hi`, there is no CRI shim, the host
is a Swift process (ours is a Node pool), and their own REST client documents *"No connection pooling —
appropriate for low-volume control-plane use."*

**`[V]` One gap worth noting: Apple sets `RESOLVE_IN_ROOT` only, never `RESOLVE_NO_MAGICLINKS`.** That
is a gap in their code, not a constraint on ours.

---

## 6. The dev loop — three tiers, deliberately different engines

**`[R]` Production and the developer laptop will run different engines. There is no honest alternative.**
libkrun is the only candidate that runs on both, and its parity claim does not survive inspection
(§1b).

**The structural insight that makes this cheap:** decision #1 puts the runtime *outside* the sandbox. So
the code engineers iterate on all day — the Node pool — needs no sandbox locally at all. Only the
**guest daemon** and the **transport** must be exercised against a real engine.

| Tier | What | Covers |
|---|---|---|
| **1 — default** | Node pool runs natively on macOS against an in-process fake implementing the guest RPC contract | ~80% of daily work; instant, offline |
| **2 — authoritative** | A small Linux dev box running the *production* stack (Firecracker + jailer + real guest kernel + real rootfs). The Node pool still runs on the Mac and dials over an SSH-forwarded Unix socket — **the same UDS-shaped dialer as production, byte for byte** | the only environment where "it works" means anything, because it *is* production |
| **3 — offline local** | `apple/container` on macOS 26 / Apple Silicon. The host endpoint is an in-process `VZVirtioSocketConnection` fd, so it needs re-exporting as a UDS — **use `vfkit` (Go) rather than writing a Swift broker**, see §7 | guest-daemon work on a plane |

Tier 3 prefers `apple/container` over libkrun/krunkit because Apple's kernel config is **coherent across
arches** (both 4 K pages, no LSM-vs-debugfs inversion), and the project is GA with a serious team.

### Divergences, and the control for each

| Divergence | Control |
|---|---|
| arm64 (dev) vs x86_64 (prod) | multi-arch guest images; **CI is x86_64-only and authoritative** |
| Different kernel config / no jailer locally | **Never assert isolation behaviour from a local run.** Isolation tests marked `prod-engine-only`, skipping loudly on Mac |
| Different filesystem server (VZ VirtioFS vs `virtiofsd`) | **Moot by design — we ship no virtio-fs anywhere** (§4.4). virtio-blk on both |
| Different host transport (in-process fd vs UDS) | broker normalises to a UDS; one dialer, two adapters, both tested |
| Latency (sub-ms local, WAN in Tier 2) | protocol has a hard budget: **no operation may exceed N round trips**, enforced by a counting test |

**The enforcement mechanism is a guest-contract conformance suite** — one corpus of ~200 path-resolution
and process-lifecycle assertions (real `node_modules/.bin` chains, pnpm store links, venv symlinks,
magic-link probes, `..` escapes, adversarial rename races), run against every engine. **Green on the
production engine in CI is the only gate that merges code.** Local results are advisory, and the suite
prints which assertions are expected to differ locally and why. This is the same suite
[rpc-executionenv.md](rpc-executionenv.md) §3(5) calls for; they are one artifact.

---

## 7. Decisive experiments

**`[R]` They are not independent, and a flat list misled on the ordering.** Three groups, with two
result-dependencies that change what a later experiment *means*.

```
Group 0 — no rig at all
  E1   pure kernel behaviour. Needs no Firecracker, no daemon, no dialer — because
       §0 finding 1 says Gate B is a real-kernel property. Runs today on any Linux
       with kernel ≥ 5.6 (use 6.18 to match prod). ~200 lines of Go.
   └─ E6   the SAME corpus re-run on apple/container. Needs only E1 + a Mac.

Group 1 — one shared rig: bare metal + FC + production rootfs + minimal daemon + dialer
  E3   E2   E5      Building the rig is the real cost; the three measurements are cheap on top.
                    E2 and E5 are ONE artifact: write the dialer → E2 measures it → E5 fuzzes it.

Group 2 — needs the rig plus the sandbox-host driver loop
  E4
```

**Run order: E1 → build the rig → E3 → E2 → E5 → E4.** E6 any time after E1.

**Why E3 goes first on the rig, not E2.** `[R]` **E3 is the only switch trigger.** If it fails we move
to Cloud Hypervisor, and E2's latency numbers and E4's churn numbers must be re-measured. Running them
before E3 risks measuring an engine we then abandon. *Mitigation: the dialer is portable — CH uses the
same UDS + `CONNECT`-line hybrid vsock — so **E5's artifact survives an engine switch; only the numbers
don't.***

**The result-dependency that is easy to miss: E2's outcome redefines E4's criterion.** At ~500 µs RTT,
"time-to-first-RPC ≤ 500 ms" is essentially a boot-time measurement. At tens of ms it is dominated by
RPCs. Same threshold, two different meanings — so read E4 only after E2.

**E1 is not a throwaway.** Its corpus *is* the guest-contract conformance suite of §6 and
[rpc-executionenv.md](rpc-executionenv.md) §3(5) — one permanent CI asset, first sliced here.

### Toolchain — two languages, deliberately

| Language | Scope |
|---|---|
| **Go** | the guest daemon (PID 1), the E1 corpus, everything in-guest. `[V]` `unix.Openat2` + `RESOLVE_IN_ROOT`/`RESOLVE_NO_MAGICLINKS` are in `golang.org/x/sys/unix` (`syscall_linux.go:129`) — **no C shim is needed** |
| **TypeScript/Node** | the runtime pool (pi) and the host-side dialer |

**No Swift.** §6's Tier 3 originally needed a Swift broker because `VZVirtioSocketConnection` is
reachable only from a code-signed Swift/ObjC process. **Use `vfkit` instead** — a Go wrapper over
Virtualization.framework that already re-exports the vsock port as a host UDS. `[V]` The C file in
Apple's stack (`Sources/CShim/openat2.c`) exists because *Swift* cannot issue a raw syscall; it is a
fact about their codebase, not a requirement on ours.

### The experiments

All hours-to-a-day, on one bare-metal box.

| # | Experiment | Cost | PASS | FAIL means |
|---|---|---|---|---|
| **E1** | **Gate B empirical, including the adversarial case.** Run the conformance corpus (real `node_modules/.bin`, pnpm store, venv, magic-link probes, `..` escapes) while a second process saturates all cores with a rename race. **No Firecracker required — any Linux with kernel ≥ 5.6** (use 6.18 to match prod) | 1 day | every legitimate symlink pattern resolves; every magic-link/escape blocked; under attack a 2 ms deadline-bounded retry keeps failures < 0.1% | any legitimate pattern breaks, or `EAGAIN` is unrecoverable within the deadline |
| **E2** | **vsock latency + small-packet saturation on production silicon.** host→guest unary gRPC p50/p95/p99 at 1/10/100/500 concurrent VMs, C-states tuned (**not** an Intel N100). In parallel, pump 100–300 B payloads host→guest faster than the guest consumes, 10 min, on 6.18 | 1 day | p99 unary ≤ 1 ms at 500 VMs **and** zero `ENOBUFS`/RST under saturation | *(latency)* the batched protocol becomes mandatory; re-open vhost-vsock with real numbers. *(saturation)* sender-side packet-count throttling ships first |
| **E3** | **Density and memory at scale-model.** Start with 200 microVMs on one bare-metal host, production rootfs (EROFS RO base + overlay), SMT off, swap off, KSM off, balloon + free-page-reporting on. Measure host RSS/VM *including* jailer and UDS, and duplicated guest page cache | 1 day | derive a candidate `max_sandboxes_per_host` with ≥30% host-memory headroom, then test at that exact concurrency before accepting it (the accepted maximum may never exceed the highest tested concurrency); `ceil(5000 / max_sandboxes_per_host)` production-shaped hosts fit 5,000 HOT sandboxes within budget and headroom; VMM overhead ≤ 10 MiB/VM **with an active vsock connection** | **evaluate Cloud Hypervisor's virtio-mem — this is the primary switch trigger** |
| **E4** | **Churn and time-to-first-tool-call on the sandbox-host pattern.** From one host-pod process, sustain create → first successful RPC → destroy with the real rootfs | 4 h | p99 time-to-first-RPC ≤ 500 ms, ≥30 sustained creates/s/host, no `KVM_CREATE_VM` stalls | a warm pool of pre-booted microVMs becomes mandatory — where the demoted snapshot tier earns its keep |
| **`[U]` E5** | **Dialer, route lease, and handshake robustness.** Implement the `CONNECT`/`OK` dialer in Node; fuzz split/partial reads, VMM crash mid-handshake, generation-unique path allocation, conditional cleanup, path reuse after unclean exit, 5,000 concurrent fleet route records, and `max_sandboxes_per_host` concurrent UDS paths on one host | 4 h | no fd leaks or cross-session misrouting; old channels and stale turn commits fail explicitly; clean transport error within 100 ms; host fd/inode capacity retains ≥30% headroom at `max_sandboxes_per_host` | transport/route redesign before anything else |
| **E6** | **Dev-loop parity.** Run the E1 corpus under `apple/container` on Apple Silicon | 4 h | identical results on the path-resolution corpus | *(expected known-fails to document, not fix: no LSM under libkrun arm64, no jailer, arch differences)* |

**E1 mechanism is now partially executed, not closed for production.** `[V]` `make gateb` runs the
openat2 corpus and a 50,000-attempt live rename race in a real Docker Linux kernel. `[U]` The table's full
gate still requires the production 6.18 kernel, real rootfs/symlink corpus, all-core adversarial saturation,
and the stated <0.1% failure threshold before it can be cited for Firecracker production.

---

## 8. `[U]` What remains genuinely unknown, ranked by blast radius

1. **Real per-sandbox memory at 5,000 concurrency.** *Kills the business case if wrong.* No per-VM
   overhead figure has ever been published for CH, crosvm, libkrun, Dragonball or StratoVirt. Firecracker's
   ≤5 MiB is AWS self-published **and explicitly voided for multi-vsock workloads — ours**. Guest RAM
   dominates anyway (5,000 × 512 MiB ≈ 2.44 TiB), and Firecracker's own multi-tenant guidance **forbids KSM
   and swap**, so there is no dedup and no overcommit. Balloon + free-page reporting is the only lever
   and it is unmeasured at this shape. **E3 or nothing.**
2. **Whether the vsock packet-count ceiling bites on our guest kernel.** Mechanism confirmed in upstream
   source; per-engine, per-kernel status unmeasured **anywhere, by anyone**. If it bites, every
   filesystem op is affected. **E2.**
3. **Real vsock RTT on server silicon.** `[R]` The two published numbers share no experimental control,
   so the "userspace costs 25–40×" causal claim is unsupported. The Firecracker distribution shape
   (mean 861 µs vs median 508 µs, p95 2.6 ms) looks like vCPU wake-up and C-state exit, not a 64-byte
   userspace copy. The honest range is wide, and it decides whether the protocol needs to be merely
   batched or aggressively so.
4. **End-to-end time-to-first-tool-call.** Every published cold-start number is boot-to-init
   (Firecracker's 125 ms) or vendor marketing. `[V]` The one measured end-to-end agent number in the
   entire corpus is Fly's **~10 s**. That gap is where the user-visible experience lives.
5. **Whether we can hold "no virtio-fs, ever."** The invariant deletes a whole CVE class, but product
   pressure for host-directory sharing is predictable. **Decide the escalation path now** — there is no
   safe host-side path-resolution implementation available to copy.
6. **The final AF_VSOCK isolation shape.** `[V]` Running tenant code as non-root is not sufficient by
   itself: the uid-65534 guest-local probe reaches a `CID_ANY` listener. Production must either expose no
   in-guest management listener to tenant processes, or prove a concrete seccomp/device policy that denies
   tenant AF_VSOCK while retaining the trusted transport. Validate the exact Firecracker topology in O10.
7. **Operational cost of ~5,000 fleet-wide UDS routes + jailer chroots.** The per-host distribution,
   fd/inode limits, cleanup on unclean host-pod exit, and stale-path reuse remain unbudgeted. **E5.**

---

## 9. `[R]` Corrections carried forward, so they are not re-litigated

- **gVisor's ENOSYS is not a "safe, loud" failure** — `filepath-securejoin` and Go's stdlib treat it as
  the trigger to silently fall back to component-walk resolution. It is loud only if we call `openat2`
  directly *and* treat ENOSYS as fatal. Hence the mandatory startup probe, §4.2(2).
- **gVisor does not have "zero advisories"** — CVE-2025-2713 is GHSA-4fj4-9m67-3mj3. An empty repo-level
  list measures publishing habits, not vulnerability count.
- **Dragonball is not a benign unknown** — confirmed 2026 guest-to-host escape, and by design no VMM
  sandbox boundary at all.
- **libkrun does not give the same kernel binary on both platforms**, and its arm64 config has no LSM
  framework.
- **Kubelet API throttling is not the pod-churn problem** — `kubeAPIQPS` went 5→50 in v1.27 and is
  per-node. The problem is **pod startup latency**, fatal at any rate.
- **E2B, not Daytona, is the Nomad datapoint** — and E2B is the only managed vendor whose sandbox
  runtime is still open source.
- **Fly Sprites bills a fixed 8 vCPU / 8 GB shape whenever active** and caps concurrency at 3–10 on
  published plans; its checkpoints take 10–30 s, not ~300 ms; Fly's docs never say "Firecracker".
- **Cloud Hypervisor has `--landlock`**, a first-party host-confinement control that would have
  neutralised its own worst 2026 CVE. It belongs in any jailer-equivalent comparison.
