#!/bin/sh
# Post one line to the operator's alert webhook (systemd OnFailure= hook, and by hand).
#
#   deploy/alert.sh "agent-platform-backup.service failed"
#
# Reads ALERT_WEBHOOK_URL and ALERT_WEBHOOK_KIND (feishu | wecom | slack | generic) from the
# environment -- under systemd, from platform.env. Without a URL it only logs. The URL is
# never printed: anyone holding it can post to the channel.
set -eu
text="${PLATFORM_NAME:-agent-platform}: $*"
echo "alert: $text"
[ -n "${ALERT_WEBHOOK_URL:-}" ] || exit 0
esc=$(printf '%s' "$text" | sed 's/\\/\\\\/g; s/"/\\"/g')
case "${ALERT_WEBHOOK_KIND:-generic}" in
  feishu) body="{\"msg_type\":\"text\",\"content\":{\"text\":\"🔴 $esc\"}}" ;;
  wecom)  body="{\"msgtype\":\"text\",\"text\":{\"content\":\"🔴 $esc\"}}" ;;
  *)      body="{\"text\":\"🔴 $esc\"}" ;;
esac
curl -fsS -m 10 -H 'content-type: application/json' -d "$body" "$ALERT_WEBHOOK_URL" >/dev/null || echo "alert webhook failed" >&2
