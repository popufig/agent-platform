.PHONY: proto gateb isolation daemon-image daemon-up daemon-up-flat daemon-down conformance conformance-flat policy typecheck all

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
	  go test -count=1 -v -skip TestSessionIsolation .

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
daemon-up: daemon-image
	-docker rm -f agentenvd >/dev/null 2>&1
	docker run -d --name agentenvd --cap-add SYS_ADMIN --security-opt seccomp=unconfined -p 9090:9090 agentenvd:dev \
	  -isolate -session-dir /sessions/one -root / -addr / -listen tcp://0.0.0.0:9090 \
	  -session-env-file /run/session-env >/dev/null
	@sleep 0.5 && docker logs agentenvd 2>&1 | tail -3

# The pre-isolation configuration, kept so the conformance suite's two modes can be
# compared. NOT the production shape.
daemon-up-flat: daemon-image
	-docker rm -f agentenvd >/dev/null 2>&1
	docker run -d --name agentenvd -p 9090:9090 agentenvd:dev >/dev/null
	@sleep 0.5 && docker logs agentenvd 2>&1 | tail -2

daemon-down:
	-docker rm -f agentenvd >/dev/null 2>&1

typecheck:
	cd runtime && npm run --silent typecheck

conformance:
	cd runtime && AGENTENV_ISOLATED=1 AGENTENV_ROOT=/ npm run --silent conformance

conformance-flat:
	cd runtime && npm run --silent conformance

# The tool-layer path policy: the predicate, plus proof that pi's tool_call gate is
# actually wired (a policy registered via subscribe() would gate nothing).
policy:
	cd runtime && npx tsx src/policy-check.ts

all: gateb isolation daemon-up typecheck conformance policy daemon-down
