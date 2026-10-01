#!/bin/sh
# Feasibility spike: boot ONE Session microVM and leave it running.
#
#   firecracker/spike-vm.sh <name> [skills-dir]
#
# Prints the transport and token to use against it, e.g.
#   AGENTENV_TRANSPORT=vsock://<dir>/vsock.sock:1024 AGENTENV_TOKEN=<token> ...
set -eu
FC_HOME=${FC_HOME:-$HOME/.local/opt/firecracker}
NAME=${1:?name}
SKILLS=${2:-$(cd "$(dirname "$0")/../demo/kits/data/skills" && pwd)}
D=$FC_HOME/vms/$NAME
mkdir -p "$D" && chmod 700 "$D"
rm -f "$D/vsock.sock" "$D/api.sock"

[ -f "$D/workspace.ext4" ] || { truncate -s 1G "$D/workspace.ext4"; mkfs.ext4 -q -L workspace "$D/workspace.ext4"; }
rm -f "$D/skills.ext4"; mkfs.ext4 -q -L skills -d "$SKILLS" "$D/skills.ext4" 16M
TOKEN=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')
rm -f "$D/token.raw"; printf %s "$TOKEN" > "$D/token.raw"; truncate -s 4096 "$D/token.raw"; chmod 600 "$D/token.raw"

cat > "$D/config.json" <<EOF
{
  "boot-source": {
    "kernel_image_path": "$FC_HOME/vmlinux-6.1.155",
    "boot_args": "console=ttyS0 reboot=k panic=1 pci=off ro init=/sbin/agent-init"
  },
  "drives": [
    {"drive_id": "rootfs", "path_on_host": "$FC_HOME/rootfs.ext4", "is_root_device": true, "is_read_only": true},
    {"drive_id": "workspace", "path_on_host": "$D/workspace.ext4", "is_root_device": false, "is_read_only": false},
    {"drive_id": "skills", "path_on_host": "$D/skills.ext4", "is_root_device": false, "is_read_only": true},
    {"drive_id": "token", "path_on_host": "$D/token.raw", "is_root_device": false, "is_read_only": true}
  ],
  "machine-config": {"vcpu_count": 1, "mem_size_mib": 256},
  "vsock": {"guest_cid": 3, "uds_path": "$D/vsock.sock"}
}
EOF
nohup "$FC_HOME/firecracker" --api-sock "$D/api.sock" --config-file "$D/config.json" > "$D/console.log" 2>&1 &
echo $! > "$D/pid"
echo "transport=vsock://$D/vsock.sock:1024"
echo "token=$TOKEN"
echo "pid=$(cat "$D/pid") console=$D/console.log"
