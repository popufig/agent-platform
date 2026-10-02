#!/bin/sh
# Build the shared, read-only Session rootfs for Firecracker, as an ordinary user.
#
#   firecracker/build-rootfs.sh            # -> $FC_HOME/rootfs.ext4
#
# Alpine 3.21 + coreutils python3 py3-pip git curl nodejs npm, agentenvd, egressfwd, and
# agent-init as PID 1. No sudo: apk runs in --usermode and mkfs.ext4 -d packs the
# tree. Files therefore belong to the building user's uid in the image; that is fine
# because tenant code (uid 65534) needs only read/exec on them and never owns them.
set -eu
FC_HOME=${FC_HOME:-$HOME/.local/opt/firecracker}
HERE=$(cd "$(dirname "$0")" && pwd)
MIRROR=https://dl-cdn.alpinelinux.org/alpine/v3.21
B=$FC_HOME/build
mkdir -p "$B"
cd "$B"

if [ ! -f mini.tgz ]; then
  V=$(curl -fsSL "$MIRROR/releases/x86_64/latest-releases.yaml" | grep -m1 -E '^\s+version:' | awk '{print $2}')
  curl -fsSL -o mini.tgz "$MIRROR/releases/x86_64/alpine-minirootfs-$V-x86_64.tar.gz"
fi
if [ ! -x apktools/sbin/apk.static ]; then
  APK=$(curl -fsSL "$MIRROR/main/x86_64/" | grep -oE 'apk-tools-static-[0-9][^"]*\.apk' | head -1)
  curl -fsSL -o apkstatic.apk "$MIRROR/main/x86_64/$APK"
  mkdir -p apktools && tar xzf apkstatic.apk -C apktools 2>/dev/null || true
fi

rm -rf root && mkdir root && tar xzf mini.tgz -C root
# --usermode cannot chown; the resulting "errors updating directory permissions" are
# expected and harmless here (see the header).
./apktools/sbin/apk.static -X "$MIRROR/main" --root "$B/root" --keys-dir "$B/root/etc/apk/keys" \
  --usermode --no-scripts --no-cache add coreutils python3 py3-pip git curl nodejs npm >/dev/null 2>&1 || true
for b in python3 pip3 git curl node npm; do test -x "root/usr/bin/$b" || { echo "missing $b in rootfs" >&2; exit 1; }; done

(cd "$HERE/../daemon" && CGO_ENABLED=0 go build -trimpath -o "$B/root/usr/local/bin/agentenvd" . \
  && CGO_ENABLED=0 go build -trimpath -o "$B/root/usr/local/bin/egressfwd" ./egressfwd)
install -m 0755 "$HERE/agent-init" root/sbin/agent-init
mkdir -p root/sessions root/skills-src root/workspace root/host-only
echo HOST-ONLY-CANARY-8f3a1c > root/host-only/secret.txt
echo "nameserver 1.1.1.1" > root/etc/resolv.conf

rm -f "$FC_HOME/rootfs.ext4.tmp"
mkfs.ext4 -q -L rootfs -d root "$FC_HOME/rootfs.ext4.tmp" 512M
mv "$FC_HOME/rootfs.ext4.tmp" "$FC_HOME/rootfs.ext4"
echo "built $FC_HOME/rootfs.ext4"
