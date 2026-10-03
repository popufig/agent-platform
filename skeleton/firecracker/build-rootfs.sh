#!/bin/sh
# Build the shared, read-only Session rootfs for Firecracker, as an ordinary user.
#
#   firecracker/build-rootfs.sh            # -> $FC_HOME/rootfs.ext4
#
# Alpine 3.21 + the base toolchain and the kits' software (data analysis, web research,
# documents), agentenvd, egressfwd, and agent-init as PID 1. No sudo: apk runs in --usermode and mkfs.ext4 -d packs the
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
BASE="coreutils python3 py3-pip git curl nodejs npm ripgrep"
ANALYSIS="py3-pandas py3-numpy py3-scipy py3-pyarrow py3-openpyxl py3-matplotlib py3-tabulate sqlite postgresql16-client mariadb-client font-wqy-zenhei font-dejavu"
RESEARCH="py3-requests py3-beautifulsoup4 py3-lxml py3-readability-lxml lynx"
DOCS="pandoc-cli poppler-utils py3-pypdf py3-pdfminer py3-markdown py3-typing-extensions"
./apktools/sbin/apk.static -X "$MIRROR/main" -X "$MIRROR/community" --root "$B/root" --keys-dir "$B/root/etc/apk/keys" \
  --usermode --no-scripts --no-cache add $BASE $ANALYSIS $RESEARCH $DOCS >/dev/null 2>&1 || true
# --usermode skips install scripts; postgresql-common's script is what links the client
# binaries into /usr/bin, so do it here.
for b in psql pg_dump pg_restore; do
  [ -x "root/usr/libexec/postgresql16/$b" ] && ln -sf "../libexec/postgresql16/$b" "root/usr/bin/$b"  # relative: resolves on the host check and in the guest
done
for b in python3 pip3 git curl node npm rg pandoc pdftotext psql mysql sqlite3 lynx; do
  test -x "root/usr/bin/$b" || { echo "missing $b in rootfs" >&2; exit 1; }
done

# python-docx is not packaged for Alpine; it is pure Python, so the pinned wheel is unpacked
# straight into site-packages after its checksum is verified.
PYSITE=$(ls -d root/usr/lib/python3.*/site-packages | head -1)
DOCX_WHEEL=python_docx-1.2.0-py3-none-any.whl
[ -f "$DOCX_WHEEL" ] || curl -fsSL -o "$DOCX_WHEEL" \
  https://files.pythonhosted.org/packages/d0/00/1e03a4989fa5795da308cd774f05b704ace555a70f9bf9d3be057b680bcf/$DOCX_WHEEL
echo "3fd478f3250fbbbfd3b94fe1e985955737c145627498896a8a6bf81f4baf66c7  $DOCX_WHEEL" | sha256sum -c --quiet -
python3 -m zipfile -e "$DOCX_WHEEL" "$PYSITE"

# Headless charts with a CJK font first, so Chinese labels render without setup.
cat > root/etc/matplotlibrc <<'RC'
backend: Agg
font.family: sans-serif
font.sans-serif: WenQuanYi Zen Hei, DejaVu Sans
axes.unicode_minus: False
RC

(cd "$HERE/../daemon" && CGO_ENABLED=0 go build -trimpath -o "$B/root/usr/local/bin/agentenvd" . \
  && CGO_ENABLED=0 go build -trimpath -o "$B/root/usr/local/bin/egressfwd" ./egressfwd)
install -m 0755 "$HERE/agent-init" root/sbin/agent-init
mkdir -p root/sessions root/skills-src root/workspace root/host-only
echo HOST-ONLY-CANARY-8f3a1c > root/host-only/secret.txt
echo "nameserver 1.1.1.1" > root/etc/resolv.conf

rm -f "$FC_HOME/rootfs.ext4.tmp"
mkfs.ext4 -q -L rootfs -d root "$FC_HOME/rootfs.ext4.tmp" 2G
mv "$FC_HOME/rootfs.ext4.tmp" "$FC_HOME/rootfs.ext4"
echo "built $FC_HOME/rootfs.ext4"
