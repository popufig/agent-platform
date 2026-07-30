.PHONY: proto gateb daemon-image daemon-up daemon-down conformance typecheck all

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
	  go test -count=1 -v .

daemon-image:
	docker build -q -f Dockerfile.daemon -t agentenvd:dev . >/dev/null && echo "built agentenvd:dev"

daemon-up: daemon-image
	-docker rm -f agentenvd >/dev/null 2>&1
	docker run -d --name agentenvd -p 9090:9090 agentenvd:dev >/dev/null
	@sleep 0.5 && docker logs agentenvd 2>&1 | tail -2

daemon-down:
	-docker rm -f agentenvd >/dev/null 2>&1

typecheck:
	cd runtime && npm run --silent typecheck

conformance:
	cd runtime && npm run --silent conformance

all: gateb daemon-up typecheck conformance daemon-down
