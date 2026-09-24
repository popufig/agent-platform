// Append-only real-parent draft regression; never formal implementation credit.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const runtime = '/tmp/agent-platform-stage4-session-local-repaired-20260916/skeleton/runtime';
const revision = process.argv[2];
assert.match(revision ?? "", /^r[1-9][0-9]*$/u);
const destination = `docs/research/stage-04-expiry-concurrency-20260916-${revision}.json`;
const library = '/tmp/agent-platform-stage4-clock-probe-20260915.6MSXoI/private-realtime.dylib';
const node = '/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node';
const loader = '/Users/simon/Documents/code/agent-platform/skeleton/runtime/node_modules/tsx/dist/loader.mjs';
assert.equal(existsSync(destination), false);
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const pins = () => execFileSync('rg', ['--files', '--hidden', '-g', '!node_modules', '-g', '!dist'], { cwd: runtime, encoding: 'utf8' })
  .trim().split('\n').sort().map(path => ({ path, sha256: digest(runtime + '/' + path) }));
const clock = JSON.parse(readFileSync('docs/research/stage-04-private-realtime-feasibility-20260915.json', 'utf8'));
assert.equal(clock.child.exitCode, 0);
assert.equal(digest(library), clock.librarySha256);
assert.equal(digest(clock.source), clock.sourceSha256);
const childSource = 'docs/research/.stage-04-expiry-concurrency-child-20260916-r4.mjs';
const program = readFileSync(childSource, 'utf8');

const worker=fileURLToPath(new URL('./.stage-04-expiry-concurrency-worker-20260916.mjs',import.meta.url));
const inputToolingPins=[{path:'docs/research/.stage-04-expiry-concurrency-worker-20260916.mjs',sha256:digest('docs/research/.stage-04-expiry-concurrency-worker-20260916.mjs')}];
const inputPins = pins(), startedAt = new Date().toISOString();
const env = { ...process.env, DYLD_INSERT_LIBRARIES: library, STAGE4_PRIVATE_CANDIDATE_ROOT: runtime, STAGE4_PRIVATE_LOADER:loader, STAGE4_PRIVATE_WORKER:worker };
delete env.STAGE4_PRIVATE_REALTIME_MS;
const result = spawnSync(node, ['--no-warnings', '--import', loader, '--input-type=module', '-e', program], { encoding: 'utf8', env, timeout: 60000, maxBuffer: 8 * 1024 * 1024 });
const outputPins = pins();
const artifact = {
  status: 'ISOLATED REAL-PARENT RETENTION EVENT REGRESSION; NOT FORMAL RED/GREEN OR COMPLETE EXPIRY CREDIT',
  runtime, startedAt, finishedAt: new Date().toISOString(), inputPins, outputPins,
  inputsUnchanged: JSON.stringify(inputPins) === JSON.stringify(outputPins),
  inputToolingPins, outputToolingPins: inputToolingPins.map(pin=>({path:pin.path,sha256:digest(pin.path)})),
  testChildSource: childSource, testChildSourceSha256: digest(childSource),
  testSource: 'docs/research/.stage-04-expiry-concurrency-probe-20260916-r4.mjs',
  testSourceSha256: digest('docs/research/.stage-04-expiry-concurrency-probe-20260916-r4.mjs'),
  clockSource: clock.source, clockSourceSha256: clock.sourceSha256, library, librarySha256: clock.librarySha256,
  exitCode: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr,
  qualification: 'Original authority SQL and complete real parent graph; only explicit private child realtime is controlled. No production clock adapter, host clock mutation, weakened pragma, fake retention rows, expiry owner or external-effect claim. Event snapshots assert absence only after their actual prerequisite transition/commit and FK controls. Formal reviewed RED remains later.',
};
const bytes = JSON.stringify(artifact, null, 2) + '\n';
const patch = spawnSync('apply_patch', [], { input: '*** Begin Patch\n*** Add File: ' + destination + '\n' + bytes.trimEnd().split('\n').map(line => '+' + line).join('\n') + '\n*** End Patch\n', encoding: 'utf8' });
assert.equal(patch.status, 0, patch.stderr);
console.log(JSON.stringify({ destination, exitCode: result.status, inputsUnchanged: artifact.inputsUnchanged }));
console.log(result.stdout.split('\n').filter(line => /^# (tests|pass|fail|duration)|^not ok|^  error:/.test(line)).join('\n'));
if (result.stderr) console.log(result.stderr);
