#!/bin/sh
# Install the pinned Firecracker VMM and guest kernel into $FC_HOME, as an ordinary user.
#
#   firecracker/install.sh
#
# Both downloads are checked against pinned SHA-256 values; a mismatch aborts before
# anything is linked into place. Bumping a version means bumping its hash here.
set -eu
FC_HOME=${FC_HOME:-$HOME/.local/opt/firecracker}
FC_VERSION=v1.17.0
FC_TGZ_SHA256=06094a1108ae9e82aa4c23a775aa92758f53f1175d422270d9d6162cb9ade558
KERNEL=vmlinux-6.1.155
KERNEL_URL=https://s3.amazonaws.com/spec.ccfc.min/firecracker-ci/v1.15/x86_64/$KERNEL
KERNEL_SHA256=e20e46d0c36c55c0d1014eb20576171b3f3d922260d9f792017aeff53af3d4f2

[ "$(uname -s)" = Linux ] && [ "$(uname -m)" = x86_64 ] || { echo "Firecracker needs Linux x86_64" >&2; exit 1; }
[ -r /dev/kvm ] && [ -w /dev/kvm ] || { echo "/dev/kvm is not read/write for $(id -un)" >&2; exit 1; }
mkdir -p "$FC_HOME"
cd "$FC_HOME"

check() { echo "$2  $1" | sha256sum -c --quiet - || { echo "checksum mismatch: $1" >&2; rm -f "$1"; exit 1; }; }

if [ ! -x "release-$FC_VERSION-x86_64/firecracker-$FC_VERSION-x86_64" ]; then
  curl -fsSL -o fc.tgz \
    "https://github.com/firecracker-microvm/firecracker/releases/download/$FC_VERSION/firecracker-$FC_VERSION-x86_64.tgz"
  check fc.tgz "$FC_TGZ_SHA256"
  tar xzf fc.tgz
  (cd "release-$FC_VERSION-x86_64" && sha256sum -c --quiet --ignore-missing SHA256SUMS)
fi
ln -sf "release-$FC_VERSION-x86_64/firecracker-$FC_VERSION-x86_64" firecracker

if [ ! -f "$KERNEL" ]; then
  curl -fsSL -o "$KERNEL.tmp" "$KERNEL_URL"
  check "$KERNEL.tmp" "$KERNEL_SHA256"
  mv "$KERNEL.tmp" "$KERNEL"
fi
check "$KERNEL" "$KERNEL_SHA256"

./firecracker --version | head -1
echo "kernel $FC_HOME/$KERNEL"
