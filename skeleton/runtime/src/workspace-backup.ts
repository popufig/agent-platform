import * as crypto from "node:crypto";
import * as fsConstants from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import {
  fenceRestoredControlPlane,
  type RigControlPlaneAuthority,
  type WorkspaceBackupCommitBinding,
  type WorkspaceBackupRunSnapshot,
  type WorkspaceMaintenanceLease,
} from "./control-plane-authority.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";

const FORMAT = "agent-platform/local-workspace-backup/v2";
const MARKER_NAME = "backup-set.json";
const PENDING_MARKER_NAME = "backup-set.pending.json";
const DATABASE_NAME = "control-plane.sqlite";
const OBJECTS_NAME = "objects";
const MIN_SQLITE_PAGE_BYTES = 512;
const MAX_SQLITE_BACKUP_STEP_PAGES = 0x7fff_ffff;

export interface LocalWorkspaceBackupLimits {
  readonly maxObjects: number;
  readonly maxObjectBytes: number;
  readonly maxTotalObjectBytes: number;
  readonly maxDatabaseBytes: number;
  readonly maxMarkerBytes: number;
}

export interface LocalWorkspaceBackupObject {
  readonly objectKey: string;
  readonly digest: string;
  readonly byteSize: number;
}

export interface LocalWorkspaceBackupMarker {
  readonly format: typeof FORMAT;
  readonly backupId: string;
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly authoritySchemaVersion: number;
  readonly sourceDeploymentEpoch: number;
  readonly databaseDigest: string;
  readonly databaseByteSize: number;
  readonly objectInventoryDigest: string;
  readonly objectCount: number;
  readonly totalObjectBytes: number;
  readonly objects: readonly LocalWorkspaceBackupObject[];
  readonly completedAtMs: number;
}

export type UnsafeWorkspaceBackupCrashPointForTests =
  | "PENDING_DURABLE"
  | "COMMIT_PREPARED"
  | "FINAL_LINKED"
  | "AUTHORITY_FINALIZED";

class UnsafeWorkspaceBackupCrashForTests extends Error {
  constructor(readonly point: UnsafeWorkspaceBackupCrashPointForTests) {
    super(`unsafe test crash after ${point}`);
    this.name = "UnsafeWorkspaceBackupCrashForTests";
  }
}

export class WorkspaceBackupError extends Error {
  constructor(
    readonly code:
      | "INVALID_ARGUMENT"
      | "INSECURE_PATH"
      | "DESTINATION_EXISTS"
      | "BACKUP_INCOMPLETE"
      | "BACKUP_CORRUPT"
      | "LIMIT_EXCEEDED",
    message: string,
  ) {
    super(message);
    this.name = "WorkspaceBackupError";
  }
}

function positive(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new WorkspaceBackupError("INVALID_ARGUMENT", `${name} must be a positive safe integer`);
  }
  return value;
}

function singleStepBackupPageBudget(maxDatabaseBytes: number): number {
  const pages = Math.ceil(maxDatabaseBytes / MIN_SQLITE_PAGE_BYTES);
  if (!Number.isSafeInteger(pages) || pages < 1 || pages > MAX_SQLITE_BACKUP_STEP_PAGES) {
    throw new WorkspaceBackupError(
      "INVALID_ARGUMENT",
      `maxDatabaseBytes cannot be covered by one SQLite backup step of at most ${MAX_SQLITE_BACKUP_STEP_PAGES} pages`,
    );
  }
  return pages;
}

function limits(input: LocalWorkspaceBackupLimits): LocalWorkspaceBackupLimits {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new WorkspaceBackupError("INVALID_ARGUMENT", "backup limits must be an object");
  }
  const expected = [
    "maxDatabaseBytes",
    "maxMarkerBytes",
    "maxObjectBytes",
    "maxObjects",
    "maxTotalObjectBytes",
  ];
  const actual = Object.keys(input).sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new WorkspaceBackupError("INVALID_ARGUMENT", "backup limits must use the exact contract");
  }
  const maxDatabaseBytes = positive(input.maxDatabaseBytes, "maxDatabaseBytes");
  singleStepBackupPageBudget(maxDatabaseBytes);
  return Object.freeze({
    maxObjects: positive(input.maxObjects, "maxObjects"),
    maxObjectBytes: positive(input.maxObjectBytes, "maxObjectBytes"),
    maxTotalObjectBytes: positive(input.maxTotalObjectBytes, "maxTotalObjectBytes"),
    maxDatabaseBytes,
    maxMarkerBytes: positive(input.maxMarkerBytes, "maxMarkerBytes"),
  });
}

function canonicalNonRootAbsolute(path: string, name: string): string {
  if (
    typeof path !== "string" || !nodePath.isAbsolute(path) ||
    path === nodePath.parse(path).root || nodePath.resolve(path) !== path || path.includes("\0")
  ) {
    throw new WorkspaceBackupError("INSECURE_PATH", `${name} must be a canonical, non-root absolute path`);
  }
  return path;
}

function backupId(value: string): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) {
    throw new WorkspaceBackupError("INVALID_ARGUMENT", "backupId must be a bounded opaque identifier");
  }
  return value;
}

function boundedText(value: unknown, name: string, maximum: number): string {
  if (typeof value !== "string" || value.length === 0 || value.length > maximum || value.includes("\0")) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", `${name} must be a bounded non-empty string`);
  }
  return value;
}

function sha256(bytes: Uint8Array): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

function backupFailureCode(error: unknown): string {
  if (error instanceof WorkspaceBackupError) return error.code;
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    const normalized = error.code.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (/^[A-Z][A-Z0-9_]{0,127}$/.test(normalized)) return normalized;
  }
  return "BACKUP_FAILED";
}

function backupFailureDetail(error: unknown): string {
  const value = error instanceof Error ? error.message : String(error);
  return (value || "Workspace backup failed").slice(0, 4_096);
}

async function secureDirectory(path: string): Promise<void> {
  const stat = await fs.lstat(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new WorkspaceBackupError("INSECURE_PATH", `${path}: expected a real directory`);
  }
  if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
    throw new WorkspaceBackupError("INSECURE_PATH", `${path}: directory owner is not the current uid`);
  }
  if ((stat.mode & 0o777) !== 0o700) {
    throw new WorkspaceBackupError("INSECURE_PATH", `${path}: directory mode must be 0700`);
  }
}

async function syncDirectory(path: string): Promise<void> {
  const handle = await fs.open(
    path,
    fsConstants.constants.O_RDONLY | fsConstants.constants.O_DIRECTORY | fsConstants.constants.O_NOFOLLOW,
  );
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

async function assertAbsent(path: string): Promise<void> {
  try {
    await fs.lstat(path);
    throw new WorkspaceBackupError("DESTINATION_EXISTS", `${path}: destination already exists`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

interface SecureFileRead {
  readonly bytes: Buffer;
  readonly device: number;
  readonly inode: number;
}

interface BackupMarkerFiles {
  readonly pending: SecureFileRead | null;
  readonly final: SecureFileRead | null;
}

async function readSecureFileWithIdentity(
  path: string,
  maximumBytes: number,
  expectedMode: number,
): Promise<SecureFileRead> {
  let handle: fs.FileHandle | undefined;
  try {
    handle = await fs.open(path, fsConstants.constants.O_RDONLY | fsConstants.constants.O_NOFOLLOW);
    const before = await handle.stat();
    if (!before.isFile() || before.isSymbolicLink()) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `${path}: expected a regular file`);
    }
    if (typeof process.getuid === "function" && before.uid !== process.getuid()) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `${path}: file owner is not the current uid`);
    }
    if ((before.mode & 0o777) !== expectedMode) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `${path}: file mode is not ${expectedMode.toString(8)}`);
    }
    if (before.size > maximumBytes) {
      throw new WorkspaceBackupError("LIMIT_EXCEEDED", `${path}: file exceeds its explicit byte limit`);
    }
    const bytes = await handle.readFile();
    const after = await handle.stat();
    if (
      bytes.byteLength !== before.size || before.dev !== after.dev || before.ino !== after.ino ||
      before.size !== after.size || before.mode !== after.mode || before.uid !== after.uid ||
      before.gid !== after.gid || before.mtimeMs !== after.mtimeMs
    ) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `${path}: file changed while being read`);
    }
    return Object.freeze({ bytes, device: after.dev, inode: after.ino });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new WorkspaceBackupError("BACKUP_INCOMPLETE", `${path}: committed backup file is missing`);
    }
    if ((error as NodeJS.ErrnoException).code === "ELOOP") {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `${path}: symbolic links are forbidden`);
    }
    throw error;
  } finally {
    await handle?.close();
  }
}

async function readSecureFile(
  path: string,
  maximumBytes: number,
  expectedMode: number,
): Promise<Buffer> {
  return (await readSecureFileWithIdentity(path, maximumBytes, expectedMode)).bytes;
}

async function readOptionalSecureFile(
  path: string,
  maximumBytes: number,
  expectedMode: number,
): Promise<SecureFileRead | null> {
  try {
    return await readSecureFileWithIdentity(path, maximumBytes, expectedMode);
  } catch (error) {
    if (error instanceof WorkspaceBackupError && error.code === "BACKUP_INCOMPLETE") return null;
    throw error;
  }
}

async function readBackupMarkerFiles(root: string, maximumBytes: number): Promise<BackupMarkerFiles> {
  const [pending, final] = await Promise.all([
    readOptionalSecureFile(nodePath.join(root, PENDING_MARKER_NAME), maximumBytes, 0o400),
    readOptionalSecureFile(nodePath.join(root, MARKER_NAME), maximumBytes, 0o400),
  ]);
  return Object.freeze({ pending, final });
}

function exactKeys(value: Record<string, unknown>, wanted: readonly string[], where: string): void {
  const actual = Object.keys(value).sort();
  const expected = [...wanted].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", `${where} does not use the exact backup contract`);
  }
}

function parseMarker(bytes: Buffer, maxObjects: number): LocalWorkspaceBackupMarker {
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup-set.json is not valid UTF-8 JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup-set.json root is invalid");
  }
  const root = parsed as Record<string, unknown>;
  exactKeys(root, [
    "format",
    "backupId",
    "servicePrincipalId",
    "traceId",
    "authoritySchemaVersion",
    "sourceDeploymentEpoch",
    "databaseDigest",
    "databaseByteSize",
    "objectInventoryDigest",
    "objectCount",
    "totalObjectBytes",
    "objects",
    "completedAtMs",
  ], "backup-set.json");
  if (
    root.format !== FORMAT || typeof root.backupId !== "string" ||
    typeof root.servicePrincipalId !== "string" || typeof root.traceId !== "string" ||
    typeof root.databaseDigest !== "string" || !/^[a-f0-9]{64}$/.test(root.databaseDigest) ||
    typeof root.objectInventoryDigest !== "string" || !/^[a-f0-9]{64}$/.test(root.objectInventoryDigest) ||
    !Number.isSafeInteger(root.authoritySchemaVersion) || (root.authoritySchemaVersion as number) < 1 ||
    !Number.isSafeInteger(root.sourceDeploymentEpoch) || (root.sourceDeploymentEpoch as number) < 1 ||
    !Number.isSafeInteger(root.databaseByteSize) || (root.databaseByteSize as number) < 1 ||
    !Number.isSafeInteger(root.objectCount) || (root.objectCount as number) < 0 ||
    !Number.isSafeInteger(root.totalObjectBytes) || (root.totalObjectBytes as number) < 0 ||
    !Number.isSafeInteger(root.completedAtMs) || (root.completedAtMs as number) < 0 ||
    !Array.isArray(root.objects) || root.objects.length > maxObjects
  ) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup-set.json metadata is invalid");
  }
  backupId(root.backupId);
  boundedText(root.servicePrincipalId, "servicePrincipalId", 256);
  boundedText(root.traceId, "traceId", 4_096);
  const objects: LocalWorkspaceBackupObject[] = [];
  let previousKey: string | null = null;
  let totalObjectBytes = 0;
  for (const [index, raw] of root.objects.entries()) {
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `objects[${index}] is invalid`);
    }
    const object = raw as Record<string, unknown>;
    exactKeys(object, ["objectKey", "digest", "byteSize"], `objects[${index}]`);
    if (
      typeof object.objectKey !== "string" || typeof object.digest !== "string" ||
      !/^[a-f0-9]{64}$/.test(object.digest) ||
      !Number.isSafeInteger(object.byteSize) || (object.byteSize as number) < 0 ||
      previousKey !== null && Buffer.compare(Buffer.from(previousKey), Buffer.from(object.objectKey)) >= 0
    ) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", `objects[${index}] metadata or order is invalid`);
    }
    previousKey = object.objectKey;
    totalObjectBytes += object.byteSize as number;
    if (!Number.isSafeInteger(totalObjectBytes)) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup object byte total overflows a safe integer");
    }
    objects.push(Object.freeze({
      objectKey: object.objectKey,
      digest: object.digest,
      byteSize: object.byteSize as number,
    }));
  }
  if (root.objectCount !== objects.length || root.totalObjectBytes !== totalObjectBytes) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup marker aggregate object metadata is invalid");
  }
  const marker = Object.freeze({
    format: FORMAT,
    backupId: root.backupId,
    servicePrincipalId: root.servicePrincipalId,
    traceId: root.traceId,
    authoritySchemaVersion: root.authoritySchemaVersion as number,
    sourceDeploymentEpoch: root.sourceDeploymentEpoch as number,
    databaseDigest: root.databaseDigest,
    databaseByteSize: root.databaseByteSize as number,
    objectInventoryDigest: root.objectInventoryDigest,
    objectCount: root.objectCount as number,
    totalObjectBytes: root.totalObjectBytes as number,
    objects: Object.freeze(objects),
    completedAtMs: root.completedAtMs as number,
  });
  if (!Buffer.from(JSON.stringify(marker)).equals(bytes)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup-set.json is not canonical JSON");
  }
  return marker;
}

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

function text(row: SqlRow, name: string): string {
  const value = row[name];
  if (typeof value !== "string") throw new WorkspaceBackupError("BACKUP_CORRUPT", `SQLite ${name} is invalid`);
  return value;
}

function integer(row: SqlRow, name: string): number {
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", `SQLite ${name} is invalid`);
  }
  return value;
}

function preflightSourceDatabasePages(
  database: DatabaseSync,
  maxDatabaseBytes: number,
  pageBudget: number,
): void {
  const pageCountRow = database.prepare("PRAGMA page_count").get() as SqlRow | undefined;
  const pageSizeRow = database.prepare("PRAGMA page_size").get() as SqlRow | undefined;
  if (!pageCountRow || !pageSizeRow) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite source page metadata is missing");
  }
  const pageCount = integer(pageCountRow, "page_count");
  const pageSize = integer(pageSizeRow, "page_size");
  const logicalBytes = pageCount * pageSize;
  if (
    pageCount < 1 || pageSize < MIN_SQLITE_PAGE_BYTES ||
    !Number.isSafeInteger(logicalBytes)
  ) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite source page metadata is invalid");
  }
  if (logicalBytes > maxDatabaseBytes || pageCount > pageBudget) {
    throw new WorkspaceBackupError(
      "LIMIT_EXCEEDED",
      "SQLite source database exceeds the configured one-step backup bound",
    );
  }
}

function snapshotObjects(database: DatabaseSync): readonly LocalWorkspaceBackupObject[] {
  const invalid = database
    .prepare(`SELECT workspace.session_id
              FROM workspace_session_state workspace
              JOIN platform_session_execution execution USING(org_id, agent_id, session_id)
              LEFT JOIN workspace_manifest_candidates candidate
                ON candidate.org_id = workspace.org_id
               AND candidate.agent_id = workspace.agent_id
               AND candidate.session_id = workspace.session_id
               AND candidate.manifest_generation = workspace.current_manifest_generation
              WHERE workspace.state = 'PRESENT'
                AND (candidate.state IS NOT 'READY'
                  OR candidate.manifest_id IS NOT execution.workspace_manifest_id)
              LIMIT 1`)
    .get();
  if (invalid) throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite has an invalid current Workspace pointer");
  const rows = database
    .prepare(`SELECT object_key, bundle_digest, bundle_byte_size
              FROM workspace_manifest_candidates WHERE state = 'READY' ORDER BY object_key`)
    .all() as SqlRow[];
  return rows.map((row) => Object.freeze({
    objectKey: text(row, "object_key"),
    digest: text(row, "bundle_digest"),
    byteSize: integer(row, "bundle_byte_size"),
  }));
}

function databaseMetadata(database: DatabaseSync): {
  readonly authoritySchemaVersion: number;
  readonly deploymentEpoch: number;
} {
  const integrity = database.prepare("PRAGMA integrity_check").get() as SqlRow | undefined;
  if (!integrity || text(integrity, "integrity_check") !== "ok") {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite integrity_check failed");
  }
  const migration = database
    .prepare(`SELECT COALESCE(MAX(version), 0) AS version
              FROM platform_schema_migrations WHERE component = 'route-turn-authority'`)
    .get() as SqlRow;
  const epoch = database
    .prepare("SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1")
    .get() as SqlRow | undefined;
  if (!epoch) throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite deployment epoch is missing");
  return { authoritySchemaVersion: integer(migration, "version"), deploymentEpoch: integer(epoch, "deployment_epoch") };
}

interface SnapshotBackupRunIdentity {
  readonly servicePrincipalId: string;
  readonly traceId: string;
}

function snapshotBackupRunIdentity(
  database: DatabaseSync,
  backupIdValue: string,
  metadata: ReturnType<typeof databaseMetadata>,
): SnapshotBackupRunIdentity {
  const id = backupId(backupIdValue);
  const run = database
    .prepare("SELECT * FROM workspace_backup_runs WHERE backup_id = ?")
    .get(id) as SqlRow | undefined;
  const lease = database
    .prepare("SELECT * FROM workspace_maintenance_lease WHERE singleton = 1")
    .get() as SqlRow | undefined;
  if (
    !run || !lease || text(run, "state") !== "RUNNING" ||
    text(run, "backup_id") !== id || text(lease, "backup_id") !== id ||
    integer(run, "deployment_epoch") !== metadata.deploymentEpoch ||
    integer(lease, "deployment_epoch") !== metadata.deploymentEpoch ||
    integer(run, "authority_schema_version") !== metadata.authoritySchemaVersion ||
    run.database_digest !== null || run.database_byte_size !== null ||
    run.object_inventory_digest !== null || run.object_count !== null ||
    run.total_object_bytes !== null || run.marker_digest !== null ||
    run.marker_byte_size !== null || run.committing_at_ms !== null ||
    run.error_code !== null || run.error_detail !== null || run.finished_at_ms !== null ||
    !(run.lease_secret_hash instanceof Uint8Array) || !(lease.lease_secret_hash instanceof Uint8Array) ||
    !Buffer.from(run.lease_secret_hash).equals(Buffer.from(lease.lease_secret_hash))
  ) {
    throw new WorkspaceBackupError(
      "BACKUP_CORRUPT",
      "SQLite snapshot does not contain the exact RUNNING backup audit and maintenance identity",
    );
  }
  return Object.freeze({
    servicePrincipalId: boundedText(text(run, "service_principal_id"), "servicePrincipalId", 256),
    traceId: boundedText(text(run, "trace_id"), "traceId", 4_096),
  });
}

function canonicalMarkerBytes(marker: LocalWorkspaceBackupMarker): Buffer {
  return Buffer.from(JSON.stringify(marker));
}

function markerCommitBinding(
  marker: LocalWorkspaceBackupMarker,
  markerBytes: Buffer,
): WorkspaceBackupCommitBinding {
  return Object.freeze({
    backupId: marker.backupId,
    deploymentEpoch: marker.sourceDeploymentEpoch,
    servicePrincipalId: marker.servicePrincipalId,
    traceId: marker.traceId,
    authoritySchemaVersion: marker.authoritySchemaVersion,
    databaseDigest: marker.databaseDigest,
    databaseByteSize: marker.databaseByteSize,
    objectInventoryDigest: marker.objectInventoryDigest,
    objectCount: marker.objectCount,
    totalObjectBytes: marker.totalObjectBytes,
    markerDigest: sha256(markerBytes),
    markerByteSize: markerBytes.byteLength,
  });
}

function backupRunMatchesBinding(
  run: WorkspaceBackupRunSnapshot,
  binding: WorkspaceBackupCommitBinding,
): boolean {
  return run.backupId === binding.backupId && run.deploymentEpoch === binding.deploymentEpoch &&
    run.servicePrincipalId === binding.servicePrincipalId && run.traceId === binding.traceId &&
    run.authoritySchemaVersion === binding.authoritySchemaVersion &&
    run.databaseDigest === binding.databaseDigest && run.databaseByteSize === binding.databaseByteSize &&
    run.objectInventoryDigest === binding.objectInventoryDigest && run.objectCount === binding.objectCount &&
    run.totalObjectBytes === binding.totalObjectBytes && run.markerDigest === binding.markerDigest &&
    run.markerByteSize === binding.markerByteSize;
}

async function writePendingMarker(root: string, bytes: Buffer): Promise<void> {
  const pending = nodePath.join(root, PENDING_MARKER_NAME);
  let handle: fs.FileHandle | undefined;
  try {
    handle = await fs.open(
      pending,
      fsConstants.constants.O_CREAT | fsConstants.constants.O_EXCL | fsConstants.constants.O_WRONLY |
        fsConstants.constants.O_NOFOLLOW,
      0o600,
    );
    await handle.writeFile(bytes);
    await handle.sync();
    await handle.chmod(0o400);
    await handle.sync();
    await handle.close();
    handle = undefined;
    await syncDirectory(root);
  } finally {
    await handle?.close();
  }
}

function exactHardlinkedMarkers(
  pending: SecureFileRead,
  final: SecureFileRead,
  expectedBytes: Buffer,
): boolean {
  return pending.device === final.device && pending.inode === final.inode &&
    pending.bytes.equals(expectedBytes) && final.bytes.equals(expectedBytes);
}

function assertExactMarkerFiles(files: BackupMarkerFiles, expectedBytes: Buffer): void {
  if (files.pending && !files.pending.bytes.equals(expectedBytes)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "pending backup marker changed during reconciliation");
  }
  if (files.final && !files.final.bytes.equals(expectedBytes)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "final backup marker changed during reconciliation");
  }
  if (files.pending && files.final && !exactHardlinkedMarkers(files.pending, files.final, expectedBytes)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "pending and final backup markers are not one exact hardlink");
  }
}

async function linkPendingMarker(root: string, expectedBytes: Buffer, maximumBytes: number): Promise<void> {
  const pendingPath = nodePath.join(root, PENDING_MARKER_NAME);
  const finalPath = nodePath.join(root, MARKER_NAME);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await fs.link(pendingPath, finalPath);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EEXIST" && code !== "ENOENT") throw error;
    }
    await syncDirectory(root);
    const files = await readBackupMarkerFiles(root, maximumBytes);
    assertExactMarkerFiles(files, expectedBytes);
    if (files.final) return;
    if (!files.pending) {
      throw new WorkspaceBackupError(
        "BACKUP_INCOMPLETE",
        "pending marker disappeared without an exact committed final marker",
      );
    }
  }
  throw new WorkspaceBackupError("BACKUP_INCOMPLETE", "pending marker could not be linked to its final name");
}

async function cleanupPendingMarker(root: string, expectedBytes: Buffer, maximumBytes: number): Promise<void> {
  const pendingPath = nodePath.join(root, PENDING_MARKER_NAME);
  const finalPath = nodePath.join(root, MARKER_NAME);
  const pending = await readOptionalSecureFile(pendingPath, maximumBytes, 0o400);
  if (!pending) return;
  const final = await readSecureFileWithIdentity(finalPath, maximumBytes, 0o400);
  if (!exactHardlinkedMarkers(pending, final, expectedBytes)) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "refusing to clean a marker that is not the committed hardlink");
  }
  try {
    await fs.unlink(pendingPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await syncDirectory(root);
}

export async function createLocalWorkspaceBackup(input: {
  readonly authority: RigControlPlaneAuthority;
  readonly maintenanceLease: WorkspaceMaintenanceLease;
  readonly backupId: string;
  readonly databasePath: string;
  readonly sourceStore: LocalWorkspaceBundleStore;
  readonly destinationRoot: string;
  readonly limits: LocalWorkspaceBackupLimits;
  readonly maintenanceLeaseTtlMs: number;
  /** Deterministic crash-window seam. Production callers must never set this. */
  readonly unsafeTestCrashAfter?: UnsafeWorkspaceBackupCrashPointForTests;
  /** Observability seam for proving writes overlap the one-step SQLite copy. */
  readonly unsafeTestObserveDatabaseBackup?: (phase: "START" | "FINISH") => void;
}): Promise<LocalWorkspaceBackupMarker> {
  const leaseTtlMs = positive(input.maintenanceLeaseTtlMs, "maintenanceLeaseTtlMs");
  let maintenanceLease = input.maintenanceLease;
  let renewalFailure: unknown;
  let renewal: ReturnType<typeof setInterval> | undefined;
  const stopRenewal = (): void => {
    if (renewal === undefined) return;
    clearInterval(renewal);
    renewal = undefined;
  };
  const startRenewal = (): void => {
    if (renewal !== undefined || renewalFailure !== undefined) return;
    renewal = setInterval(() => {
      if (renewalFailure !== undefined) return;
      try {
        maintenanceLease = input.authority.renewWorkspaceMaintenanceLease(maintenanceLease, leaseTtlMs);
      } catch (error) {
        renewalFailure = error;
      }
    }, Math.max(1, Math.floor(leaseTtlMs / 3)));
    renewal.unref();
  };
  startRenewal();
  const assertRenewedLease = (): void => {
    if (renewalFailure !== undefined) throw renewalFailure;
    input.authority.assertWorkspaceMaintenanceLease(maintenanceLease);
  };
  let commitPrepared = false;
  const unsafeCrashAfter = (point: UnsafeWorkspaceBackupCrashPointForTests): void => {
    if (input.unsafeTestCrashAfter === point) throw new UnsafeWorkspaceBackupCrashForTests(point);
  };
  try {
  const bounded = limits(input.limits);
  const backupPageBudget = singleStepBackupPageBudget(bounded.maxDatabaseBytes);
  const id = backupId(input.backupId);
  if (id !== maintenanceLease.backupId) {
    throw new WorkspaceBackupError("INVALID_ARGUMENT", "backupId does not match the maintenance lease");
  }
  const databasePath = canonicalNonRootAbsolute(input.databasePath, "databasePath");
  const destinationRoot = canonicalNonRootAbsolute(input.destinationRoot, "destinationRoot");
  const parent = nodePath.dirname(destinationRoot);
  await secureDirectory(parent);
  await assertAbsent(destinationRoot);
  await fs.mkdir(destinationRoot, { mode: 0o700 });
  await syncDirectory(parent);
  await secureDirectory(destinationRoot);

  assertRenewedLease();
  const authorityInventory = input.authority.getWorkspaceBackupInventory(maintenanceLease);
  if (authorityInventory.candidates.length > bounded.maxObjects) {
    throw new WorkspaceBackupError("LIMIT_EXCEEDED", "READY Workspace object count exceeds maxObjects");
  }
  const snapshotPath = nodePath.join(destinationRoot, DATABASE_NAME);
  maintenanceLease = input.authority.renewWorkspaceMaintenanceLease(maintenanceLease, leaseTtlMs);
  stopRenewal();
  const sourceDatabase = new DatabaseSync(databasePath, { readOnly: true });
  try {
    sourceDatabase.exec("BEGIN");
    preflightSourceDatabasePages(sourceDatabase, bounded.maxDatabaseBytes, backupPageBudget);
    input.unsafeTestObserveDatabaseBackup?.("START");
    const backedUpPages = await backup(sourceDatabase, snapshotPath, { rate: backupPageBudget });
    input.unsafeTestObserveDatabaseBackup?.("FINISH");
    if (!Number.isSafeInteger(backedUpPages) || backedUpPages < 1 || backedUpPages > backupPageBudget) {
      throw new WorkspaceBackupError(
        "LIMIT_EXCEEDED",
        "SQLite backup exceeded its configured single-step page budget",
      );
    }
  } finally {
    try {
      if (sourceDatabase.isTransaction) sourceDatabase.exec("ROLLBACK");
    } finally {
      sourceDatabase.close();
      startRenewal();
    }
  }
  assertRenewedLease();
  await fs.chmod(snapshotPath, 0o400);
  const snapshotHandle = await fs.open(snapshotPath, fsConstants.constants.O_RDONLY | fsConstants.constants.O_NOFOLLOW);
  try {
    await snapshotHandle.sync();
  } finally {
    await snapshotHandle.close();
  }
  await syncDirectory(destinationRoot);
  const databaseBytes = await readSecureFile(snapshotPath, bounded.maxDatabaseBytes, 0o400);
  const snapshotDatabase = new DatabaseSync(snapshotPath, { readOnly: true });
  let metadata: ReturnType<typeof databaseMetadata>;
  let snapshotRun: SnapshotBackupRunIdentity;
  let objects: readonly LocalWorkspaceBackupObject[];
  try {
    metadata = databaseMetadata(snapshotDatabase);
    snapshotRun = snapshotBackupRunIdentity(snapshotDatabase, id, metadata);
    objects = snapshotObjects(snapshotDatabase);
  } finally {
    snapshotDatabase.close();
  }
  const authorityObjects = authorityInventory.candidates.map((candidate) => ({
    objectKey: candidate.objectKey,
    digest: candidate.bundleDigest,
    byteSize: candidate.bundleByteSize,
  }));
  if (
    metadata.authoritySchemaVersion !== authorityInventory.authoritySchemaVersion ||
    metadata.deploymentEpoch !== authorityInventory.deploymentEpoch ||
    JSON.stringify(objects) !== JSON.stringify(authorityObjects)
  ) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "SQLite snapshot and maintenance inventory disagree");
  }
  let totalObjectBytes = 0;
  const backupStore = await LocalWorkspaceBundleStore.open(
    nodePath.join(destinationRoot, OBJECTS_NAME),
    bounded.maxObjectBytes,
  );
  for (const object of objects) {
    totalObjectBytes += object.byteSize;
    if (totalObjectBytes > bounded.maxTotalObjectBytes) {
      throw new WorkspaceBackupError("LIMIT_EXCEEDED", "backup object inventory exceeds maxTotalObjectBytes");
    }
    const source = await input.sourceStore.getVerified(object.objectKey, object.digest, object.byteSize);
    await backupStore.putImmutable(object.objectKey, object.digest, source.bytes);
  }
  assertRenewedLease();
  const marker: LocalWorkspaceBackupMarker = Object.freeze({
    format: FORMAT,
    backupId: id,
    servicePrincipalId: snapshotRun.servicePrincipalId,
    traceId: snapshotRun.traceId,
    authoritySchemaVersion: metadata.authoritySchemaVersion,
    sourceDeploymentEpoch: metadata.deploymentEpoch,
    databaseDigest: sha256(databaseBytes),
    databaseByteSize: databaseBytes.byteLength,
    objectInventoryDigest: sha256(Buffer.from(JSON.stringify(objects))),
    objectCount: objects.length,
    totalObjectBytes,
    objects: Object.freeze([...objects]),
    completedAtMs: Date.now(),
  });
  const markerBytes = canonicalMarkerBytes(marker);
  if (markerBytes.byteLength > bounded.maxMarkerBytes) {
    throw new WorkspaceBackupError("LIMIT_EXCEEDED", "backup commit marker exceeds maxMarkerBytes");
  }
  const binding = markerCommitBinding(marker, markerBytes);
  await writePendingMarker(destinationRoot, markerBytes);
  unsafeCrashAfter("PENDING_DURABLE");
  input.authority.prepareWorkspaceBackupCommit(maintenanceLease, binding);
  commitPrepared = true;
  stopRenewal();
  unsafeCrashAfter("COMMIT_PREPARED");
  await linkPendingMarker(destinationRoot, markerBytes, bounded.maxMarkerBytes);
  unsafeCrashAfter("FINAL_LINKED");
  input.authority.finalizeWorkspaceBackupCommit(binding);
  unsafeCrashAfter("AUTHORITY_FINALIZED");
  await cleanupPendingMarker(destinationRoot, markerBytes, bounded.maxMarkerBytes);
  return marker;
  } catch (error) {
    if (!commitPrepared && !(error instanceof UnsafeWorkspaceBackupCrashForTests)) {
      try {
        input.authority.failWorkspaceBackup(
          maintenanceLease,
          backupFailureCode(error),
          backupFailureDetail(error),
        );
      } catch {
        // Lease expiry or authority loss already leaves a retained RUNNING/EXPIRED run;
        // never replace the physical failure with a weaker cleanup error.
      }
    }
    throw error;
  } finally {
    stopRenewal();
  }
}

function runningBackupRunMatchesMarker(
  run: WorkspaceBackupRunSnapshot,
  marker: LocalWorkspaceBackupMarker,
): boolean {
  return run.state === "RUNNING" && run.backupId === marker.backupId &&
    run.deploymentEpoch === marker.sourceDeploymentEpoch &&
    run.servicePrincipalId === marker.servicePrincipalId && run.traceId === marker.traceId &&
    run.authoritySchemaVersion === marker.authoritySchemaVersion &&
    run.databaseDigest === null && run.databaseByteSize === null &&
    run.objectInventoryDigest === null && run.objectCount === null && run.totalObjectBytes === null &&
    run.markerDigest === null && run.markerByteSize === null && run.committingAtMs === null;
}

/**
 * Recover the physical half of an already prepared backup commit. A RUNNING
 * backup is deliberately not promotable here because its maintenance capability
 * is not persisted outside trusted process memory.
 */
export async function reconcileLocalWorkspaceBackupCommit(input: {
  readonly authority: RigControlPlaneAuthority;
  readonly backupRoot: string;
  readonly limits: LocalWorkspaceBackupLimits;
  /** Deterministic stale-authority race seam. Production callers must never set this. */
  readonly unsafeTestAfterAuthorityRead?: (
    run: WorkspaceBackupRunSnapshot | null,
  ) => void | Promise<void>;
  /** Deterministic pending-link race seam. Production callers must never set this. */
  readonly unsafeTestBeforePendingLink?: () => void | Promise<void>;
}): Promise<LocalWorkspaceBackupMarker> {
  const bounded = limits(input.limits);
  const backupRoot = canonicalNonRootAbsolute(input.backupRoot, "backupRoot");
  await secureDirectory(backupRoot);
  let initialFiles = await readBackupMarkerFiles(backupRoot, bounded.maxMarkerBytes);
  if (!initialFiles.pending && !initialFiles.final) {
    initialFiles = await readBackupMarkerFiles(backupRoot, bounded.maxMarkerBytes);
  }
  if (!initialFiles.pending && !initialFiles.final) {
    throw new WorkspaceBackupError("BACKUP_INCOMPLETE", "backup has neither a pending nor final marker");
  }
  const markerBytes = (initialFiles.final ?? initialFiles.pending)!.bytes;
  const marker = parseMarker(markerBytes, bounded.maxObjects);
  const binding = markerCommitBinding(marker, markerBytes);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const run = input.authority.getWorkspaceBackupRun(marker.backupId);
    await input.unsafeTestAfterAuthorityRead?.(run);
    const files = await readBackupMarkerFiles(backupRoot, bounded.maxMarkerBytes);
    if (!files.pending && !files.final) {
      if (attempt < 2) continue;
      throw new WorkspaceBackupError("BACKUP_INCOMPLETE", "backup markers disappeared during reconciliation");
    }
    assertExactMarkerFiles(files, markerBytes);
    if (!run) {
      if (attempt < 2) continue;
      throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup marker has no retained authority audit row");
    }
    if (run.state === "RUNNING") {
      if (!runningBackupRunMatchesMarker(run, marker) || files.final) {
        if (attempt < 2) continue;
        throw new WorkspaceBackupError("BACKUP_CORRUPT", "RUNNING backup marker does not match its authority row");
      }
      if (attempt < 2) continue;
      throw new WorkspaceBackupError(
        "BACKUP_INCOMPLETE",
        "backup crashed before authority prepared its commit and cannot be promoted without the live lease",
      );
    }
    if (run.state !== "COMMITTING" && run.state !== "SUCCEEDED") {
      throw new WorkspaceBackupError("BACKUP_INCOMPLETE", `backup authority run is terminal as ${run.state}`);
    }
    if (!backupRunMatchesBinding(run, binding)) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup marker does not match its authority commit binding");
    }
    if (run.state === "COMMITTING" && !files.final) {
      await input.unsafeTestBeforePendingLink?.();
      await linkPendingMarker(backupRoot, markerBytes, bounded.maxMarkerBytes);
    }
    const linkedFiles = await readBackupMarkerFiles(backupRoot, bounded.maxMarkerBytes);
    assertExactMarkerFiles(linkedFiles, markerBytes);
    if (!linkedFiles.final) {
      if (attempt < 2) continue;
      throw new WorkspaceBackupError("BACKUP_CORRUPT", "authority-bound final backup marker is missing");
    }
    input.authority.finalizeWorkspaceBackupCommit(binding);
    await cleanupPendingMarker(backupRoot, markerBytes, bounded.maxMarkerBytes);
    return marker;
  }
  throw new WorkspaceBackupError("BACKUP_INCOMPLETE", "backup reconciliation did not converge");
}

export async function verifyLocalWorkspaceBackup(
  backupRootValue: string,
  inputLimits: LocalWorkspaceBackupLimits,
): Promise<LocalWorkspaceBackupMarker> {
  const bounded = limits(inputLimits);
  const backupRoot = canonicalNonRootAbsolute(backupRootValue, "backupRoot");
  await secureDirectory(backupRoot);
  const pending = await readOptionalSecureFile(
    nodePath.join(backupRoot, PENDING_MARKER_NAME),
    bounded.maxMarkerBytes,
    0o400,
  );
  if (pending) {
    throw new WorkspaceBackupError("BACKUP_INCOMPLETE", "backup commit reconciliation has not removed its pending marker");
  }
  const markerBytes = await readSecureFile(nodePath.join(backupRoot, MARKER_NAME), bounded.maxMarkerBytes, 0o400);
  const marker = parseMarker(markerBytes, bounded.maxObjects);
  if (marker.databaseByteSize > bounded.maxDatabaseBytes) {
    throw new WorkspaceBackupError("LIMIT_EXCEEDED", "backup database exceeds maxDatabaseBytes");
  }
  const databasePath = nodePath.join(backupRoot, DATABASE_NAME);
  const databaseBytes = await readSecureFile(databasePath, bounded.maxDatabaseBytes, 0o400);
  if (databaseBytes.byteLength !== marker.databaseByteSize || sha256(databaseBytes) !== marker.databaseDigest) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup database digest or length does not match marker");
  }
  const database = new DatabaseSync(databasePath, { readOnly: true });
  let metadata: ReturnType<typeof databaseMetadata>;
  let snapshotRun: SnapshotBackupRunIdentity;
  let objects: readonly LocalWorkspaceBackupObject[];
  try {
    metadata = databaseMetadata(database);
    snapshotRun = snapshotBackupRunIdentity(database, marker.backupId, metadata);
    objects = snapshotObjects(database);
  } finally {
    database.close();
  }
  if (
    metadata.authoritySchemaVersion !== marker.authoritySchemaVersion ||
    metadata.deploymentEpoch !== marker.sourceDeploymentEpoch ||
    snapshotRun.servicePrincipalId !== marker.servicePrincipalId ||
    snapshotRun.traceId !== marker.traceId ||
    JSON.stringify(objects) !== JSON.stringify(marker.objects) ||
    sha256(Buffer.from(JSON.stringify(objects))) !== marker.objectInventoryDigest
  ) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup marker does not match SQLite inventory");
  }
  const objectStore = await LocalWorkspaceBundleStore.open(
    nodePath.join(backupRoot, OBJECTS_NAME),
    bounded.maxObjectBytes,
  );
  let totalObjectBytes = 0;
  for (const object of objects) {
    totalObjectBytes += object.byteSize;
    if (totalObjectBytes > bounded.maxTotalObjectBytes) {
      throw new WorkspaceBackupError("LIMIT_EXCEEDED", "backup objects exceed maxTotalObjectBytes");
    }
    await objectStore.getVerified(object.objectKey, object.digest, object.byteSize);
  }
  if (marker.objectCount !== objects.length || marker.totalObjectBytes !== totalObjectBytes) {
    throw new WorkspaceBackupError("BACKUP_CORRUPT", "backup marker aggregate does not match verified objects");
  }
  return marker;
}

export async function restoreLocalWorkspaceBackup(input: {
  readonly backupRoot: string;
  readonly targetRoot: string;
  readonly limits: LocalWorkspaceBackupLimits;
}): Promise<{
  readonly databasePath: string;
  readonly storeRoot: string;
  readonly previousDeploymentEpoch: number;
  readonly deploymentEpoch: number;
}> {
  const bounded = limits(input.limits);
  const backupRoot = canonicalNonRootAbsolute(input.backupRoot, "backupRoot");
  const targetRoot = canonicalNonRootAbsolute(input.targetRoot, "targetRoot");
  const marker = await verifyLocalWorkspaceBackup(backupRoot, bounded);
  const parent = nodePath.dirname(targetRoot);
  await secureDirectory(parent);
  await assertAbsent(targetRoot);
  const stagingRoot = nodePath.join(parent, `.${nodePath.basename(targetRoot)}.restore-${crypto.randomUUID()}`);
  await fs.mkdir(stagingRoot, { mode: 0o700 });
  await syncDirectory(parent);
  let installed = false;
  try {
    const databasePath = nodePath.join(stagingRoot, DATABASE_NAME);
    await fs.copyFile(
      nodePath.join(backupRoot, DATABASE_NAME),
      databasePath,
      fsConstants.constants.COPYFILE_EXCL,
    );
    await fs.chmod(databasePath, 0o600);
    const databaseHandle = await fs.open(databasePath, fsConstants.constants.O_RDWR | fsConstants.constants.O_NOFOLLOW);
    try {
      await databaseHandle.sync();
    } finally {
      await databaseHandle.close();
    }
    await syncDirectory(stagingRoot);

    const sourceStore = await LocalWorkspaceBundleStore.open(
      nodePath.join(backupRoot, OBJECTS_NAME),
      bounded.maxObjectBytes,
    );
    const storeRoot = nodePath.join(stagingRoot, OBJECTS_NAME);
    const destinationStore = await LocalWorkspaceBundleStore.open(storeRoot, bounded.maxObjectBytes);
    for (const object of marker.objects) {
      const stored = await sourceStore.getVerified(object.objectKey, object.digest, object.byteSize);
      await destinationStore.putImmutable(object.objectKey, object.digest, stored.bytes);
    }

    const fenced = fenceRestoredControlPlane(databasePath);
    if (fenced.previousDeploymentEpoch !== marker.sourceDeploymentEpoch) {
      throw new WorkspaceBackupError("BACKUP_CORRUPT", "restored database epoch changed before fencing");
    }
    const restoredDatabase = new DatabaseSync(databasePath, { readOnly: true });
    try {
      const metadata = databaseMetadata(restoredDatabase);
      if (metadata.deploymentEpoch !== fenced.deploymentEpoch) {
        throw new WorkspaceBackupError("BACKUP_CORRUPT", "restored database was not fenced");
      }
      for (const object of snapshotObjects(restoredDatabase)) {
        await destinationStore.getVerified(object.objectKey, object.digest, object.byteSize);
      }
    } finally {
      restoredDatabase.close();
    }
    await assertAbsent(targetRoot);
    await fs.rename(stagingRoot, targetRoot);
    installed = true;
    await syncDirectory(parent);
    return {
      databasePath: nodePath.join(targetRoot, DATABASE_NAME),
      storeRoot: nodePath.join(targetRoot, OBJECTS_NAME),
      ...fenced,
    };
  } finally {
    if (!installed) {
      await fs.rm(stagingRoot, { recursive: true, force: true });
      await syncDirectory(parent);
    }
  }
}
