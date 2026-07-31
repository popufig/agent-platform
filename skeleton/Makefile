.PHONY: proto gateb vsock mux latency console agent web manifest auth-required isolation daemon-image daemon-up daemon-up-flat daemon-down conformance conformance-flat policy typecheck fleet-up fleet-down fleet-status fleet-isolation fleet-isolation-alias fleet-gate all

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
	  go test -count=1 -v -skip 'TestSessionIsolation|TestVsockLoopback' .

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
	docker run --rm --cap-add SYS_ADMIN --security-opt seccomp=unconfined \
	  -v "$(CURDIR)/daemon:/src" -w /src golang:1.25-alpine \
	  go test -count=1 -v -run TestSessionIsolation .

daemon-image:
	docker build -q -f Dockerfile.daemon -t agentenvd:dev . >/dev/null && echo "built agentenvd:dev"

# The daemon under the real configuration: a per-session mount namespace, the
# resolution root equal to the namespace root (decision #18), tenant code
# unprivileged (decision #17).
#
# The skill layer arrives as a HOST bind mount rather than a COPY in the image, so a
# file edited on the Mac is in the session on the next `make daemon-up` -- which is the
# point of skills being files. `:ro` on the docker side and MS_RDONLY on the daemon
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
	docker run -d --name agentenvd --cap-add SYS_ADMIN --security-opt seccomp=unconfined -p 127.0.0.1:9090:9090 \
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
# The fleet: N agents, N sandboxes, one runtime process.
#
# One daemon is one session PERMANENTLY -- `-session-dir` never reaches the gRPC server,
# and the daemon pivot_roots its own process into the session root. So N agents is N
# containers, and none of this needs a line of Go.
#
# demo/fleet.json is the single source of truth: these targets read it to start the
# containers, and `make web` reads the same file to build its slots. Ports start at 9101
# so a fleet survives `make all` (which owns `agentenvd` on 9090 and removes it by name).
# ---------------------------------------------------------------------------

fleet-up: daemon-image
	cd runtime && npx tsx src/fleet.ts up

fleet-down:
	@cd runtime && npx tsx src/fleet.ts down

fleet-status:
	@cd runtime && npx tsx src/fleet.ts status

# Containment, measured rather than asserted: every slot plants a nonce, then every slot
# is asked what it can see -- as the tenant, as ROOT over the RPC path, and through
# /proc/<pid>/root. The diagonal is the positive control; a slot blind to its OWN nonce
# fails the run, because a probe that sees nothing would otherwise pass vacuously.
fleet-isolation:
	@cd runtime && npx tsx src/fleet-isolation.ts

# The negative control, and the reason to believe the target above. Every slot is pointed
# at ONE daemon, so they share a workspace and must be caught. A clean run here is a
# FAILURE: it would mean the matrix cannot detect what it exists to detect.
fleet-isolation-alias:
	@cd runtime && npx tsx src/fleet-isolation.ts --alias

# What `all` runs. Teardown happens even when the check fails, so a red run cannot leave
# three containers holding ports 9101-9103.
fleet-gate: daemon-image
	@$(MAKE) --no-print-directory fleet-up
	@st=0; \
	 $(MAKE) --no-print-directory fleet-isolation || st=$$?; \
	 $(MAKE) --no-print-directory fleet-isolation-alias || st=$$?; \
	 $(MAKE) --no-print-directory fleet-down; \
	 exit $$st

typecheck:
	cd runtime && npm run --silent typecheck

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

# The same stack with a browser in front of it, plus the three things a transcript
# cannot show: the tool set is a directory of files, /skills is a real read-only mount
# the model can run scripts from, and N agents run side by side in N sandboxes off ONE
# runtime process. Needs CRS_API_KEY. `make fleet-up` first.
#
# No AGENTENV_TOKEN here: each slot's token is derived from its id (see fleet.ts), so a
# single shared credential would defeat the point of the fleet having N of them.
web:
	cd runtime && npx tsx src/web.ts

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

all: gateb vsock isolation auth-required daemon-up typecheck conformance policy manifest mux daemon-down fleet-gate
