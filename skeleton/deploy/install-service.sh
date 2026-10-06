#!/bin/sh
# Install the platform as a systemd USER service (Linux), plus a daily backup timer.
#
#   deploy/install-service.sh            # then edit ~/.config/agent-platform/platform.env
#   systemctl --user enable --now agent-platform agent-platform-backup.timer
#
# Needs `loginctl enable-linger $USER` (once, by an admin) so the service survives logout.
# No root, no Docker. Re-running it rewrites the unit files and never touches platform.env.
set -eu
SKELETON=$(cd "$(dirname "$0")/.." && pwd)
UNITS=${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user
CONF=${XDG_CONFIG_HOME:-$HOME/.config}/agent-platform
mkdir -p "$UNITS" "$CONF"
chmod 700 "$CONF"

if [ ! -f "$CONF/platform.env" ]; then
  umask 077
  cat > "$CONF/platform.env" <<'ENV'
# agent-platform service settings (systemd EnvironmentFile). Non-secret values only:
# the model key comes from CRS_API_KEY_COMMAND, which prints it at start.
CRS_BASE_URL=https://example.invalid/v1
CRS_API_KEY_COMMAND=cat /path/to/secret
AGENT_MODEL=gpt-6-astra
AGENT_MODELS=gpt-6-astra
AGENT_EFFORT=medium
WEB_BIND_IP=100.64.0.1
PLATFORM_ADMINS=you@example.com
IDLE_STOP_MINUTES=30
MAX_RUNNING_SANDBOXES=20
MAX_SESSIONS_PER_USER=10
SESSION_PORTS=20000-20999
AGENT_CONTEXT_WINDOW=272000
# EGRESS_FAKE_IP_CIDR=198.18.0.0/15
# BACKUP_DIR=/home/you/agent-platform-backups   (default: $HOME/agent-platform-backups)
# BACKUP_KEEP=14
# BACKUP_RSYNC_DEST=user@host:/srv/agent-platform-backups
# Alerts (crash, failed backup, disk, sandboxes, model errors). The URL is a credential.
# ALERT_WEBHOOK_URL=https://open.feishu.cn/open-apis/bot/v2/hook/...
# ALERT_WEBHOOK_KIND=feishu        # feishu | wecom | slack | generic
# PLATFORM_NAME=agent-platform
ENV
  echo "wrote $CONF/platform.env — edit it before starting the service"
fi

cat > "$UNITS/agent-platform.service" <<UNIT
[Unit]
Description=agent platform (Firecracker sandboxes)
After=network-online.target
# Restart=on-failure handles a single crash (the platform itself reports the unclean exit);
# this fires when systemd gives up restarting it.
OnFailure=agent-platform-alert@%n.service

[Service]
Type=simple
EnvironmentFile=$CONF/platform.env
WorkingDirectory=$SKELETON/runtime
# Rebuild the guest rootfs from the current daemon source (rootless, ~10 s).
ExecStartPre=/usr/bin/make -C $SKELETON sandbox-image
# node itself, not npx/tsx (which spawn children): systemd's MainPID must BE the platform,
# or KillMode=process signals a wrapper and leaves the server holding its ports.
ExecStart=/usr/bin/env node --import tsx src/web.ts
# SIGINT is the graceful path: the platform asks every VM to flush and stop.
KillSignal=SIGINT
# Only the platform process is signalled. The default (control-group) would SIGINT/SIGKILL
# every VMM in the cgroup directly -- measured: a crash hard-killed the running VM and the
# next boot needed ext4 journal recovery. VMs left by a crash are stopped gracefully by the
# restarted platform instead (pid + /proc cmdline checked, then Ctrl-Alt-Del).
KillMode=process
TimeoutStopSec=60
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
UNIT

cat > "$UNITS/agent-platform-backup.service" <<UNIT
[Unit]
Description=agent platform backup
OnFailure=agent-platform-alert@%n.service

[Service]
Type=oneshot
EnvironmentFile=$CONF/platform.env
ExecStart=$SKELETON/deploy/backup.sh
UNIT

cat > "$UNITS/agent-platform-backup.timer" <<UNIT
[Unit]
Description=daily agent platform backup

[Timer]
OnCalendar=*-*-* 03:30
Persistent=true
RandomizedDelaySec=10m

[Install]
WantedBy=timers.target
UNIT

cat > "$UNITS/agent-platform-alert@.service" <<UNIT
[Unit]
Description=agent platform alert for %i

[Service]
Type=oneshot
EnvironmentFile=$CONF/platform.env
ExecStart=$SKELETON/deploy/alert.sh "%i failed on %H; see journalctl --user -u %i"
UNIT

systemctl --user daemon-reload
echo "installed agent-platform.service, agent-platform-backup.timer and agent-platform-alert@.service"
