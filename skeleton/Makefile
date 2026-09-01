.PHONY: proto gateb vsock walking-skeleton-gate-2 walking-skeleton-gate-2-linux mux latency console agent web registry-web-preview manifest auth-required tenant-required control-auth platform-registry sqlite-publication-foundation turn-authority web-authority web-authority-local web-authority-daemon workspace-durability workspace-durability-local workspace-durability-docker isolation daemon-image daemon-up daemon-up-flat daemon-down conformance conformance-flat policy typecheck fleet-provision fleet-up fleet-down fleet-status fleet-lifecycle fleet-route-rotation fleet-isolation fleet-isolation-alias fleet-gate all

# The rig's RPC token. Matches Dockerfile.daemon, and is a constant for the same reason:
# `make` has to be deterministic and the rig has no threat model. Production mints one per
# session in the control plane -- see decision #24.
RIG_TOKEN := rig-only-not-a-production-token-9f2c1e7b

PROTOC_BIN := $(CURDIR)/daemon/.bin
GEN := daemon/gen/agentenvv1

proto:
	PATH="$(PROTOC_BIN):$$PATH" protoc --proto_path=proto \
	  --go_out=daemon/gen --go_opt=module=github.com/simon/agent-platform/skeleton/daemon/gen \
	  --go-grpc_out=daemon/gen --go-grpc_opt=module=github.com/simon/agent-platform/skeleton/daemon/gen \
	  proto/agentenv.proto

# E1: Gate B, in a real Linux kernel. Needs no Firecracker -- openat2 is a
# real-kernel property, which is exactly finding #1 in sandbox-engine.md §0.
gateb:
	docker run --rm -v "$(CURDIR)/daemon:/src" -w /src golang:1.25-alpine \
	  go test -count=1 -v -skip 'TestSession(Isolation|Network)|TestInheritedListener|TestVsockLoopback' .

# The measurement O10 cites: can a guest-local process reach the guest's own AF_VSOCK
# listener? Separate target because it needs seccomp=unconfined for the same rig reason
# pivot_root does -- Docker's default profile returns EPERM for socket(AF_VSOCK), which is
# itself the evidence that O10's option (c) (seccomp-deny AF_VSOCK for tenant children)
# works. Under the default profile the test reports "unmeasured" rather than "unreachable".
vsock:
	docker run --rm --security-opt seccomp=unconfined \
	  -v "$(CURDIR)/daemon:/src" -w /src golang:1.25-alpine \
	  go test -count=1 -v -run TestVsockLoopback .

# The isolation test needs CAP_SYS_ADMIN to unshare a mount namespace. Kept as a
# separate target so `make gateb` stays a proof that Gate B needs NO privilege.
# seccomp=unconfined is a RIG requirement, not a design requirement: Docker's default
# seccomp profile returns EPERM for pivot_root even with CAP_SYS_ADMIN. A Firecracker
# guest has no such filter -- the daemon is PID 1 on a real kernel.
isolation:
	docker run --rm --cap-add SYS_ADMIN --cap-add NET_ADMIN --security-opt seccomp=unconfined \
	  -v "$(CURDIR)/daemon:/src" -w /src golang:1.25-alpine \
	  go test -count=1 -v -run 'TestSession(Isolation|Network)|TestInheritedListener' .

daemon-image:
	docker build -q -f Dockerfile.daemon -t agentenvd:dev . >/dev/null && echo "built agentenvd:dev"

# The daemon under the real configuration: a per-session mount namespace, the
# resolution root equal to the namespace root (decision #18), tenant code
# unprivileged (decision #17).
#
# This standalone daemon/console/legacy-manifest gate intentionally mounts a HOST source
# directory directly; it is not the decision #34 Fleet product path. A file edited on the
# Mac is in this standalone session on the next `make daemon-up`. `:ro` on the docker side and MS_RDONLY on the daemon
# side are two different mechanisms and both are wanted: the first stops this container
# from writing the repo, the second stops anything IN the session from writing the
# mount, including root.
#
# It mounts the SEARCH kit's skills because `sandbox-notes` is the skill about what this
# namespace does and does not contain -- which is what a bare `make console` or
# `make agent` session wants. The fleet gives each agent its own kit; this single-daemon
# target has to pick one, and picking one on a stated reason beats a fourth copy.
#
# `-p 127.0.0.1:9090:9090`, not `-p 9090:9090`. The short form binds 0.0.0.0, which put
# the daemon's ROOT file API on the LAN -- measured as `0.0.0.0:9090->9090/tcp` on the
# running container. Same reasoning `web.ts` already applies to itself.
daemon-up: daemon-image
	-docker rm -f agentenvd >/dev/null 2>&1
	docker run -d --name agentenvd --cap-add SYS_ADMIN --cap-add NET_ADMIN --security-opt seccomp=unconfined -p 127.0.0.1:9090:9090 \
	  -v "$(CURDIR)/demo/kits/search/skills:/skills-src:ro" agentenvd:dev \
	  -isolate -session-dir /sessions/one -skills-dir /skills-src -root / -addr / -listen tcp://0.0.0.0:9090 \
	  -session-env-file /run/session-env -auth-token-file /run/agentenv-token >/dev/null
	@sleep 0.5 && docker logs agentenvd 2>&1 | tail -3

# The pre-isolation configuration, kept so the conformance suite's two modes can be
# compared. NOT the production shape.
daemon-up-flat: daemon-image
	-docker rm -f agentenvd >/dev/null 2>&1
	docker run -d --name agentenvd -p 9090:9090 agentenvd:dev >/dev/null
	@sleep 0.5 && docker logs agentenvd 2>&1 | tail -2

daemon-down:
	-docker rm -f agentenvd >/dev/null 2>&1

# ---------------------------------------------------------------------------
# The fleet: N active Session slots, N sandboxes, one runtime process.
#
# One daemon is one session PERMANENTLY -- `-session-dir` never reaches the gRPC server,
# and the daemon pivot_roots its own process into the session root. So N active Sessions is N
# containers, and none of this needs a line of Go.
#
# demo/fleet.json is the rig placement and explicit provisioning input. Provisioning
# publishes immutable Agent assets/configuration and writes an owner-only completed
# binding; fleet-up and Web consume that exact binding instead of treating source files
# as runtime authority. Ports start at 9101 so a fleet survives `make all` (which owns
# `agentenvd` on 9090 and removes it by name).
# ---------------------------------------------------------------------------

# Explicit product step. It captures and publishes immutable Tool/Skill/config records,
# creates/reuses Registry Agent + Session facts, then binds each slot to exact IDs,
# config version/digest and resolved bundle digest. `fleet-up` never creates product
# objects and fails closed if this step has not completed.
fleet-provision:
	cd runtime && npx tsx src/fleet.ts provision

fleet-up: daemon-image
	cd runtime && npx tsx src/fleet.ts up

fleet-down:
	@cd runtime && npx tsx src/fleet.ts down

fleet-status:
	@cd runtime && npx tsx src/fleet.ts status

# Lifecycle negative controls against real Docker state: duplicate logical Session,
# removed-slot reconciliation, and unrelated same-name container ownership.
fleet-lifecycle:
	@cd runtime && npm run --silent fleet-lifecycle

# Ensure/refusal control: repeated up preserves exact routes and open channels. Durable
# replacement and stale-channel ABA remain unimplemented; the explicit rotate command
# must refuse with zero schema-v11 authority or fleet-owned Docker state mutation.
fleet-route-rotation:
	@cd runtime && npm run --silent fleet-route-rotation

# Containment, measured rather than asserted: every slot plants a nonce, then every slot
# is asked what it can see -- as the tenant, as ROOT over the RPC path, and through
# /proc/<pid>/root. The diagonal is the positive control; a slot blind to its OWN nonce
# fails the run, because a probe that sees nothing would otherwise pass vacuously. Peer
# network targets come from exact ACTIVE authority and immutable Docker ids while a
# stopped canary occupies the retired stable name, so legacy name lookup cannot pass.
fleet-isolation:
	@cd runtime && npx tsx src/fleet-isolation.ts

# The negative control, and the reason to believe the target above. Every slot is pointed
# at ONE daemon, so they share a workspace and must be caught. A clean run here is a
# FAILURE: it would mean the matrix cannot detect what it exists to detect.
fleet-isolation-alias:
	@cd runtime && npx tsx src/fleet-isolation.ts --alias

# What `all` runs. Teardown happens even when the check fails, so a red run cannot leave
# four containers holding ports 9101-9104.
fleet-gate: daemon-image
	@$(MAKE) --no-print-directory fleet-provision
	@$(MAKE) --no-print-directory fleet-up
	@st=0; \
		 $(MAKE) --no-print-directory fleet-route-rotation || st=$$?; \
		 $(MAKE) --no-print-directory fleet-isolation || st=$$?; \
		 $(MAKE) --no-print-directory fleet-isolation-alias || st=$$?; \
	 $(MAKE) --no-print-directory fleet-down; \
	 $(MAKE) --no-print-directory fleet-lifecycle || st=$$?; \
	 exit $$st

typecheck:
	cd runtime && npm run --silent typecheck

# Walking-skeleton Gate 2: the real pi + grpc-js dependency tree runs under the
# Node Permission Model while the checked-in protobuf, TLS gRPC and real
# AgentHarness Tool path succeed. Negative controls prove child processes,
# Workers, a real native addon, writes and out-of-allowlist reads remain denied.
walking-skeleton-gate-2:
	cd runtime && npm run --silent walking-skeleton-gate-2

# Repeat Gate 2 from a clean Linux filesystem with Linux-native dependencies.
# The exact image id and observed Node version are printed with the result; the
# repository and image must both satisfy the selected exact Node line.
walking-skeleton-gate-2-linux:
	cd runtime && npm run --silent walking-skeleton-gate-2-linux

# Product-surface gates for immutable Agent identity/config/assets, Web identity and
# interaction authorization. These are separate from O12 execution-route authority.
platform-registry:
	cd runtime && npm run --silent platform-registry

# Publication protocol and final-target fragment-generation exclusion gates.
sqlite-publication-foundation:
	cd runtime && npm run --silent sqlite-publication-foundation

# O12 rig evidence: SQLite route/Turn authority, real cross-process serialization,
# fenced pi SessionStorage, and a real AgentHarness superseded mid-model response.
turn-authority:
	cd runtime && npm run --silent turn-authority

# O12 HTTP/process gates. The local target uses a clearly labelled unsafe test Env only
# for renewal/shutdown state-machine races. The daemon target is the evidence layer:
# real node:http/SSE, real isolated agentenvd RPC/tool calls, and real SIGTERM/SIGKILL.
web-authority-local:
	cd runtime && npm run --silent web-authority-local

web-authority-daemon: daemon-image
	cd runtime && npm run --silent web-authority-daemon

web-authority: web-authority-local web-authority-daemon

# Stage 03 durability barrier. The local target covers deterministic bundles, retained
# operations/backups and the real HTTP/SSE commit point. The Docker target additionally
# proves engine-level quiescence against a detached writer and captures a real sandbox.
workspace-durability-local:
	cd runtime && npm run --silent workspace-durability-local

workspace-durability-docker: daemon-image
	cd runtime && npm run --silent workspace-durability-docker

workspace-durability: workspace-durability-local workspace-durability-docker

# T1 negative controls. Origin and loopback are deliberately insufficient: every data
# and mutation route must stop before dispatch without the boot-scoped operator token.
control-auth:
	cd runtime && npm run --silent control-auth

conformance:
	cd runtime && AGENTENV_ISOLATED=1 AGENTENV_ROOT=/ AGENTENV_TOKEN=$(RIG_TOKEN) npm run --silent conformance

conformance-flat:
	cd runtime && npm run --silent conformance

# The tool-layer path policy: the predicate, plus proof that pi's tool_call gate is
# actually wired (a policy registered via subscribe() would gate nothing).
policy:
	cd runtime && AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx src/policy-check.ts

# mux is gate 3, and it is in `all` because it is the only target that would catch a
# regression in the marginal per-session cost that decision #1 rests on.
mux:
	cd runtime && AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx --expose-gc src/mux.ts

# Hands on the sandbox, with a human where the model would be. `make daemon-up` first.
# Not in `all`: it is interactive, and nothing in it is a gate.
console:
	cd runtime && AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx src/console.ts

# The whole stack at once: a live model driving pi's AgentHarness, its tool calls crossing
# the wire into the session namespace. Needs CRS_API_KEY in the environment -- deliberately
# not stored anywhere in this repo.
agent:
	cd runtime && AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx src/agent.ts

# The current Registry/Admin v12 markerless developer preview plus its bounded model-only
# message sidecar. Requires CRS_API_KEY plus AGENT_MODEL_PROFILE_ID, CRS_BASE_URL, AGENT_MODEL,
# and AGENT_EFFORT as the exact deployment profile. Each run creates disposable
# state with synthetic identity. It is not the final-v12 publisher, login path, or product
# Turn authority/Runtime. Default is loopback; use WEB_BIND_IP=$(tailscale ip -4) to obtain
# and exact-bind the local Tailscale address. The server admits the CGNAT literal; it does
# not prove interface ownership.
web:
	cd runtime && npm run --silent web

registry-web-preview:
	cd runtime && npm run --silent registry-web-preview

# The file-based tool and skill loaders. Part 2 is why this needs a live daemon: the
# interpolation is checked by sending metacharacters through the guest's real
# /bin/sh -c and requiring them back byte-identical.
manifest:
	cd runtime && AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx src/manifest-check.ts

# Per-RPC latency, the measurement §7 of rpc-executionenv.md calls unverified item #1.
# Not in `all`: it is a number to record, not a gate to pass.
latency:
	cd runtime && AGENTENV_ROOT=/ AGENTENV_TOKEN=$(RIG_TOKEN) npx tsx src/latency.ts

# Decision #24: the isolated daemon must REFUSE to serve without a token, not warn about
# it. A warning here would be a control that reports as done and does nothing -- #20's bug
# shape, and the reason this is a target rather than a code comment.
auth-required: daemon-image
	@out=$$(docker run --rm --cap-add SYS_ADMIN --security-opt seccomp=unconfined agentenvd:dev \
	  -isolate -session-dir /sessions/one -root / -addr / 2>&1 || true); \
	if echo "$$out" | grep -q 'requires -auth-token-file'; then \
	  echo "PASS  the isolated daemon refuses to serve unauthenticated"; \
	else \
	  echo "FAIL  expected a refusal, got: $$out"; exit 1; \
	fi

# Isolated mode must also fail closed on a root or otherwise invalid tenant identity.
# The rejection happens before the Session root is built, so NET_ADMIN is intentionally
# unnecessary here; this target is about configuration admission, not network setup.
tenant-required: daemon-image
	@out=$$(docker run --rm --cap-add SYS_ADMIN --security-opt seccomp=unconfined agentenvd:dev \
	  -isolate -tenant-uid 0 -tenant-gid 0 -session-dir /sessions/one -root / -addr / 2>&1 || true); \
	if echo "$$out" | grep -q 'requires positive non-root -tenant-uid and -tenant-gid'; then \
	  echo "PASS  the isolated daemon refuses a root tenant identity"; \
	else \
	  echo "FAIL  expected a root-tenant refusal, got: $$out"; exit 1; \
	fi

# The full aggregate deliberately requires Docker: it includes the clean-Linux
# exact-Node Gate 2 in addition to the host gate.
all: gateb vsock isolation auth-required tenant-required daemon-up typecheck walking-skeleton-gate-2 walking-skeleton-gate-2-linux sqlite-publication-foundation platform-registry control-auth turn-authority web-authority workspace-durability conformance policy manifest mux daemon-down fleet-gate
