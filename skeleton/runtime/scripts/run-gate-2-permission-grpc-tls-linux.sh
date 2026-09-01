#!/bin/sh
set -eu

runtime_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
repository_root=$(CDPATH= cd -- "$runtime_root/../.." && pwd)
node_image=${GATE2_NODE_IMAGE:-node@sha256:f22d6a1f082c02f292e86929b5b0442ac2e5eaf438a5dea9b1566601c3e05940}

if ! command -v docker >/dev/null 2>&1; then
  echo "walking-skeleton Gate 2 Linux run requires Docker" >&2
  exit 1
fi

case "$repository_root" in
  *,*)
    echo "walking-skeleton Gate 2 Linux run does not support a repository path containing a comma" >&2
    exit 1
    ;;
esac

if ! image_id=$(docker image inspect "$node_image" --format '{{.Id}}' 2>/dev/null); then
  docker pull "$node_image" >/dev/null
  image_id=$(docker image inspect "$node_image" --format '{{.Id}}')
fi

# Install and execute from a disposable Linux filesystem. The repository is mounted
# read-only so native packages cannot reuse the host's node_modules or mutate evidence.
docker run --rm \
  --mount "type=bind,src=$repository_root,dst=/source,readonly" \
  "$image_id" \
  sh -c '
    set -eu
    work_root=/tmp/agent-platform
    mkdir -p "$work_root/skeleton/runtime/src" \
      "$work_root/skeleton/runtime/scripts" \
      "$work_root/skeleton/proto"
    cp /source/README.md "$work_root/README.md"
    cp /source/skeleton/runtime/.node-version /source/skeleton/runtime/.npmrc \
      /source/skeleton/runtime/package.json /source/skeleton/runtime/package-lock.json \
      "$work_root/skeleton/runtime/"
    cp /source/skeleton/runtime/src/gate-2-permission-grpc-tls.ts \
      "$work_root/skeleton/runtime/src/"
    cp /source/skeleton/runtime/src/tools.ts "$work_root/skeleton/runtime/src/"
    cp /source/skeleton/runtime/scripts/assert-node-version.mjs \
      /source/skeleton/runtime/scripts/run-gate-2-permission-grpc-tls.sh \
      "$work_root/skeleton/runtime/scripts/"
    cp /source/skeleton/proto/agentenv.proto "$work_root/skeleton/proto/"
    cd "$work_root/skeleton/runtime"
    npm ci --no-audit --no-fund --loglevel=error
    node scripts/assert-node-version.mjs
    sh scripts/run-gate-2-permission-grpc-tls.sh
    printf "%s\n" "walking-skeleton-gate-2-linux observed-node=$(node --version) verdict=PASS"
  '

printf '%s\n' "walking-skeleton-gate-2-linux image-reference=$node_image image-id=$image_id verdict=PASS"
