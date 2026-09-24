import {spawnSync} from 'node:child_process';
const queue=[
  "docs/research/.stage-04-expiry-current-owner-red-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-atomic-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-retained-history-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-retention-event-postimage-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-retention-event-adversarial-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-retention-hot-admission-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-retention-terminal-restore-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expired-startup-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-fences-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-fleet-claim-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-current-c-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-active-status-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-expiry-domain-reviewed-repair-probe-20260916.mjs",
  "docs/research/.stage-04-session-local-domain-reviewed-repair-probe-20260916.mjs"
];
for(const runner of queue){console.log('START '+runner);const r=spawnSync(process.execPath,[runner,'r1'],{stdio:'inherit'});if(r.status!==0)throw Error(runner+' runner failed');}
