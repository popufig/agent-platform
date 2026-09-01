#!/bin/sh
set -eu

runtime_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
repository_root=$(CDPATH= cd -- "$runtime_root/../.." && pwd)
gate2_tmp_dir=$(mktemp -d "${TMPDIR:-/tmp}/agent-platform-gate2.XXXXXX")
trap 'rm -rf "$gate2_tmp_dir"' EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

unset NODE_OPTIONS

node "$runtime_root/scripts/assert-node-version.mjs"

test -f "$repository_root/README.md"
test -f /etc/hosts

openssl_bin=${OPENSSL_BIN:-openssl}
if ! command -v "$openssl_bin" >/dev/null 2>&1; then
  echo "walking-skeleton Gate 2 requires openssl (or OPENSSL_BIN)" >&2
  exit 1
fi
openssl_version=$($openssl_bin version)
if ! "$openssl_bin" req -help 2>&1 | grep -- '-addext' >/dev/null; then
  echo "walking-skeleton Gate 2 requires an openssl-compatible req command with -addext" >&2
  exit 1
fi

generate_certificate() {
  certificate_name=$1
  if ! "$openssl_bin" req \
    -x509 \
    -newkey rsa:2048 \
    -nodes \
    -sha256 \
    -days 1 \
    -subj "/CN=$certificate_name" \
    -addext "subjectAltName=DNS:$certificate_name,IP:127.0.0.1" \
    -keyout "$gate2_tmp_dir/$certificate_name-key.pem" \
    -out "$gate2_tmp_dir/$certificate_name-cert.pem" \
    2>"$gate2_tmp_dir/$certificate_name-openssl.err"
  then
    sed -n '1,120p' "$gate2_tmp_dir/$certificate_name-openssl.err" >&2
    exit 1
  fi
  test -s "$gate2_tmp_dir/$certificate_name-key.pem"
  test -s "$gate2_tmp_dir/$certificate_name-cert.pem"
  "$openssl_bin" x509 \
    -in "$gate2_tmp_dir/$certificate_name-cert.pem" \
    -checkend 0 \
    -noout \
    >/dev/null
  certificate_extensions=$($openssl_bin x509 \
    -in "$gate2_tmp_dir/$certificate_name-cert.pem" \
    -noout \
    -ext subjectAltName)
  case "$certificate_extensions" in
    *"DNS:$certificate_name"*"IP Address:127.0.0.1"*) ;;
    *)
      echo "generated certificate has an unexpected subjectAltName: $certificate_extensions" >&2
      exit 1
      ;;
  esac
}

generate_certificate localhost
generate_certificate wronghost

# Positive controls for every permission denial below: each correctly named scope
# must report granted and its corresponding real operation must succeed.
(
  cd "$runtime_root"
  GATE2_POSITIVE_READ="$runtime_root/package.json" \
  GATE2_POSITIVE_WRITE="$gate2_tmp_dir/positive-write" \
    node \
    --permission \
    --allow-addons \
    --allow-child-process \
    --allow-worker \
    --allow-fs-read="$runtime_root/node_modules" \
    --allow-fs-read="$runtime_root/package.json" \
    --allow-fs-write="$gate2_tmp_dir" \
    --input-type=module \
    --eval 'import { spawnSync } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs"; import { Worker } from "node:worker_threads"; import Database from "better-sqlite3"; const scopes = { addon: process.permission.has("addon"), child: process.permission.has("child"), worker: process.permission.has("worker"), fsRead: process.permission.has("fs.read", process.env.GATE2_POSITIVE_READ), fsWrite: process.permission.has("fs.write", process.env.GATE2_POSITIVE_WRITE) }; if (Object.values(scopes).some((granted) => !granted)) throw new Error(`permission positive control did not observe every grant: ${JSON.stringify(scopes)}`); readFileSync(process.env.GATE2_POSITIVE_READ); writeFileSync(process.env.GATE2_POSITIVE_WRITE, "positive"); if (spawnSync(process.execPath, ["--version"]).status !== 0) throw new Error("child positive control failed"); const worker = new Worker("0", { eval: true }); await worker.terminate(); const db = new Database(":memory:"); db.close(); console.log(JSON.stringify({gate:"walking-skeleton-gate-2-permission-positive-control",scopes,verdict:"PASS"}))'
)

GATE2_SOURCE_PATH="$runtime_root/src/gate-2-permission-grpc-tls.ts" \
GATE2_PROTO_PATH="$runtime_root/../proto/agentenv.proto" \
GATE2_PI_AI_PACKAGE_JSON="$runtime_root/node_modules/@earendil-works/pi-ai/package.json" \
GATE2_TLS_CERTIFICATE="$gate2_tmp_dir/localhost-cert.pem" \
GATE2_TLS_PRIVATE_KEY="$gate2_tmp_dir/localhost-key.pem" \
GATE2_TLS_WRONG_CERTIFICATE="$gate2_tmp_dir/wronghost-cert.pem" \
GATE2_FORBIDDEN_READ_PATH="$repository_root/README.md" \
GATE2_FORBIDDEN_WRITE_PATH="$gate2_tmp_dir/forbidden-write" \
GATE2_CERT_TOOL_OPENSSL_VERSION="$openssl_version" \
node \
  --permission \
  --allow-fs-read="$runtime_root/src/gate-2-permission-grpc-tls.ts" \
  --allow-fs-read="$runtime_root/src/tools.ts" \
  --allow-fs-read="$runtime_root/node_modules" \
  --allow-fs-read="$runtime_root/package.json" \
  --allow-fs-read="$runtime_root/../proto/agentenv.proto" \
  --allow-fs-read="$gate2_tmp_dir" \
  "$runtime_root/src/gate-2-permission-grpc-tls.ts"

printf '%s\n' "walking-skeleton-gate-2-host observed-node=$(node --version) verdict=PASS"
