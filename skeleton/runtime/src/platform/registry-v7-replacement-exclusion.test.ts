import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";
import { buildSync, type Loader } from "esbuild";
import * as ts from "typescript/unstable/ast";
import { API as TypeScriptApi } from "typescript/unstable/sync";
import { REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT } from "./registry-configuration-c-v12-schema.ts";
import { REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT } from "./registry-identity-ingress-v12-schema.ts";
import { REGISTRY_V7_CORE_SCHEMA_FRAGMENT } from "./registry-v7-core-schema.ts";

type FragmentSql = Parameters<typeof REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT.install>[0];
type Fragment = Readonly<{ install(sql: FragmentSql): unknown }>;
type SqlValue = null | number | bigint | string | Uint8Array;
type SqlBindings = readonly SqlValue[];

interface TestStatement {
  run(...bindings: SqlValue[]): unknown;
  get(...bindings: SqlValue[]): unknown;
  all(...bindings: SqlValue[]): readonly unknown[];
}

interface TestDatabase {
  exec(sql: string): void;
  prepare(sql: string): TestStatement;
  isInTransaction(): boolean;
  close(): void;
}

const SOURCE_ROOT = fileURLToPath(new URL("../", import.meta.url));
const RUNTIME_ROOT = path.dirname(SOURCE_ROOT);
const THIS_FILE = fileURLToPath(import.meta.url);
const LEGACY_CORE = fileURLToPath(new URL("./registry-v7-core-schema.ts", import.meta.url));
const LEGACY_REGISTRY = fileURLToPath(new URL("./registry.ts", import.meta.url));
const IDENTITY_INGRESS_CRYPTO = fileURLToPath(
  new URL("./identity-ingress-crypto-v2.ts", import.meta.url),
);
const IDENTITY_INGRESS_SCHEMA = fileURLToPath(
  new URL("./registry-identity-ingress-v12-schema.ts", import.meta.url),
);
const CONFIGURATION_C = fileURLToPath(
  new URL("./registry-configuration-c-v12-schema.ts", import.meta.url),
);
const PACKAGE_JSON = path.resolve(path.dirname(SOURCE_ROOT), "package.json");
const TSCONFIG_JSON = path.resolve(path.dirname(SOURCE_ROOT), "tsconfig.json");
const WEB_PACKAGE_ROOT = path.join(SOURCE_ROOT, "registry-web-app");
const WEB_SOURCE_ROOT = path.join(WEB_PACKAGE_ROOT, "src");
const WEB_VITE_CONFIG = path.join(WEB_PACKAGE_ROOT, "vite.config.ts");
const WEB_INDEX_HTML = path.join(WEB_PACKAGE_ROOT, "index.html");
const APPROVED_INSTALLED_NODE_MODULE_ROOTS = Object.freeze([
  path.join(RUNTIME_ROOT, "node_modules"),
  path.join(WEB_PACKAGE_ROOT, "node_modules"),
]);

function pathIsInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== "..");
}

function isInsideApprovedInstalledNodeModules(
  candidate: string,
  additionalApprovedRoots: readonly string[] = [],
): boolean {
  const absolute = path.resolve(candidate);
  return [...APPROVED_INSTALLED_NODE_MODULE_ROOTS, ...additionalApprovedRoots]
    .some((root) => pathIsInside(path.resolve(root), absolute));
}

function sourceFiles(root: string, additionalApprovedNodeModulesRoots: readonly string[] = []): readonly string[] {
  return fs.readdirSync(root, { encoding: "utf8", recursive: true })
    .filter((relativePath) => {
      const filePath = path.join(root, relativePath);
      if (isInsideApprovedInstalledNodeModules(filePath, additionalApprovedNodeModulesRoots)) return false;
      if (relativePath.split(path.sep).includes("node_modules")) {
        throw new Error(`unexpected source node_modules path: ${filePath}`);
      }
      return true;
    })
    .filter((relativePath) => /\.[cm]?[jt]sx?$/u.test(relativePath))
    .map((relativePath) => path.join(root, relativePath))
    .sort();
}

function loaderFor(filePath: string): Loader {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".tsx") return "tsx";
  if (extension === ".jsx") return "jsx";
  if (extension === ".ts" || extension === ".mts" || extension === ".cts") return "ts";
  return "js";
}

function literalImportSpecifiersFromSource(source: string, filePath: string): readonly string[] {
  const result = buildSync({
    stdin: {
      contents: source,
      loader: loaderFor(filePath),
      resolveDir: path.dirname(filePath),
      sourcefile: filePath,
    },
    bundle: true,
    external: ["*"],
    format: "esm",
    logLevel: "silent",
    metafile: true,
    platform: "node",
    write: false,
  });
  const input = Object.values(result.metafile.inputs)[0];
  if (input === undefined) throw new Error(`esbuild did not report its input for ${filePath}`);
  return input.imports.map((dependency) => dependency.path);
}

function literalImportSpecifiers(filePath: string): readonly string[] {
  return literalImportSpecifiersFromSource(
    fs.readFileSync(filePath, "utf8"),
    filePath,
  );
}

function bundledInputFiles(entryPoint: string): readonly string[] {
  const result = buildSync({
    absWorkingDir: path.dirname(SOURCE_ROOT),
    bundle: true,
    entryPoints: [entryPoint],
    format: "esm",
    logLevel: "silent",
    metafile: true,
    packages: "external",
    platform: "node",
    write: false,
  });
  return Object.keys(result.metafile.inputs)
    .map((input) => path.resolve(path.dirname(SOURCE_ROOT), input));
}

function resolvesTo(importer: string, specifier: string, target: string): boolean {
  let resolved: string;
  try {
    const url = new URL(specifier, pathToFileURL(importer));
    if (url.protocol !== "file:") return false;
    url.search = "";
    url.hash = "";
    resolved = fileURLToPath(url);
  } catch {
    return false;
  }
  const candidates = new Set([
    resolved,
    `${resolved}.ts`,
    `${resolved}.tsx`,
    `${resolved}.mts`,
    `${resolved}.cts`,
  ]);
  const extensionReplacements = new Map([
    [".js", [".ts", ".tsx"]],
    [".jsx", [".tsx", ".ts"]],
    [".mjs", [".mts"]],
    [".cjs", [".cts"]],
  ] as const);
  const extension = path.extname(resolved);
  const replacements = extensionReplacements.get(extension as ".js" | ".jsx" | ".mjs" | ".cjs");
  if (replacements !== undefined) {
    const base = resolved.slice(0, -extension.length);
    for (const replacement of replacements) candidates.add(`${base}${replacement}`);
  }
  const targetStat = fs.statSync(target);
  for (const candidate of candidates) {
    try {
      const candidateStat = fs.statSync(fs.realpathSync.native(candidate));
      if (candidateStat.dev === targetStat.dev && candidateStat.ino === targetStat.ino) return true;
    } catch (error) {
      const code = error instanceof Error && "code" in error ? error.code : undefined;
      if (code !== "ENOENT" && code !== "ENOTDIR") throw error;
    }
  }
  return false;
}

function directImporters(target: string): readonly string[] {
  return sourceFiles(SOURCE_ROOT)
    .filter((filePath) => literalImportSpecifiers(filePath)
      .some((specifier) => resolvesTo(filePath, specifier, target)))
    .map((filePath) => path.relative(SOURCE_ROOT, filePath).split(path.sep).join("/"))
    .sort();
}

function nodeDatabase(): TestDatabase {
  const database = new DatabaseSync(":memory:");
  return {
    exec(sql: string): void {
      database.exec(sql);
    },
    prepare(sql: string): TestStatement {
      const statement = database.prepare(sql);
      return {
        run: (...bindings) => statement.run(...bindings),
        get: (...bindings) => statement.get(...bindings),
        all: (...bindings) => statement.all(...bindings),
      };
    },
    isInTransaction: () => database.isTransaction,
    close: () => database.close(),
  };
}

function betterDatabase(): TestDatabase {
  const database = new BetterSqlite3(":memory:");
  return {
    exec(sql: string): void {
      database.exec(sql);
    },
    prepare(sql: string): TestStatement {
      const statement = database.prepare(sql);
      return {
        run: (...bindings) => statement.run(...bindings),
        get: (...bindings) => statement.get(...bindings),
        all: (...bindings) => statement.all(...bindings),
      };
    },
    isInTransaction: () => database.inTransaction,
    close: () => database.close(),
  };
}

function mutationFacade(database: TestDatabase): FragmentSql {
  return Object.freeze({
    queryOne<Row extends object>(
      sql: string,
      bindings: SqlBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: SqlBindings = [],
    ): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    execute(sql: string, bindings: SqlBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("schema fragment installation must not request a savepoint");
    },
  });
}

function applicationObjects(database: TestDatabase): readonly Record<string, unknown>[] {
  return database.prepare(
    `SELECT type, name, tbl_name
       FROM main.sqlite_schema
      WHERE name NOT GLOB 'sqlite_*'
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
  ).all() as readonly Record<string, unknown>[];
}

interface FixtureOwnerPolicy {
  readonly cryptoOwner: string;
  readonly schemaOwner: string;
  readonly historicalOwners: readonly string[];
  readonly allowedCryptoImporters: readonly string[];
  readonly allowedSchemaImporters: readonly string[];
  readonly allowedMixedImporters?: readonly string[];
}

interface EntryClosure {
  readonly properDependencies: ReadonlySet<string>;
  readonly ownership: ReadonlySet<string>;
}

function sourceRelative(root: string, filePath: string): string {
  return path.relative(root, filePath).split(path.sep).join("/");
}

function fileIdentity(filePath: string): string {
  const realPath = fs.realpathSync.native(filePath);
  const stat = fs.statSync(realPath);
  return `${stat.dev}:${stat.ino}`;
}

function resolvedMetafilePath(root: string, reportedPath: string): string {
  const suffix = reportedPath.search(/[?#]/u);
  const sourcePath = suffix === -1 ? reportedPath : reportedPath.slice(0, suffix);
  return path.isAbsolute(sourcePath) ? sourcePath : path.resolve(root, sourcePath);
}

function everyEntryClosures(root: string): ReadonlyMap<string, EntryClosure> {
  const entries = sourceFiles(root);
  assert.notEqual(entries.length, 0, `owner audit found no source entries under ${root}`);
  const result = buildSync({
    absWorkingDir: root,
    bundle: true,
    entryNames: "entries/[dir]/[name]-[hash]",
    entryPoints: [...entries],
    format: "esm",
    logLevel: "silent",
    metafile: true,
    outbase: root,
    outdir: path.join(root, ".decision-54-owner-audit-output"),
    packages: "external",
    platform: "node",
    treeShaking: false,
    write: false,
  });
  const metafile = result.metafile;
  if (metafile === undefined) throw new Error("esbuild omitted the requested owner-audit metafile");
  const closures = new Map<string, EntryClosure>();
  for (const output of Object.values(metafile.outputs)) {
    if (output.entryPoint === undefined) continue;
    const entryPath = resolvedMetafilePath(root, output.entryPoint);
    const entry = sourceRelative(root, entryPath);
    const entryIdentity = fileIdentity(entryPath);
    const ownership = new Set<string>();
    for (const input of Object.keys(output.inputs)) {
      const inputPath = resolvedMetafilePath(root, input);
      if (!fs.existsSync(inputPath)) continue;
      ownership.add(fileIdentity(inputPath));
    }
    ownership.add(entryIdentity);
    const properDependencies = new Set(ownership);
    properDependencies.delete(entryIdentity);
    assert.equal(closures.has(entry), false, `duplicate esbuild entry output for ${entry}`);
    closures.set(entry, Object.freeze({
      properDependencies,
      ownership,
    }));
  }
  assert.equal(closures.size, entries.length, "every TS/JS source entry must have one esbuild output closure");
  return closures;
}

function assertNoSealedSourceAliases(root: string, sealedRelativePaths: readonly string[]): void {
  const sealedByIdentity = new Map(
    sealedRelativePaths.map((relativePath) => [fileIdentity(path.join(root, relativePath)), relativePath]),
  );
  const sealedPaths = new Set(sealedRelativePaths);
  for (const filePath of sourceFiles(root)) {
    const relativePath = sourceRelative(root, filePath);
    if (sealedPaths.has(relativePath)) continue;
    const sealedPath = sealedByIdentity.get(fileIdentity(filePath));
    if (sealedPath !== undefined) {
      throw new Error(`source file identity alias: ${relativePath} aliases sealed ${sealedPath}`);
    }
  }
}

function auditFixtureOwnerClosures(
  root: string,
  policy: FixtureOwnerPolicy,
  closures: ReadonlyMap<string, EntryClosure> = everyEntryClosures(root),
): void {
  const cryptoIdentity = fileIdentity(path.join(root, policy.cryptoOwner));
  const schemaIdentity = fileIdentity(path.join(root, policy.schemaOwner));
  const historicalIdentities = policy.historicalOwners.map((owner) => fileIdentity(path.join(root, owner)));
  const allowedCrypto = new Set(policy.allowedCryptoImporters);
  const allowedSchema = new Set(policy.allowedSchemaImporters);
  const allowedMixed = new Set(policy.allowedMixedImporters ?? []);
  for (const [entry, closure] of closures) {
    if (closure.properDependencies.has(cryptoIdentity) && !allowedCrypto.has(entry)) {
      throw new Error(`forbidden owner closure: ${entry} reaches the crypto owner`);
    }
    if (closure.properDependencies.has(schemaIdentity) && !allowedSchema.has(entry)) {
      throw new Error(`forbidden owner closure: ${entry} reaches the schema owner`);
    }
    const ownsHistorical = historicalIdentities.some((identity) => closure.ownership.has(identity));
    if (closure.ownership.has(schemaIdentity) && ownsHistorical && !allowedMixed.has(entry)) {
      throw new Error(`forbidden owner closure: ${entry} mixes historical and successor schemas`);
    }
  }
}

function regularDeployableFiles(root: string): readonly string[] {
  const files: string[] = [];
  const visitedDirectories = new Set<string>();
  function visit(directory: string): void {
    const directoryIdentity = fileIdentity(directory);
    if (visitedDirectories.has(directoryIdentity)) return;
    visitedDirectories.add(directoryIdentity);
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const candidate = path.join(directory, entry.name);
      if (entry.name === "node_modules") {
        if (!APPROVED_INSTALLED_NODE_MODULE_ROOTS.includes(path.resolve(candidate))) {
          throw new Error(`unexpected deployable node_modules root: ${candidate}`);
        }
        continue;
      }
      const realPath = fs.realpathSync.native(candidate);
      if (!pathIsInside(fs.realpathSync.native(root), realPath)) {
        throw new Error(`deployable source alias escapes root: ${candidate}`);
      }
      const stat = fs.statSync(realPath);
      if (stat.isDirectory()) visit(realPath);
      else if (stat.isFile()) files.push(candidate);
    }
  }
  visit(root);
  return files.sort();
}

function auditFixtureRawSignatures(
  root: string,
  allowedRelativePath: string,
  signatures: readonly string[],
): void {
  const allowedIdentity = fileIdentity(path.join(root, allowedRelativePath));
  const encodedSignatures = signatures.map((signature) => Buffer.from(signature, "utf8"));
  for (const filePath of regularDeployableFiles(root)) {
    const bytes = fs.readFileSync(filePath);
    if (fileIdentity(filePath) === allowedIdentity) continue;
    for (const signature of encodedSignatures) {
      if (bytes.includes(signature)) {
        throw new Error(`copied authority signature in ${sourceRelative(root, filePath)}`);
      }
    }
  }
}

interface LoaderAuditPolicy {
  readonly include?: (relativePath: string) => boolean;
  readonly permittedChildProcessHashes?: Readonly<Record<string, string>>;
  readonly permittedFunctionAnchors?: Readonly<Record<string, string>>;
}

const FORBIDDEN_LOADER_MODULES = new Set([
  "module",
  "node:cluster",
  "node:inspector",
  "node:inspector/promises",
  "node:module",
  "node:repl",
  "node:test",
  "node:vm",
  "node:worker_threads",
]);

function sha256Bytes(bytes: string | Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function propertyNameText(name: ts.PropertyName): string | undefined {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  return undefined;
}

function moduleSpecifierText(node: ts.Node): string | undefined {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

function auditLoaderSurface(root: string, policy: LoaderAuditPolicy = {}): void {
  const permittedChildProcessHashes = policy.permittedChildProcessHashes ?? {};
  const permittedFunctionAnchors = policy.permittedFunctionAnchors ?? {};
  const files = sourceFiles(root).filter((filePath) => {
    const relativePath = sourceRelative(root, filePath);
    return policy.include === undefined || policy.include(relativePath);
  });
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: [...files] });
  try {
    for (const filePath of files) {
    const relativePath = sourceRelative(root, filePath);
    const source = fs.readFileSync(filePath, "utf8");
    const project = snapshot.getDefaultProjectForFile(filePath);
    const sourceFile = project?.program.getSourceFile(filePath);
    if (sourceFile === undefined) throw new Error(`TypeScript AST missing for ${relativePath}`);
    const nodeSqliteConstructors = new Set<string>();
    const betterSqliteConstructors = new Set<string>();
    const dangerousAliases = new Set<string>();
    const environmentAliases = new Set(["process.env"]);
    const fail = (detail: string): never => {
      throw new Error(`forbidden loader surface in ${relativePath}: ${detail}`);
    };
    const inspectModule = (specifier: string): void => {
      if (specifier === "node:child_process" || specifier === "child_process") {
        const expectedHash = permittedChildProcessHashes[relativePath];
        if (expectedHash === undefined || sha256Bytes(source) !== expectedHash) {
          fail(`unsealed child-process import ${specifier}`);
        }
      }
      if (FORBIDDEN_LOADER_MODULES.has(specifier) || specifier.startsWith("tsx/")) {
        fail(`module ${specifier}`);
      }
      if (/^[a-z][a-z+.-]*:/iu.test(specifier) && !specifier.startsWith("node:")) {
        fail(`synthetic module URL ${specifier}`);
      }
    };

    for (const statement of sourceFile.statements) {
      if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
        const specifier = statement.moduleSpecifier.text;
        inspectModule(specifier);
        if (specifier === "node:sqlite" && statement.importClause?.namedBindings !== undefined &&
          ts.isNamedImports(statement.importClause.namedBindings)) {
          for (const element of statement.importClause.namedBindings.elements) {
            if ((element.propertyName ?? element.name).text === "DatabaseSync") {
              nodeSqliteConstructors.add(element.name.text);
            }
          }
        }
        if (specifier === "better-sqlite3" && statement.importClause?.name !== undefined) {
          betterSqliteConstructors.add(statement.importClause.name.text);
        }
      }
      if (ts.isExportDeclaration(statement) && statement.moduleSpecifier !== undefined) {
        const specifier = moduleSpecifierText(statement.moduleSpecifier);
        if (specifier !== undefined) inspectModule(specifier);
      }
      if (ts.isImportEqualsDeclaration(statement) && ts.isExternalModuleReference(statement.moduleReference) &&
        statement.moduleReference.expression !== undefined) {
        const specifier = moduleSpecifierText(statement.moduleReference.expression);
        if (specifier !== undefined) inspectModule(specifier);
      }
    }

    const validateOptions = (node: ts.NewExpression, constructorKind: "node" | "better"): void => {
      const options = node.arguments?.[1];
      if (options === undefined) return;
      if (!ts.isObjectLiteralExpression(options)) fail(`${constructorKind} SQLite options are not literal`);
      for (const property of (options as ts.ObjectLiteralExpression).properties) {
        if (ts.isSpreadAssignment(property)) {
          fail(`${constructorKind} SQLite options can hide an extension loader`);
        }
        const propertyName = "name" in property ? property.name : undefined;
        if (propertyName === undefined || ts.isComputedPropertyName(propertyName)) {
          fail(`${constructorKind} SQLite options can hide an extension loader`);
        }
        const name = propertyNameText(propertyName as ts.PropertyName);
        if (constructorKind === "node" && name === "allowExtension") {
          if (!ts.isPropertyAssignment(property) || property.initializer.kind !== ts.SyntaxKind.FalseKeyword) {
            fail("node:sqlite allowExtension is not literal false");
          }
        }
        if (constructorKind === "better" && name === "nativeBinding") {
          fail("better-sqlite3 nativeBinding override");
        }
      }
    };

    const dangerousExpression = (expression: string): boolean =>
      expression === "Worker" || expression === "Function" || expression === "AsyncFunction" ||
      expression === "GeneratorFunction" || expression === "eval" ||
      expression === "process.getBuiltinModule" || expression === "process.dlopen" ||
      expression === "process.binding" || expression === "process._linkedBinding" ||
      expression === "process.execve" || expression === "process.chdir" ||
      expression === "process.loadEnvFile" || expression === "process.mainModule.require" ||
      expression === "module.require" || expression === "Module._load" ||
      expression === "Module.runMain" || expression.endsWith(".constructor");

    const forbiddenEnvironmentTarget = (target: string): boolean => {
      for (const alias of environmentAliases) {
        if (target === alias) return true;
        if (target.startsWith(`${alias}.`)) {
          return FORBIDDEN_PARENT_ENV_KEYS.includes(target.slice(alias.length + 1));
        }
        if (target.startsWith(`${alias}[`)) {
          const key = /^.+\[(?:"([^"]+)"|'([^']+)')\]$/u.exec(target);
          if (key === null) return true;
          return FORBIDDEN_PARENT_ENV_KEYS.includes(key[1] ?? key[2] ?? "");
        }
      }
      return false;
    };

    const collectAliases = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined &&
        dangerousExpression(node.initializer.getText(sourceFile))) {
        dangerousAliases.add(node.name.text);
      }
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
        const initializer = node.initializer.getText(sourceFile);
        if (environmentAliases.has(initializer)) environmentAliases.add(node.name.text);
        if (nodeSqliteConstructors.has(initializer)) nodeSqliteConstructors.add(node.name.text);
        if (betterSqliteConstructors.has(initializer)) betterSqliteConstructors.add(node.name.text);
      }
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isIdentifier(node.left) && dangerousExpression(node.right.getText(sourceFile))) {
        dangerousAliases.add(node.left.text);
      }
      node.forEachChild(collectAliases);
    };
    collectAliases(sourceFile);

    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node)) {
        if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
          const specifier = node.arguments[0] === undefined ? undefined : moduleSpecifierText(node.arguments[0]);
          if (specifier === undefined) fail("nonliteral dynamic import");
          inspectModule(specifier as string);
        }
        if (ts.isIdentifier(node.expression) && node.expression.text === "require") {
          const specifier = node.arguments[0] === undefined ? undefined : moduleSpecifierText(node.arguments[0]);
          if (specifier === undefined) fail("nonliteral CommonJS require");
          inspectModule(specifier as string);
        }
        const expression = node.expression.getText(sourceFile);
        if (dangerousExpression(expression) ||
          (ts.isIdentifier(node.expression) && dangerousAliases.has(node.expression.text))) {
          fail(`call ${expression}`);
        }
        if (ts.isPropertyAccessExpression(node.expression) &&
          (node.expression.name.text === "loadExtension" ||
            node.expression.name.text === "enableLoadExtension")) {
          fail(`SQLite method ${node.expression.name.text}`);
        }
        if (expression === "Object.assign" || expression === "Object.defineProperty" ||
          expression === "Object.defineProperties" || expression === "Reflect.defineProperty") {
          const target = node.arguments[0]?.getText(sourceFile);
          if (target !== undefined && environmentAliases.has(target)) {
            fail("forbidden parent environment bulk mutation");
          }
        }
        if (ts.isIdentifier(node.expression) &&
          (node.expression.text === "Function" || node.expression.text === "AsyncFunction" ||
            node.expression.text === "GeneratorFunction" || node.expression.text === "Worker")) {
          fail(`dynamic constructor ${node.expression.text}`);
        }
      }
      if (ts.isNewExpression(node)) {
        const constructor = node.expression.getText(sourceFile);
        if (nodeSqliteConstructors.has(constructor)) validateOptions(node, "node");
        if (betterSqliteConstructors.has(constructor)) validateOptions(node, "better");
        if (constructor === "Worker" || constructor === "AsyncFunction" ||
          constructor === "GeneratorFunction" || constructor.endsWith(".constructor") ||
          (ts.isIdentifier(node.expression) && dangerousAliases.has(node.expression.text))) {
          fail(`dynamic constructor ${constructor}`);
        }
        if (constructor === "Function") {
          const anchor = permittedFunctionAnchors[relativePath];
          const anchorStart = anchor === undefined ? -1 : source.indexOf(anchor);
          if (anchor === undefined || anchorStart === -1 || source.indexOf(anchor, anchorStart + 1) !== -1 ||
            node.getStart(sourceFile) < anchorStart || node.getEnd() > anchorStart + anchor.length) {
            fail("Function constructor");
          }
        }
      }
      if (ts.isPropertyAssignment(node) && propertyNameText(node.name) === "nativeBinding") {
        fail("nativeBinding property");
      }
      if (ts.isBinaryExpression(node) &&
        node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
        node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
        const target = node.left.getText(sourceFile);
        if (forbiddenEnvironmentTarget(target)) {
          fail("forbidden parent environment mutation");
        }
      }
      if (ts.isDeleteExpression(node)) {
        const target = node.expression.getText(sourceFile);
        if (forbiddenEnvironmentTarget(target)) {
          fail("forbidden parent environment deletion");
        }
      }
      node.forEachChild(visit);
    };
    visit(sourceFile);
    if (/\bload_extension\s*\(/iu.test(source)) fail("SQL load_extension function");
    }
  } finally {
    snapshot.dispose();
    api.close();
  }
}

function auditFixtureLoaderSurface(root: string): void {
  auditLoaderSurface(root);
}

const FORBIDDEN_PARENT_ENV_KEYS = Object.freeze([
  "NODE_OPTIONS",
  "NODE_PATH",
  "NODE_PRESERVE_SYMLINKS",
  "NODE_REPL_EXTERNAL_MODULE",
  "TSX_TSCONFIG_PATH",
]);

const PRODUCTION_LOADER_TCB_HASHES = Object.freeze({
  "docker-workspace-controller.ts": "5aecf6a0e9625a9a773cb6798bef451e622bddcf34fbb391f9a36fb7ae73bed7",
  "fleet.ts": "92b1178e24b7fca58fd2bca9fe2821a94424e917ee47272acfb5304ad8a415f2",
  "fleet-crash-matrix.ts": "3f1d424c31455e8db25d1928178dc0c20e3955525a134480f011550ae6246b45",
  "fleet-isolation.ts": "a0d4404202007a9c5f3c06f5897d8c15678583013a53ea54ad796a182db9472f",
  "fleet-lifecycle-check.ts": "0180c7f79e291014777991d851c91cf428786036255de60b2082076e783c77c2",
  "fleet-route-rotation.ts": "12137abd9dbecbac1bb85661f863e717a1de92026e6487f7c4542157d7298e08",
  "manifest-check.ts": "5e0e2834eb5be554a52a8ecf7d2b4f9b963b7350a998b759c19aa72b749ad68a",
});

const NON_PRODUCT_SOURCE_HASHES = Object.freeze({
  "gate-2-permission-grpc-tls.ts": "22a904adb171d85f9d738e58095675890d9289d28a4b893441a8e7f93da51eaf",
  "fleet-server-http-test-support.ts": "85a3b74497a901146fd263dbb08e75eec9719e5c56de9a3911361a10373888f5",
  "fleet-server-shutdown-child.ts": "3243f92a51cd634135bbc88be3dedf83ff65d3d454503e5c7738bc796bb5c38c",
  "fleet-hard-loss-runtime-child.ts": "ad5d05ecb6992933d5bac637b165203bf5ff70fb4d3c6a411a979bd432492d17",
  "platform/registry-admin-policy-v12-mainline-test-support.ts": "d4d8fdf2992c7708d1a30938bde277e62a2c059225131a58597cdc1361840a1c",
});

const AUDITED_NON_PRODUCT_SOURCE_HASHES = Object.freeze({
  "platform/registry-admin-policy-v12-dev-preview.ts": "d8e820552e095f32a7d530b4bba3f7afa710b00fa9d3042b58deea52d27adc65",
  "platform/registry-model-only-message-preview-v12.ts": "d9b5947af93196249f179da7ca41fb87de1838e10ce9c983ba598546c37d92dc",
  "registry-web-message-service.ts": "ba0a5ef34578dcfd8b2daa26eb117ee1bd15b6e53923107a8c27205c95c5485e",
  "web.ts": "6d40eef10311e7354658a7e4da62f63cb355b074fe661aacec62359a478a8b21",
});

const ALL_NON_PRODUCT_SOURCE_HASHES = Object.freeze({
  ...NON_PRODUCT_SOURCE_HASHES,
  ...AUDITED_NON_PRODUCT_SOURCE_HASHES,
});

const MANIFEST_FUNCTION_ANCHOR = "const esc = new Function(`${escSrc} return esc;`)()";

function isTestSource(relativePath: string): boolean {
  return /(?:^|\/)\w[^/]*\.test\.[cm]?[jt]sx?$/u.test(relativePath);
}

function isProductionSource(relativePath: string): boolean {
  return !isTestSource(relativePath) &&
    !Object.hasOwn(ALL_NON_PRODUCT_SOURCE_HASHES, relativePath);
}

function isLoaderAuditedSource(relativePath: string): boolean {
  return isProductionSource(relativePath) ||
    Object.hasOwn(AUDITED_NON_PRODUCT_SOURCE_HASHES, relativePath);
}

function assertTrustedParentEnvironment(environment: Readonly<Record<string, string | undefined>>): void {
  for (const key of FORBIDDEN_PARENT_ENV_KEYS) {
    if (Object.hasOwn(environment, key)) {
      throw new Error(`forbidden parent environment key ${key}`);
    }
  }
}

function assertExactHashes(root: string, expected: Readonly<Record<string, string>>): void {
  for (const [relativePath, expectedHash] of Object.entries(expected)) {
    const bytes = fs.readFileSync(path.join(root, relativePath));
    assert.equal(sha256Bytes(bytes), expectedHash, `${relativePath} byte seal changed`);
  }
}

function assertAliasConfigurationClosed(): void {
  for (const filePath of regularDeployableFiles(RUNTIME_ROOT)) {
    const name = path.basename(filePath);
    if (name === "package.json") {
      const value = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
      assert.equal(value.imports, undefined, `${filePath} package imports aliases are forbidden`);
      assert.equal(value.exports, undefined, `${filePath} package exports aliases are forbidden`);
    }
    if (name === "tsconfig.json" || name === "jsconfig.json") {
      const value = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
        readonly compilerOptions?: Readonly<Record<string, unknown>>;
      };
      assert.equal(value.compilerOptions?.baseUrl, undefined, `${filePath} baseUrl is forbidden`);
      assert.equal(value.compilerOptions?.paths, undefined, `${filePath} paths aliases are forbidden`);
    }
  }
}

const RUNTIME_PRODUCTION_SPECIFIERS = new Set([
  "@earendil-works/pi-agent-core",
  "@earendil-works/pi-ai",
  "@earendil-works/pi-ai/api/openai-responses.lazy",
  "@grpc/grpc-js",
  "@grpc/proto-loader",
  "better-sqlite3",
  "yaml",
]);

const SERVER_PROVIDER_SPECIFIERS = new Set([
  "openai",
  "@earendil-works/pi-ai/api/openai-prompt-cache",
  "@earendil-works/pi-ai/api/openai-responses-shared",
  "@earendil-works/pi-ai/api/simple-options",
]);

const SERVER_PROVIDER_TYPE_SPECIFIERS = new Set([
  "openai/resources/responses/responses.js",
]);

const BROWSER_RUNTIME_SPECIFIERS = new Set([
  "@assistant-ui/react",
  "react",
  "react-dom/client",
  "react/jsx-runtime",
]);

const BROWSER_BUILD_SPECIFIERS = new Set([
  "@vitejs/plugin-react",
  "vite",
]);

const RESPONSES_PROVIDER_SOURCE = "registry-web-bounded-responses-provider.ts";
const EXPECTED_BROWSER_BUILD_SOURCES = Object.freeze([
  "../registry-web-wire-limits.ts",
  "src/abortable-delay.ts",
  "src/api-client.ts",
  "src/app.tsx",
  "src/auth.ts",
  "src/composer-submit.ts",
  "src/contracts.ts",
  "src/main.tsx",
  "src/runtime-provider.tsx",
  "src/sse.ts",
  "src/styles.css",
  "src/thread-state.ts",
]);

const EXPECTED_BROWSER_BUILD_PACKAGES = Object.freeze([
  "@assistant-ui/react",
  "react",
  "react-dom/client",
  "react/jsx-runtime",
]);

type ManifestField = "dependencies" | "devDependencies";

interface PackageJsonDocument {
  readonly name?: unknown;
  readonly version?: unknown;
  readonly dependencies?: Readonly<Record<string, unknown>>;
  readonly devDependencies?: Readonly<Record<string, unknown>>;
  readonly packages?: Readonly<Record<string, PackageJsonDocument>>;
}

interface PackageBoundary {
  readonly packageRoot: string;
  readonly installedRoot: string;
  readonly installedRealRoot: string;
  readonly manifest: PackageJsonDocument;
  readonly lock: PackageJsonDocument;
}

interface PackageCategory {
  readonly field: ManifestField;
  readonly label: string;
}

function isBarePackageSpecifier(specifier: string): boolean {
  return !specifier.startsWith(".") && !specifier.startsWith("/") &&
    !specifier.startsWith("file:") && !specifier.startsWith("node:") &&
    !specifier.startsWith("#");
}

function auditBarePackages(
  root: string,
  runtimeRoot: string,
  include: (relativePath: string) => boolean,
): void {
  const installedPath = path.join(runtimeRoot, "node_modules");
  const installedRoot = fs.realpathSync.native(installedPath);
  for (const filePath of sourceFiles(root, [installedPath])) {
    const relativePath = sourceRelative(root, filePath);
    if (!include(relativePath)) continue;
    for (const specifier of literalImportSpecifiers(filePath)) {
      if (specifier.startsWith("#") || specifier.startsWith("/") || specifier.startsWith("file:")) {
        throw new Error(`production alias specifier ${specifier} in ${relativePath}`);
      }
      if (!isBarePackageSpecifier(specifier)) continue;
      if (!RUNTIME_PRODUCTION_SPECIFIERS.has(specifier) ||
        specifier === "@earendil-works/pi-agent-core/node") {
        throw new Error(`unlisted production package ${specifier} in ${relativePath}`);
      }
      const resolved = new URL(import.meta.resolve(specifier, pathToFileURL(filePath).href));
      assert.equal(resolved.protocol, "file:", `${specifier} must resolve to an installed file`);
      const realPath = fs.realpathSync.native(fileURLToPath(resolved));
      assert.equal(
        pathIsInside(installedRoot, realPath),
        true,
        `${specifier} escapes installed node_modules from ${relativePath}`,
      );
    }
  }
}

function readPackageDocument(filePath: string): PackageJsonDocument {
  const stat = fs.lstatSync(filePath);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(`package authority file must be a regular non-symlink: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as PackageJsonDocument;
}

function packageBoundaries(runtimeRoot: string, sourceRoot: string): readonly PackageBoundary[] {
  return [runtimeRoot, path.join(sourceRoot, "registry-web-app")].map((packageRoot) => {
    const rootStat = fs.lstatSync(packageRoot);
    if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) {
      throw new Error(`trusted package root must be a regular non-symlink directory: ${packageRoot}`);
    }
    const installedRoot = path.join(packageRoot, "node_modules");
    const installedStat = fs.lstatSync(installedRoot);
    if (!installedStat.isDirectory() || installedStat.isSymbolicLink()) {
      throw new Error(`trusted installed root must be a regular non-symlink directory: ${installedRoot}`);
    }
    return Object.freeze({
      packageRoot,
      installedRoot,
      installedRealRoot: fs.realpathSync.native(installedRoot),
      manifest: readPackageDocument(path.join(packageRoot, "package.json")),
      lock: readPackageDocument(path.join(packageRoot, "package-lock.json")),
    });
  });
}

function packageName(specifier: string): string {
  const segments = specifier.split("/");
  return specifier.startsWith("@") ? segments.slice(0, 2).join("/") : segments[0]!;
}

function directRequest(
  document: PackageJsonDocument,
  field: ManifestField,
  name: string,
  label: string,
): string {
  const value = document[field]?.[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} ${field}.${name} must be a direct package request`);
  }
  return value;
}

function exactDirectRequest(
  document: PackageJsonDocument,
  field: ManifestField,
  name: string,
  label: string,
): string {
  const value = directRequest(document, field, name, label);
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u.test(value)) {
    throw new Error(`${label} ${field}.${name} must be one exact non-range version`);
  }
  return value;
}

function packageCategory(
  relativePath: string,
  specifier: string,
  generatedBrowserSpecifier = false,
): PackageCategory {
  if (RUNTIME_PRODUCTION_SPECIFIERS.has(specifier)) {
    return Object.freeze({ field: "dependencies", label: "runtime production" });
  }
  if (SERVER_PROVIDER_SPECIFIERS.has(specifier) || SERVER_PROVIDER_TYPE_SPECIFIERS.has(specifier)) {
    if (relativePath !== RESPONSES_PROVIDER_SOURCE) {
      throw new Error(`server provider package ${specifier} is forbidden in ${relativePath}`);
    }
    return Object.freeze({ field: "dependencies", label: "server provider" });
  }
  if (BROWSER_RUNTIME_SPECIFIERS.has(specifier)) {
    if (!pathIsInside(WEB_SOURCE_ROOT, path.join(SOURCE_ROOT, relativePath))) {
      throw new Error(`browser runtime package ${specifier} is forbidden in ${relativePath}`);
    }
    if (specifier === "react/jsx-runtime" && !generatedBrowserSpecifier) {
      throw new Error("react/jsx-runtime is accepted only from the real browser build inventory");
    }
    return Object.freeze({ field: "dependencies", label: "browser runtime" });
  }
  if (BROWSER_BUILD_SPECIFIERS.has(specifier)) {
    if (path.join(SOURCE_ROOT, relativePath) !== WEB_VITE_CONFIG) {
      throw new Error(`browser build package ${specifier} is forbidden in ${relativePath}`);
    }
    return Object.freeze({ field: "devDependencies", label: "browser build" });
  }
  throw new Error(`unlisted production package ${specifier} in ${relativePath}`);
}

function permittedBoundariesForImporter(
  filePath: string,
  sourceRoot: string,
  boundaries: readonly PackageBoundary[],
): readonly PackageBoundary[] {
  if (!pathIsInside(sourceRoot, filePath)) {
    throw new Error(`package importer is outside the frozen source root: ${filePath}`);
  }
  const webRoot = path.join(sourceRoot, "registry-web-app");
  return pathIsInside(webRoot, filePath) ? [boundaries[1]!, boundaries[0]!] : [boundaries[0]!];
}

function resolvedPackage(
  filePath: string,
  specifier: string,
  sourceRoot: string,
  boundaries: readonly PackageBoundary[],
): { readonly boundary: PackageBoundary; readonly realPath: string } {
  const resolved = new URL(import.meta.resolve(specifier, pathToFileURL(filePath).href));
  if (resolved.protocol !== "file:") {
    throw new Error(`bare package ${specifier} must resolve to an installed file`);
  }
  const realPath = fs.realpathSync.native(fileURLToPath(resolved));
  const boundary = permittedBoundariesForImporter(filePath, sourceRoot, boundaries)
    .find((candidate) => pathIsInside(candidate.installedRealRoot, realPath));
  if (boundary === undefined) {
    throw new Error(`bare package ${specifier} escapes installed node_modules permitted roots from ${sourceRelative(sourceRoot, filePath)}`);
  }
  return Object.freeze({ boundary, realPath });
}

function assertManifestLockInstalledPackage(
  boundary: PackageBoundary,
  specifier: string,
  field: ManifestField,
  resolvedRealPath: string,
): void {
  const name = packageName(specifier);
  const request = directRequest(boundary.manifest, field, name, "manifest");
  assert.equal(
    directRequest(boundary.lock.packages?.[""] ?? {}, field, name, "lock root"),
    request,
    `${name} manifest/lock request mismatch`,
  );
  const lockedVersion = boundary.lock.packages?.[`node_modules/${name}`]?.version;
  assert.equal(typeof lockedVersion, "string", `${name} lacks a concrete installed lock record`);
  const logicalPackageRoot = path.join(boundary.installedRoot, ...name.split("/"));
  const realPackageRoot = fs.realpathSync.native(logicalPackageRoot);
  assert.equal(
    pathIsInside(boundary.installedRealRoot, realPackageRoot),
    true,
    `${name} package root escapes its installed root`,
  );
  assert.equal(
    pathIsInside(realPackageRoot, resolvedRealPath),
    true,
    `${specifier} resolves outside its exact package root`,
  );
  const installed = readPackageDocument(path.join(logicalPackageRoot, "package.json"));
  assert.equal(installed.name, name, `${name} installed package name mismatch`);
  assert.equal(installed.version, lockedVersion, `${name} installed/lock version mismatch`);
}

function assertCrossRootSharedDirectVersions(boundaries: readonly PackageBoundary[]): void {
  const direct = (boundary: PackageBoundary): Map<string, { field: ManifestField; request: string }> => {
    const result = new Map<string, { field: ManifestField; request: string }>();
    for (const field of ["dependencies", "devDependencies"] as const) {
      for (const name of Object.keys(boundary.manifest[field] ?? {})) {
        if (result.has(name)) throw new Error(`direct package appears in two manifest fields: ${name}`);
        result.set(name, { field, request: directRequest(boundary.manifest, field, name, "manifest") });
      }
    }
    return result;
  };
  const runtime = direct(boundaries[0]!);
  const web = direct(boundaries[1]!);
  for (const name of [...runtime.keys()].filter((candidate) => web.has(candidate)).sort()) {
    const runtimeEntry = runtime.get(name)!;
    const webEntry = web.get(name)!;
    assert.equal(runtimeEntry.field, webEntry.field, `${name} cross-root manifest field mismatch`);
    const runtimeRequest = exactDirectRequest(
      boundaries[0]!.manifest,
      runtimeEntry.field,
      name,
      "runtime manifest",
    );
    const webRequest = exactDirectRequest(
      boundaries[1]!.manifest,
      webEntry.field,
      name,
      "Web manifest",
    );
    assert.equal(runtimeRequest, webRequest, `${name} cross-root request mismatch`);
    assert.equal(
      exactDirectRequest(
        boundaries[0]!.lock.packages?.[""] ?? {},
        runtimeEntry.field,
        name,
        "runtime lock root",
      ),
      runtimeRequest,
      `${name} runtime manifest/lock request mismatch`,
    );
    assert.equal(
      exactDirectRequest(
        boundaries[1]!.lock.packages?.[""] ?? {},
        webEntry.field,
        name,
        "Web lock root",
      ),
      webRequest,
      `${name} Web manifest/lock request mismatch`,
    );
    const runtimeLocked = boundaries[0]!.lock.packages?.[`node_modules/${name}`]?.version;
    const webLocked = boundaries[1]!.lock.packages?.[`node_modules/${name}`]?.version;
    assert.equal(runtimeLocked, webLocked, `${name} cross-root installed lock mismatch`);
  }
}

function assertCrossRootSharedInstalledVersions(boundaries: readonly PackageBoundary[]): void {
  const runtimeNames = new Set([
    ...Object.keys(boundaries[0]!.manifest.dependencies ?? {}),
    ...Object.keys(boundaries[0]!.manifest.devDependencies ?? {}),
  ]);
  const webNames = new Set([
    ...Object.keys(boundaries[1]!.manifest.dependencies ?? {}),
    ...Object.keys(boundaries[1]!.manifest.devDependencies ?? {}),
  ]);
  for (const name of [...runtimeNames].filter((candidate) => webNames.has(candidate)).sort()) {
    for (const boundary of boundaries) {
      const lockedVersion = boundary.lock.packages?.[`node_modules/${name}`]?.version;
      assert.equal(typeof lockedVersion, "string", `${name} lacks an installed lock version`);
      const logicalPackageRoot = path.join(boundary.installedRoot, ...name.split("/"));
      const realPackageRoot = fs.realpathSync.native(logicalPackageRoot);
      assert.equal(
        pathIsInside(boundary.installedRealRoot, realPackageRoot),
        true,
        `${name} shared package root escapes its installed root`,
      );
      const installed = readPackageDocument(path.join(logicalPackageRoot, "package.json"));
      assert.equal(installed.name, name, `${name} installed name mismatch`);
      assert.equal(installed.version, lockedVersion, `${name} shared installed/lock mismatch`);
    }
  }
}

function auditProductionBarePackages(): void {
  const boundaries = packageBoundaries(RUNTIME_ROOT, SOURCE_ROOT);
  assertCrossRootSharedDirectVersions(boundaries);
  assertCrossRootSharedInstalledVersions(boundaries);
  for (const filePath of sourceFiles(SOURCE_ROOT)) {
    const relativePath = sourceRelative(SOURCE_ROOT, filePath);
    if (!isProductionSource(relativePath)) continue;
    for (const specifier of literalImportSpecifiers(filePath)) {
      if (specifier.startsWith("#") || specifier.startsWith("/") || specifier.startsWith("file:")) {
        throw new Error(`production alias specifier ${specifier} in ${relativePath}`);
      }
      if (!isBarePackageSpecifier(specifier)) continue;
      const category = packageCategory(relativePath, specifier);
      const resolved = resolvedPackage(filePath, specifier, SOURCE_ROOT, boundaries);
      assertManifestLockInstalledPackage(
        resolved.boundary,
        specifier,
        category.field,
        resolved.realPath,
      );
    }
  }
}

function auditBrowserBuildInventory(): void {
  const html = fs.readFileSync(WEB_INDEX_HTML, "utf8");
  const allScriptTags = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/giu) ?? [];
  const moduleEntry = /<script\s+type="module"\s+src="([^"]+)"\s*><\/script>/u.exec(html);
  assert.equal(allScriptTags.length, 1, "Registry Web HTML must contain exactly one script tag");
  assert.equal(moduleEntry?.[1], "/src/main.tsx", "Registry Web HTML module entry changed");
  const entryPath = path.resolve(WEB_PACKAGE_ROOT, `.${moduleEntry![1]}`);
  assert.equal(pathIsInside(WEB_PACKAGE_ROOT, entryPath), true, "Registry Web entry escapes its package root");

  const result = buildSync({
    absWorkingDir: WEB_PACKAGE_ROOT,
    entryPoints: [entryPath],
    bundle: true,
    format: "esm",
    logLevel: "silent",
    metafile: true,
    outdir: "owner-audit-output",
    packages: "external",
    platform: "browser",
    tsconfig: path.join(WEB_PACKAGE_ROOT, "tsconfig.json"),
    write: false,
  });
  assert.deepEqual(Object.keys(result.metafile.inputs).sort(), EXPECTED_BROWSER_BUILD_SOURCES);
  const packages = [...new Set(Object.values(result.metafile.outputs).flatMap((output) =>
    output.imports.filter((dependency) => dependency.external).map((dependency) => dependency.path)))].sort();
  assert.deepEqual(packages, EXPECTED_BROWSER_BUILD_PACKAGES);

  const boundaries = packageBoundaries(RUNTIME_ROOT, SOURCE_ROOT);
  const relativeEntry = sourceRelative(SOURCE_ROOT, entryPath);
  for (const specifier of packages) {
    const category = packageCategory(relativeEntry, specifier, specifier === "react/jsx-runtime");
    const resolved = resolvedPackage(entryPath, specifier, SOURCE_ROOT, boundaries);
    assertManifestLockInstalledPackage(
      resolved.boundary,
      specifier,
      category.field,
      resolved.realPath,
    );
  }
}

function auditAllBareSpecifierResolution(root: string, runtimeRoot: string): void {
  const runtimeInstalled = path.join(runtimeRoot, "node_modules");
  const webInstalled = path.join(root, "registry-web-app/node_modules");
  const runtimeRealRoot = fs.existsSync(runtimeInstalled)
    ? fs.realpathSync.native(runtimeInstalled)
    : undefined;
  const webRealRoot = fs.existsSync(webInstalled)
    ? fs.realpathSync.native(webInstalled)
    : undefined;
  const logicalRoots = [runtimeInstalled, webInstalled].filter((candidate) => fs.existsSync(candidate));
  for (const filePath of sourceFiles(root, logicalRoots)) {
    const relativePath = sourceRelative(root, filePath);
    for (const specifier of literalImportSpecifiers(filePath)) {
      if (specifier === "module") throw new Error(`bare module loader import in ${relativePath}`);
      if (specifier.startsWith("#")) {
        throw new Error(`source package-import alias ${specifier} in ${relativePath}`);
      }
      if (!isBarePackageSpecifier(specifier)) continue;
      const resolved = new URL(import.meta.resolve(specifier, pathToFileURL(filePath).href));
      if (resolved.protocol !== "file:") continue;
      const realPath = fs.realpathSync.native(fileURLToPath(resolved));
      const permittedRoots = pathIsInside(path.join(root, "registry-web-app"), filePath)
        ? [webRealRoot, runtimeRealRoot].filter((candidate): candidate is string => candidate !== undefined)
        : [runtimeRealRoot].filter((candidate): candidate is string => candidate !== undefined);
      if (!permittedRoots.some((installedRoot) => pathIsInside(installedRoot, realPath))) {
        throw new Error(`bare package ${specifier} escapes installed node_modules permitted roots from ${relativePath}`);
      }
    }
  }
}

function writeResolutionControlPackage(installedRoot: string, name: string): void {
  const packageRoot = path.join(installedRoot, ...name.split("/"));
  fs.mkdirSync(packageRoot, { recursive: true });
  fs.writeFileSync(
    path.join(packageRoot, "package.json"),
    JSON.stringify({ name, version: "1.0.0", type: "module", exports: "./index.js" }),
    { encoding: "utf8", flag: "wx" },
  );
  fs.writeFileSync(path.join(packageRoot, "index.js"), "export default true;\n", {
    encoding: "utf8",
    flag: "wx",
  });
}

function fixtureBoundary(
  packageRoot: string,
  manifest: PackageJsonDocument,
  lock: PackageJsonDocument,
): PackageBoundary {
  const installedRoot = path.join(packageRoot, "node_modules");
  return Object.freeze({
    packageRoot,
    installedRoot,
    installedRealRoot: fs.existsSync(installedRoot)
      ? fs.realpathSync.native(installedRoot)
      : installedRoot,
    manifest,
    lock,
  });
}

interface RawAuthorityRule {
  readonly signature: string;
  readonly allowedProductionPaths: readonly string[];
}

function auditRawAuthoritySignatures(root: string, rules: readonly RawAuthorityRule[]): void {
  const allowedIdentities = rules.map((rule) => new Set(
    rule.allowedProductionPaths.map((relativePath) => fileIdentity(path.join(root, relativePath))),
  ));
  const seenAllowed = rules.map(() => new Set<string>());
  for (const filePath of regularDeployableFiles(root)) {
    const relativePath = sourceRelative(root, filePath);
    if (isTestSource(relativePath)) continue;
    const bytes = fs.readFileSync(filePath);
    const identity = fileIdentity(filePath);
    for (let index = 0; index < rules.length; index += 1) {
      const rule = rules[index]!;
      const allowed = allowedIdentities[index]!;
      const seen = seenAllowed[index]!;
      if (!bytes.includes(Buffer.from(rule.signature, "utf8"))) continue;
      if (!allowed.has(identity)) {
        throw new Error(`copied authority signature in ${relativePath}`);
      }
      seen.add(identity);
    }
  }
  for (let index = 0; index < rules.length; index += 1) {
    const rule = rules[index]!;
    const allowed = allowedIdentities[index]!;
    const seen = seenAllowed[index]!;
    assert.deepEqual(
      [...seen].sort(),
      [...allowed].sort(),
      `authority signature owner set changed for ${rule.signature}`,
    );
  }
}

function assertNonProductAndTestReachability(
  root: string,
  closures: ReadonlyMap<string, EntryClosure>,
  nonProductRelativePaths: readonly string[],
): void {
  const identitiesByEntry = new Map(
    sourceFiles(root).map((filePath) => [sourceRelative(root, filePath), fileIdentity(filePath)]),
  );
  const testIdentities = new Set(
    [...identitiesByEntry].filter(([relativePath]) => isTestSource(relativePath)).map(([, identity]) => identity),
  );
  const nonProductIdentities = new Map(
    nonProductRelativePaths.map((relativePath) => [relativePath, fileIdentity(path.join(root, relativePath))]),
  );
  const nonProductIdentitySet = new Set(nonProductIdentities.values());
  for (const [entry, closure] of closures) {
    const entryIdentity = identitiesByEntry.get(entry);
    if (entryIdentity === undefined) throw new Error(`missing source identity for ${entry}`);
    const declaredNonProduct = nonProductIdentities.has(entry);
    if (!declaredNonProduct && nonProductIdentitySet.has(entryIdentity)) {
      throw new Error(`${entry} aliases a sealed non-product source by file identity`);
    }
    const production = !isTestSource(entry) && !declaredNonProduct;
    if (production) {
      for (const identity of testIdentities) {
        assert.equal(
          closure.properDependencies.has(identity),
          false,
          `${entry} reaches a test source from production`,
        );
      }
      for (const [relativePath, identity] of nonProductIdentities) {
        assert.equal(
          closure.properDependencies.has(identity),
          false,
          `${entry} reaches non-product ${relativePath}`,
        );
      }
    }
  }
}

function assertFleetTestSupportReachability(closures: ReadonlyMap<string, EntryClosure>): void {
  const helperIdentity = fileIdentity(path.join(SOURCE_ROOT, "fleet-server-http-test-support.ts"));
  for (const [entry, closure] of closures) {
    if (!closure.properDependencies.has(helperIdentity)) continue;
    assert.equal(
      isTestSource(entry) || entry === "fleet-server-shutdown-child.ts" ||
        entry === "fleet-hard-loss-runtime-child.ts",
      true,
      `${entry} is not allowed to reach fleet-server-http-test-support.ts`,
    );
  }
}

function applicationObjectTupleHash(database: TestDatabase): string {
  return sha256Bytes(JSON.stringify(applicationObjects(database)));
}

function withFixtureSource(
  files: Readonly<Record<string, string>>,
  run: (root: string) => void,
): void {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "decision-54-owner-red-"));
  try {
    for (const [relativePath, contents] of Object.entries(files)) {
      const filePath = path.join(temporary, relativePath);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, contents, { encoding: "utf8", flag: "wx" });
    }
    run(temporary);
  } finally {
    fs.rmSync(temporary, { recursive: true });
  }
}

test("RED controls: every entry is audited through transitive-only and mixed owner closures", () => {
  const policy = Object.freeze({
    cryptoOwner: "owners/crypto.ts",
    schemaOwner: "owners/schema.ts",
    historicalOwners: Object.freeze(["owners/historical.ts"]),
    allowedCryptoImporters: Object.freeze(["allowed/crypto.test.ts"]),
    allowedSchemaImporters: Object.freeze(["allowed/schema.test.ts"]),
  });
  const scenarios: readonly Readonly<Record<string, string>>[] = [
    {
      "owners/crypto.ts": "export const crypto = true;\n",
      "owners/schema.ts": "export const schema = true;\n",
      "owners/historical.ts": "export const historical = true;\n",
      "helpers/one.ts": "export { crypto } from '../owners/crypto.ts';\n",
      "helpers/two.ts": "export { crypto } from './one.ts';\n",
      "forbidden.ts": "export { crypto } from './helpers/two.ts';\n",
    },
    {
      "owners/crypto.ts": "export const crypto = true;\n",
      "owners/schema.ts": "export const schema = true;\n",
      "owners/historical.ts": "export const historical = true;\n",
      "helpers/new-one.ts": "export { schema } from '../owners/schema.ts';\n",
      "helpers/new-two.ts": "export { schema } from './new-one.ts';\n",
      "helpers/old-one.ts": "export { historical } from '../owners/historical.ts';\n",
      "helpers/old-two.ts": "export { historical } from './old-one.ts';\n",
      "forbidden.ts": "export * from './helpers/new-two.ts'; export * from './helpers/old-two.ts';\n",
    },
  ];
  for (const files of scenarios) {
    withFixtureSource(files, (root) => {
      assert.throws(
        () => auditFixtureOwnerClosures(root, policy),
        /forbidden owner closure/u,
      );
    });
  }
});

test("RED controls: copied crypto and schema authority bytes in non-TS assets reject", () => {
  for (const [asset, signature] of [
    ["copied.sql", ["CREATE TABLE platform_actor_", "identities"].join("")],
    ["worker-payload.json", ["createIdentityIngress", "CryptoV2"].join("")],
  ] as const) {
    withFixtureSource({
      "owners/allowed.ts": "export const allowed = true;\n",
      [asset]: `${signature}\n`,
    }, (root) => {
      assert.throws(
        () => auditFixtureRawSignatures(root, "owners/allowed.ts", [signature]),
        /copied authority signature/u,
      );
    });
  }
});

test("RED controls: non-import loader and native-extension escapes reject", () => {
  for (const source of [
    "import { Worker } from 'node:worker_threads'; new Worker('./owners/crypto.ts');\n",
    "const Spawn = Worker; new Spawn('./owners/crypto.ts');\n",
    "const Native = (async () => {}).constructor; new Native('return import(\\\"./owners/schema.ts\\\")');\n",
    "process.dlopen(module, './owners/schema.node');\n",
    "process.env.NODE_OPTIONS = '--import=./owners/crypto.ts';\n",
    "const inherited = process.env; Object.assign(inherited, { NODE_OPTIONS: '--import=./owners/crypto.ts' });\n",
    "database.loadExtension('./owners/schema.node');\n",
    "import { DatabaseSync as D } from 'node:sqlite'; const Open = D; new Open(':memory:', { allowExtension: true });\n",
    "import Better from 'better-sqlite3'; const Open = Better; new Open(':memory:', { nativeBinding: './owners/schema.node' });\n",
  ]) {
    withFixtureSource({ "forbidden.ts": source }, (root) => {
      assert.throws(
        () => auditFixtureLoaderSurface(root),
        /forbidden loader surface/u,
      );
    });
  }
});

test("S0-07 independently seals non-product sources and closes production reachability", () => {
  assert.deepEqual(Object.keys(AUDITED_NON_PRODUCT_SOURCE_HASHES).sort(), [
    "platform/registry-admin-policy-v12-dev-preview.ts",
    "platform/registry-model-only-message-preview-v12.ts",
    "registry-web-message-service.ts",
    "web.ts",
  ]);
  assert.equal(
    NON_PRODUCT_SOURCE_HASHES["gate-2-permission-grpc-tls.ts"],
    "22a904adb171d85f9d738e58095675890d9289d28a4b893441a8e7f93da51eaf",
  );
  assertExactHashes(SOURCE_ROOT, NON_PRODUCT_SOURCE_HASHES);
  assertExactHashes(SOURCE_ROOT, AUDITED_NON_PRODUCT_SOURCE_HASHES);
  for (const relativePath of Object.keys(AUDITED_NON_PRODUCT_SOURCE_HASHES)) {
    assert.equal(isProductionSource(relativePath), false, `${relativePath} must not receive product authority`);
    assert.equal(isLoaderAuditedSource(relativePath), true, `${relativePath} must remain loader audited`);
  }
  assert.equal(isProductionSource("gate-2-permission-grpc-tls.ts"), false);
  assert.equal(isLoaderAuditedSource("gate-2-permission-grpc-tls.ts"), false);

  assertNoSealedSourceAliases(SOURCE_ROOT, Object.keys(ALL_NON_PRODUCT_SOURCE_HASHES));
  const closures = everyEntryClosures(SOURCE_ROOT);
  assertNonProductAndTestReachability(
    SOURCE_ROOT,
    closures,
    Object.keys(ALL_NON_PRODUCT_SOURCE_HASHES),
  );
  assertFleetTestSupportReachability(closures);
});

test("S0-07 RED controls reject direct, transitive, omitted-root, byte and alias escapes", () => {
  for (const target of Object.keys(AUDITED_NON_PRODUCT_SOURCE_HASHES)) {
    const directSpecifier = `./${target}`;
    withFixtureSource({
      [target]: "export const sealed = true;\n",
      "product.ts": `import { sealed } from ${JSON.stringify(directSpecifier)}; export const value = sealed;\n`,
    }, (root) => {
      assert.throws(
        () => assertNonProductAndTestReachability(root, everyEntryClosures(root), [target]),
        /reaches non-product/u,
        `direct reachability fixture must reject ${target}`,
      );
    });

    withFixtureSource({
      [target]: "export const sealed = true;\n",
      "bridge.ts": `import { sealed } from ${JSON.stringify(directSpecifier)}; export const bridge = sealed;\n`,
      "product.ts": "import { bridge } from './bridge.ts'; export const value = bridge;\n",
    }, (root) => {
      assert.throws(
        () => assertNonProductAndTestReachability(root, everyEntryClosures(root), [target]),
        /reaches non-product/u,
        `transitive reachability fixture must reject ${target}`,
      );
    });
  }

  withFixtureSource({
    "platform/preview.ts": "export const sealed = true;\n",
    "web.ts": "import { sealed } from './platform/preview.ts'; export const value = sealed;\n",
  }, (root) => {
    assert.throws(
      () => assertNonProductAndTestReachability(
        root,
        everyEntryClosures(root),
        ["platform/preview.ts"],
      ),
      /web\.ts reaches non-product platform\/preview\.ts/u,
    );
  });

  withFixtureSource({ "sealed.ts": "export const sealed = true;\n" }, (root) => {
    const expected = { "sealed.ts": sha256Bytes(fs.readFileSync(path.join(root, "sealed.ts"))) };
    fs.appendFileSync(path.join(root, "sealed.ts"), "// changed\n");
    assert.throws(() => assertExactHashes(root, expected), /byte seal changed/u);
  });

  withFixtureSource({ "sealed.ts": "export const sealed = true;\n" }, (root) => {
    fs.symlinkSync(path.join(root, "sealed.ts"), path.join(root, "sealed-alias.mts"));
    assert.throws(
      () => assertNoSealedSourceAliases(root, ["sealed.ts"]),
      /source file identity alias/u,
    );
  });

  withFixtureSource({
    "platform/node_modules/owner-escape.ts": "export const escaped = true;\n",
  }, (root) => {
    assert.throws(() => sourceFiles(root), /unexpected source node_modules path/u);
  });
});

test("S0-07 audited previews remain in loader and bare-package semantic audits", () => {
  const auditedPreview = (relativePath: string): boolean =>
    Object.hasOwn(AUDITED_NON_PRODUCT_SOURCE_HASHES, relativePath);
  auditLoaderSurface(SOURCE_ROOT, { include: auditedPreview });
  auditBarePackages(SOURCE_ROOT, RUNTIME_ROOT, auditedPreview);

  withFixtureSource({
    "audited.ts": "import { Worker } from 'node:worker_threads'; new Worker('./worker.ts');\n",
  }, (root) => {
    assert.throws(
      () => auditLoaderSurface(root, { include: (relativePath) => relativePath === "audited.ts" }),
      /forbidden loader surface/u,
    );
  });

  withFixtureSource({ "audited.ts": "import 'not-an-accepted-runtime-package';\n" }, (root) => {
    fs.mkdirSync(path.join(root, "node_modules"));
    assert.throws(
      () => auditBarePackages(root, root, (relativePath) => relativePath === "audited.ts"),
      /unlisted production package/u,
    );
  });

  withFixtureSource({
    "loader-exempt.ts": "import { Worker } from 'node:worker_threads'; new Worker('./worker.ts');\n",
  }, (root) => {
    assert.doesNotThrow(() => auditLoaderSurface(root, { include: () => false }));
    assert.throws(
      () => auditLoaderSurface(root, { include: (relativePath) => relativePath === "loader-exempt.ts" }),
      /forbidden loader surface/u,
    );
  });
});

test("the trusted parent environment and importer-relative package resolution are load-bearing", () => {
  assertTrustedParentEnvironment(process.env);
  for (const key of FORBIDDEN_PARENT_ENV_KEYS) {
    const hostile = Object.assign(Object.create(null) as Record<string, string>, { [key]: "" });
    assert.throws(
      () => assertTrustedParentEnvironment(hostile),
      new RegExp(`forbidden parent environment key ${key}`, "u"),
    );
  }
  assert.equal(
    process.execArgv.includes("--experimental-import-meta-resolve"),
    true,
    "the owner gate requires importer-relative import.meta.resolve",
  );

  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "decision-54-importer-resolution-"));
  try {
    const importers = ["a", "b"].map((name) => {
      const importerRoot = path.join(temporary, name);
      const packageRoot = path.join(importerRoot, "node_modules", "decision-54-resolution-control");
      fs.mkdirSync(packageRoot, { recursive: true });
      fs.writeFileSync(path.join(importerRoot, "entry.mjs"), "export {};\n", { flag: "wx" });
      fs.writeFileSync(
        path.join(packageRoot, "package.json"),
        JSON.stringify({ name: "decision-54-resolution-control", type: "module", exports: "./index.js" }),
        { encoding: "utf8", flag: "wx" },
      );
      fs.writeFileSync(path.join(packageRoot, "index.js"), `export default ${JSON.stringify(name)};\n`, {
        encoding: "utf8",
        flag: "wx",
      });
      return path.join(importerRoot, "entry.mjs");
    });
    const firstImporter = importers[0]!;
    const secondImporter = importers[1]!;
    const first = import.meta.resolve(
      "decision-54-resolution-control",
      pathToFileURL(firstImporter).href,
    );
    const second = import.meta.resolve(
      "decision-54-resolution-control",
      pathToFileURL(secondImporter).href,
    );
    assert.notEqual(first, second, "the supplied importer must select the package instance");
    assert.equal(fileURLToPath(first).includes(`${path.sep}a${path.sep}`), true);
    assert.equal(fileURLToPath(second).includes(`${path.sep}b${path.sep}`), true);
  } finally {
    fs.rmSync(temporary, { recursive: true });
  }
});

test("Decision #54 package roots, categories, and versions fail closed", () => {
  assert.deepEqual(packageCategory(RESPONSES_PROVIDER_SOURCE, "openai"), {
    field: "dependencies",
    label: "server provider",
  });
  assert.deepEqual(packageCategory("registry-web-app/src/app.tsx", "react"), {
    field: "dependencies",
    label: "browser runtime",
  });
  assert.deepEqual(packageCategory("registry-web-app/vite.config.ts", "vite"), {
    field: "devDependencies",
    label: "browser build",
  });
  assert.throws(
    () => packageCategory("other.ts", "openai"),
    /server provider package openai is forbidden/u,
  );
  assert.throws(
    () => packageCategory("other.ts", "react"),
    /browser runtime package react is forbidden/u,
  );
  assert.throws(
    () => packageCategory("registry-web-app/src/app.tsx", "react/jsx-runtime"),
    /accepted only from the real browser build inventory/u,
  );
  assert.throws(
    () => packageCategory("registry-web-app/src/app.tsx", "vite"),
    /browser build package vite is forbidden/u,
  );
  assert.throws(
    () => packageCategory("registry-web-app/src/app.tsx", "@assistant-ui/react/adjacent"),
    /unlisted production package/u,
  );

  const resolutionRoot = fs.mkdtempSync(path.join(os.tmpdir(), "decision-54-two-root-"));
  try {
    const sourceRoot = path.join(resolutionRoot, "src");
    const runtimeInstalled = path.join(resolutionRoot, "node_modules");
    const webRoot = path.join(sourceRoot, "registry-web-app");
    const webSource = path.join(webRoot, "src");
    const webInstalled = path.join(webRoot, "node_modules");
    fs.mkdirSync(webSource, { recursive: true });
    fs.mkdirSync(runtimeInstalled);
    fs.mkdirSync(webInstalled);

    writeResolutionControlPackage(webInstalled, "web-control");
    fs.writeFileSync(path.join(webSource, "nested.mjs"), "import 'web-control';\n", { flag: "wx" });
    assert.doesNotThrow(() => auditAllBareSpecifierResolution(sourceRoot, resolutionRoot));
    const nestedBoundaries = [
      fixtureBoundary(resolutionRoot, {}, { packages: { "": {} } }),
      fixtureBoundary(webRoot, { dependencies: { "web-control": "1.0.0" } }, {
        packages: {
          "": { dependencies: { "web-control": "1.0.0" } },
          "node_modules/web-control": { version: "1.0.0" },
        },
      }),
    ];
    const nestedResolution = resolvedPackage(
      path.join(webSource, "nested.mjs"),
      "web-control",
      sourceRoot,
      nestedBoundaries,
    );
    assert.equal(nestedResolution.boundary.packageRoot, webRoot);
    assert.doesNotThrow(() => assertManifestLockInstalledPackage(
      nestedResolution.boundary,
      "web-control",
      "dependencies",
      nestedResolution.realPath,
    ));

    fs.rmSync(path.join(webSource, "nested.mjs"));
    fs.rmSync(webInstalled, { recursive: true });
    assert.equal(fs.existsSync(webInstalled), false, "fallback control requires no Web installed tree");
    writeResolutionControlPackage(runtimeInstalled, "runtime-control");
    fs.writeFileSync(path.join(webSource, "fallback.mjs"), "import 'runtime-control';\n", { flag: "wx" });
    assert.doesNotThrow(() => auditAllBareSpecifierResolution(sourceRoot, resolutionRoot));
    const fallbackBoundaries = [
      fixtureBoundary(resolutionRoot, { dependencies: { "runtime-control": "1.0.0" } }, {
        packages: {
          "": { dependencies: { "runtime-control": "1.0.0" } },
          "node_modules/runtime-control": { version: "1.0.0" },
        },
      }),
      fixtureBoundary(webRoot, {}, { packages: { "": {} } }),
    ];
    const fallbackResolution = resolvedPackage(
      path.join(webSource, "fallback.mjs"),
      "runtime-control",
      sourceRoot,
      fallbackBoundaries,
    );
    assert.equal(fallbackResolution.boundary.packageRoot, resolutionRoot);
    assert.doesNotThrow(() => assertManifestLockInstalledPackage(
      fallbackResolution.boundary,
      "runtime-control",
      "dependencies",
      fallbackResolution.realPath,
    ));

    writeResolutionControlPackage(webInstalled, "web-only-control");
    fs.writeFileSync(path.join(sourceRoot, "server.mjs"), "import 'web-only-control';\n", { flag: "wx" });
    assert.throws(
      () => auditAllBareSpecifierResolution(sourceRoot, resolutionRoot),
      /Cannot find package 'web-only-control'/u,
    );
    fs.rmSync(path.join(sourceRoot, "server.mjs"));

    const nestedRoot = path.join(sourceRoot, "nested/node_modules");
    writeResolutionControlPackage(nestedRoot, "self-trusting-control");
    fs.writeFileSync(
      path.join(sourceRoot, "nested/entry.mjs"),
      "import 'self-trusting-control';\n",
      { flag: "wx" },
    );
    assert.throws(
      () => auditAllBareSpecifierResolution(sourceRoot, resolutionRoot),
      /unexpected source node_modules path/u,
    );
    fs.rmSync(path.join(sourceRoot, "nested"), { recursive: true });

    const escaped = path.join(resolutionRoot, "escaped-web-package");
    writeResolutionControlPackage(escaped, "escaped-control");
    fs.symlinkSync(
      path.join(escaped, "escaped-control"),
      path.join(webInstalled, "escaped-control"),
      "dir",
    );
    fs.writeFileSync(path.join(webSource, "escaped.mjs"), "import 'escaped-control';\n", { flag: "wx" });
    assert.throws(
      () => auditAllBareSpecifierResolution(sourceRoot, resolutionRoot),
      /escapes installed node_modules permitted roots/u,
    );
  } finally {
    fs.rmSync(resolutionRoot, { force: true, recursive: true });
  }

  const exactShared = (request: string, lockedVersion: string): PackageJsonDocument => ({
    dependencies: { react: request },
    packages: {
      "": { dependencies: { react: request } },
      "node_modules/react": { version: lockedVersion },
    },
  });
  const syntheticRoot = path.join(os.tmpdir(), "decision-54-synthetic-root");
  assert.doesNotThrow(() => assertCrossRootSharedDirectVersions([
    fixtureBoundary(path.join(syntheticRoot, "runtime"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
    fixtureBoundary(path.join(syntheticRoot, "web"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
  ]));
  assert.throws(() => assertCrossRootSharedDirectVersions([
    fixtureBoundary(path.join(syntheticRoot, "runtime"), exactShared("^19.2.8", "19.2.8"), exactShared("^19.2.8", "19.2.8")),
    fixtureBoundary(path.join(syntheticRoot, "web"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
  ]), /must be one exact non-range version/u);
  assert.throws(() => assertCrossRootSharedDirectVersions([
    fixtureBoundary(path.join(syntheticRoot, "runtime"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
    fixtureBoundary(path.join(syntheticRoot, "web"), exactShared("19.2.9", "19.2.9"), exactShared("19.2.9", "19.2.9")),
  ]), /cross-root request mismatch/u);
  assert.throws(() => assertCrossRootSharedDirectVersions([
    fixtureBoundary(path.join(syntheticRoot, "runtime"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.9", "19.2.8")),
    fixtureBoundary(path.join(syntheticRoot, "web"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
  ]), /runtime manifest\/lock request mismatch/u);
  assert.throws(() => assertCrossRootSharedDirectVersions([
    fixtureBoundary(path.join(syntheticRoot, "runtime"), exactShared("19.2.8", "19.2.8"), exactShared("19.2.8", "19.2.8")),
    fixtureBoundary(path.join(syntheticRoot, "web"), exactShared("19.2.8", "19.2.9"), exactShared("19.2.8", "19.2.9")),
  ]), /cross-root installed lock mismatch/u);

  const installedRoot = fs.mkdtempSync(path.join(os.tmpdir(), "decision-54-installed-version-"));
  try {
    const packageRoot = path.join(installedRoot, "node_modules/demo");
    fs.mkdirSync(packageRoot, { recursive: true });
    fs.writeFileSync(path.join(packageRoot, "package.json"), JSON.stringify({ name: "demo", version: "1.0.0" }), { flag: "wx" });
    fs.writeFileSync(path.join(packageRoot, "index.js"), "export {};\n", { flag: "wx" });
    const boundary = fixtureBoundary(installedRoot, {
      dependencies: { demo: "1.0.0" },
    }, {
      packages: {
        "": { dependencies: { demo: "1.0.0" } },
        "node_modules/demo": { version: "1.0.1" },
      },
    });
    assert.throws(
      () => assertManifestLockInstalledPackage(
        boundary,
        "demo",
        "dependencies",
        fs.realpathSync.native(path.join(packageRoot, "index.js")),
      ),
      /installed\/lock version mismatch/u,
    );
  } finally {
    fs.rmSync(installedRoot, { force: true, recursive: true });
  }

  const sharedEscapeRoot = fs.mkdtempSync(path.join(os.tmpdir(), "decision-54-shared-escape-"));
  try {
    const runtimeRoot = path.join(sharedEscapeRoot, "runtime");
    const webRoot = path.join(sharedEscapeRoot, "web");
    const escapedPackageRoot = path.join(sharedEscapeRoot, "escaped/demo");
    fs.mkdirSync(path.join(runtimeRoot, "node_modules"), { recursive: true });
    fs.mkdirSync(path.join(webRoot, "node_modules/demo"), { recursive: true });
    fs.mkdirSync(escapedPackageRoot, { recursive: true });
    for (const packageRoot of [escapedPackageRoot, path.join(webRoot, "node_modules/demo")]) {
      fs.writeFileSync(
        path.join(packageRoot, "package.json"),
        JSON.stringify({ name: "demo", version: "1.0.0" }),
        { flag: "wx" },
      );
    }
    fs.symlinkSync(escapedPackageRoot, path.join(runtimeRoot, "node_modules/demo"), "dir");
    const exactDemo: PackageJsonDocument = {
      dependencies: { demo: "1.0.0" },
      packages: {
        "": { dependencies: { demo: "1.0.0" } },
        "node_modules/demo": { version: "1.0.0" },
      },
    };
    assert.throws(
      () => assertCrossRootSharedInstalledVersions([
        fixtureBoundary(runtimeRoot, exactDemo, exactDemo),
        fixtureBoundary(webRoot, exactDemo, exactDemo),
      ]),
      /demo shared package root escapes its installed root/u,
    );
  } finally {
    fs.rmSync(sharedEscapeRoot, { force: true, recursive: true });
  }
});

test("Decision #54 has exclusive every-entry crypto/schema ownership", () => {
  assertTrustedParentEnvironment(process.env);
  assertAliasConfigurationClosed();
  auditAllBareSpecifierResolution(SOURCE_ROOT, RUNTIME_ROOT);
  auditProductionBarePackages();
  auditBrowserBuildInventory();
  assertNoSealedSourceAliases(SOURCE_ROOT, Object.keys(ALL_NON_PRODUCT_SOURCE_HASHES));
  const closures = everyEntryClosures(SOURCE_ROOT);
  const replacementRelative = sourceRelative(SOURCE_ROOT, THIS_FILE);
  auditFixtureOwnerClosures(SOURCE_ROOT, {
    cryptoOwner: "platform/identity-ingress-crypto-v2.ts",
    schemaOwner: "platform/registry-identity-ingress-v12-schema.ts",
    historicalOwners: ["platform/registry-v7-core-schema.ts", "platform/registry.ts"],
    allowedCryptoImporters: ["platform/identity-ingress-crypto-v2.test.ts"],
    allowedSchemaImporters: [
      "platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
      "platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
      "platform/registry-admin-policy-v12-dev-preview.test.ts",
      "platform/registry-admin-policy-v12-dev-preview.ts",
      "platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
      "platform/registry-admin-policy-v12-kernel.test.ts",
      "platform/registry-admin-policy-v12-local-kernel.ts",
      "platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
      "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
      "platform/registry-admin-policy-v12-mainline-test-support.ts",
      "platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
      "platform/registry-admin-policy-v12-production-assembly.test.ts",
      "platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
      "platform/registry-admin-policy-v12-production-runtime.test.ts",
      "platform/registry-admin-policy-v12-publication-contribution.test.ts",
      "platform/registry-admin-policy-v12-publication-contribution.ts",
      "platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
      "platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
      "platform/registry-agent-assets-v12-operations.test.ts",
      "platform/registry-agent-configuration-v12-operations.test.ts",
      "platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
      "platform/registry-identity-ingress-v12-schema.test.ts",
      "platform/registry-operations-cross-guards-v12-schema.test.ts",
      "registry-web-message-service.test.ts",
      "registry-web-message-service.ts",
      "registry-web-server.test.ts",
      replacementRelative,
      "web.ts",
    ],
    allowedMixedImporters: [replacementRelative],
  }, closures);
  assertNonProductAndTestReachability(
    SOURCE_ROOT,
    closures,
    Object.keys(ALL_NON_PRODUCT_SOURCE_HASHES),
  );
  assertFleetTestSupportReachability(closures);

  assert.deepEqual(directImporters(IDENTITY_INGRESS_CRYPTO), [
    "platform/identity-ingress-crypto-v2.test.ts",
  ]);
  assert.deepEqual(directImporters(IDENTITY_INGRESS_SCHEMA), [
    "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.ts",
    "platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
    "platform/registry-identity-ingress-v12-schema.test.ts",
    "platform/registry-operations-cross-guards-v12-schema.test.ts",
    replacementRelative,
  ].sort());

  for (const owner of [IDENTITY_INGRESS_CRYPTO, IDENTITY_INGRESS_SCHEMA]) {
    const relativePath = sourceRelative(SOURCE_ROOT, owner);
    const closure = closures.get(relativePath);
    if (closure === undefined) throw new Error(`${relativePath} must be an audited entry`);
    assert.equal(closure.ownership.has(fileIdentity(owner)), true);
    assert.equal(closure.properDependencies.has(fileIdentity(owner)), false);
  }
  const authorityClosure = closures.get("control-plane-authority.ts");
  if (authorityClosure === undefined) throw new Error("control-plane-authority.ts must be audited");
  assert.equal(authorityClosure.ownership.has(fileIdentity(IDENTITY_INGRESS_SCHEMA)), false);
});

test("Decision #54 closes loader TCB bytes and raw authority signatures", () => {
  assertTrustedParentEnvironment(process.env);
  assertExactHashes(SOURCE_ROOT, PRODUCTION_LOADER_TCB_HASHES);
  assertExactHashes(SOURCE_ROOT, NON_PRODUCT_SOURCE_HASHES);
  assertExactHashes(SOURCE_ROOT, AUDITED_NON_PRODUCT_SOURCE_HASHES);
  auditLoaderSurface(SOURCE_ROOT, {
    include: isLoaderAuditedSource,
    permittedChildProcessHashes: PRODUCTION_LOADER_TCB_HASHES,
    permittedFunctionAnchors: { "manifest-check.ts": MANIFEST_FUNCTION_ANCHOR },
  });

  const ui = fs.readFileSync(path.join(SOURCE_ROOT, "ui.html"), "utf8");
  const escapingExpression = /const ESC = \{[^}]*\};\s*const esc = [^;]*;/u.exec(ui)?.[0];
  if (escapingExpression === undefined) throw new Error("ui.html ESC/esc expression must remain extractable");
  assert.equal(Buffer.byteLength(escapingExpression, "utf8"), 149);
  assert.equal(
    sha256Bytes(escapingExpression),
    "13b2b7911c81246e6fa9e4994402beaac1025ad16c8de12a69c5737228446140",
  );
  assert.doesNotMatch(escapingExpression, /\b(?:import|require|module|Worker|Function)\b/u);

  const ddlSignature = ["CREATE TABLE platform_actor_", "identities"].join("");
  const cryptoOwner = "platform/identity-ingress-crypto-v2.ts";
  auditRawAuthoritySignatures(SOURCE_ROOT, [
    {
      signature: ddlSignature,
      allowedProductionPaths: [
        "platform/registry-identity-ingress-v12-schema.ts",
        "platform/registry-v7-core-schema.ts",
        "platform/registry.ts",
      ],
    },
    ...[
      ["agent-platform/identity-ingress-key-", "schedule/v2"].join(""),
      ["agent-platform/identity-ingress-key-verifier-", "key/v2"].join(""),
      ["agent-platform/provider-subject-lookup-", "key/v2"].join(""),
      ["agent-platform/web-auth-session-token-", "key/v2"].join(""),
      ["agent-platform/web-auth-session-csrf-", "key/v2"].join(""),
      ["createIdentityIngress", "CryptoV2"].join(""),
    ].map((signature) => ({ signature, allowedProductionPaths: [cryptoOwner] })),
  ]);
});

test("the parser handles adversarial TSX dependency syntax, path aliases, and file identity", () => {
  assert.deepEqual(literalImportSpecifiersFromSource(`
    0; import{x}from"./inline.js";
    import"./side-effect.js"
    import "./escaped-\\u0076alue.js"
    import "./continued-\\
value.js"
    import("./dynamic.js");
    const required = require("./required.js");
    import assigned = require("./assigned.js");
    /* import "./comment.js" */
    const ignored = <div data-note={'import "./template.js"'} />;
  `, path.join(SOURCE_ROOT, "scanner-control.tsx")), [
    "./inline.js",
    "./side-effect.js",
    "./escaped-value.js",
    "./continued-value.js",
    "./dynamic.js",
    "./required.js",
    "./assigned.js",
  ]);
  assert.equal(resolvesTo(
    path.join(path.dirname(CONFIGURATION_C), "consumer.ts"),
    "./registry-configuration-c-v12-schema.js",
    CONFIGURATION_C,
  ), true);
  assert.equal(resolvesTo(
    path.join(path.dirname(CONFIGURATION_C), "consumer.ts"),
    "./registry-configuration-c-v12-%73chema.ts",
    CONFIGURATION_C,
  ), true);
  assert.equal(resolvesTo(
    path.join(path.dirname(CONFIGURATION_C), "consumer.ts"),
    pathToFileURL(CONFIGURATION_C).href,
    CONFIGURATION_C,
  ), true);
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "registry-generation-owner-"));
  try {
    const target = path.join(temporary, "target.ts");
    const hardlink = path.join(temporary, "hardlink.ts");
    const symlink = path.join(temporary, "symlink.ts");
    fs.writeFileSync(target, "export {};\n", { encoding: "utf8", flag: "wx" });
    fs.linkSync(target, hardlink);
    fs.symlinkSync(target, symlink);
    assert.equal(resolvesTo(path.join(temporary, "consumer.ts"), "./hardlink.ts", target), true);
    assert.equal(resolvesTo(path.join(temporary, "consumer.ts"), "./symlink.ts", target), true);

    const sourceRoot = path.join(temporary, "src");
    const escapedPackage = path.join(temporary, "escaped-package");
    const installedPackages = path.join(temporary, "node_modules");
    fs.mkdirSync(sourceRoot);
    fs.mkdirSync(escapedPackage);
    fs.mkdirSync(installedPackages);
    fs.writeFileSync(path.join(sourceRoot, "consumer.ts"), "import 'escaped-owner';\n", { flag: "wx" });
    fs.writeFileSync(
      path.join(escapedPackage, "package.json"),
      JSON.stringify({ name: "escaped-owner", type: "module", exports: "./index.js" }),
      { encoding: "utf8", flag: "wx" },
    );
    fs.writeFileSync(path.join(escapedPackage, "index.js"), "export {};\n", { flag: "wx" });
    fs.symlinkSync(escapedPackage, path.join(installedPackages, "escaped-owner"), "dir");
    assert.throws(
      () => auditAllBareSpecifierResolution(sourceRoot, temporary),
      /escapes installed node_modules/u,
    );
  } finally {
    fs.rmSync(temporary, { recursive: true });
  }
});

test("root alias configuration and the current node:module importers are frozen", () => {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON, "utf8")) as Record<string, unknown>;
  assert.equal(packageJson.imports, undefined);
  assert.equal(packageJson.exports, undefined);
  const tsconfig = JSON.parse(fs.readFileSync(TSCONFIG_JSON, "utf8")) as {
    readonly compilerOptions?: Readonly<Record<string, unknown>>;
  };
  assert.equal(tsconfig.compilerOptions?.baseUrl, undefined);
  assert.equal(tsconfig.compilerOptions?.paths, undefined);
  const nodeModuleUsers = sourceFiles(SOURCE_ROOT)
    .filter((filePath) => literalImportSpecifiers(filePath).includes("node:module"))
    .map((filePath) => path.relative(SOURCE_ROOT, filePath).split(path.sep).join("/"))
    .sort();
  assert.deepEqual(nodeModuleUsers, [
    "control-plane-authority.test.ts",
    "gate-2-permission-grpc-tls.ts",
    ["platform/control-plane-publication", "bootstrap.test.ts"].join("-"),
    "platform/identity-ingress-crypto-v2.test.ts",
    "platform/sqlite-control-plane-roles.test.ts",
  ]);
});

test("the current esbuild-resolved dependency snapshot keeps the two Registry generations separate", () => {
  const thisRelative = path.relative(SOURCE_ROOT, THIS_FILE).split(path.sep).join("/");
  assert.deepEqual(directImporters(LEGACY_CORE), [
    "platform/registry-v7-core-schema-cross-driver.test.ts",
    "platform/registry-v7-core-schema.test.ts",
    thisRelative,
  ].sort());
  assert.deepEqual(directImporters(CONFIGURATION_C), [
    "platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "platform/registry-admin-policy-v12-publication-contribution.ts",
    "platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    "platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
    "platform/registry-configuration-c-v12-schema.test.ts",
    "platform/registry-operations-cross-guards-v12-schema.test.ts",
    thisRelative,
  ].sort());

  const both = sourceFiles(SOURCE_ROOT)
    .filter((filePath) => {
      const specifiers = literalImportSpecifiers(filePath);
      return specifiers.some((specifier) => resolvesTo(filePath, specifier, LEGACY_CORE)) &&
        specifiers.some((specifier) => resolvesTo(filePath, specifier, CONFIGURATION_C));
    })
    .map((filePath) => path.relative(SOURCE_ROOT, filePath).split(path.sep).join("/"));
  assert.deepEqual(both, [thisRelative]);

  for (const filePath of sourceFiles(SOURCE_ROOT)) {
    const direct = literalImportSpecifiers(filePath);
    const importsEither = direct.some((specifier) =>
      resolvesTo(filePath, specifier, LEGACY_CORE) ||
      resolvesTo(filePath, specifier, CONFIGURATION_C));
    if (!importsEither || filePath === THIS_FILE) continue;
    const inputs = bundledInputFiles(filePath);
    const ownsLegacy = inputs.some((input) => resolvesTo(filePath, pathToFileURL(input).href, LEGACY_CORE));
    const ownsReplacement = inputs.some((input) => resolvesTo(filePath, pathToFileURL(input).href, CONFIGURATION_C));
    assert.equal(ownsLegacy && ownsReplacement, false, `${filePath} bundles both Registry generations`);
  }
});

for (const [name, fragments, firstCount, failureCount, conflictName] of [
  ["historical core then configuration-C replacement", [
    REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
    REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
  ], 76, 76, "platform_agent_config_asset_refs"],
  ["configuration-C replacement then historical core", [
    REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
    REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
  ], 10, 12, "platform_agent_config_versions"],
] as const satisfies readonly (
  readonly [string, readonly Fragment[], number, number, string]
)[]) {
  for (const [driverName, createDatabase] of [
    ["better-sqlite3", betterDatabase],
    ["node:sqlite", nodeDatabase],
  ] as const) {
    test(`${driverName}: ${name} fails at the exact duplicate object and rollback leaves zero main objects`, () => {
      const database = createDatabase();
      try {
        database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; BEGIN IMMEDIATE;");
        fragments[0].install(mutationFacade(database));
        assert.equal(applicationObjects(database).length, firstCount);
        assert.throws(
          () => fragments[1].install(mutationFacade(database)),
          new RegExp(`${conflictName} already exists`, "iu"),
        );
        assert.equal(database.isInTransaction(), true, "the rejected composition must keep the outer transaction active");
        assert.equal(applicationObjects(database).length, failureCount);
        database.exec("ROLLBACK");
        assert.deepEqual(applicationObjects(database), []);
      } finally {
        if (database.isInTransaction()) database.exec("ROLLBACK");
        database.close();
      }
    });
  }
}

for (const [name, fragments, firstCount, firstTupleHash, failureCount, failureTupleHash] of [
  ["historical identity then final-v12 identity", [
    REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
    REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  ], 76, "b8736dba7f648215104c51eef4d275bab9d0925a4957a9dcae49d730b47e25c6",
  77, "3b28bf27cdd86e4cc4b988c579d01b68ecd9152b6e42184dedc464ec1edd8e74"],
  ["final-v12 identity then historical identity", [
    REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
    REGISTRY_V7_CORE_SCHEMA_FRAGMENT,
  ], 18, "ec43fdae4633465f1360f89cc4b2f91a1b2020c788444e0d99376b44d94fe571",
  27, "fc559fa42a457b5bb00191eaf9edfe6dd664dcbe500b0d45e4bd98dd6795e312"],
] as const satisfies readonly (
  readonly [string, readonly Fragment[], number, string, number, string]
)[]) {
  for (const [driverName, createDatabase] of [
    ["better-sqlite3", betterDatabase],
    ["node:sqlite", nodeDatabase],
  ] as const) {
    for (const recursiveTriggers of ["OFF", "ON"] as const) {
      test(`${driverName} recursive_triggers=${recursiveTriggers}: ${name} fails at the exact identity table`, () => {
        const database = createDatabase();
        try {
          database.exec(
            `PRAGMA foreign_keys = ON;
             PRAGMA ignore_check_constraints = OFF;
             PRAGMA defer_foreign_keys = OFF;
             PRAGMA recursive_triggers = ${recursiveTriggers};
             BEGIN IMMEDIATE;`,
          );
          fragments[0].install(mutationFacade(database));
          assert.equal(applicationObjects(database).length, firstCount);
          assert.equal(applicationObjectTupleHash(database), firstTupleHash);
          let failure: unknown;
          try {
            fragments[1].install(mutationFacade(database));
          } catch (error) {
            failure = error;
          }
          assert.equal(failure instanceof Error, true, "mixed generations must reject");
          assert.equal((failure as Error).message, "table platform_actor_identities already exists");
          assert.equal(database.isInTransaction(), true, "rejection must retain the caller transaction");
          assert.equal(applicationObjects(database).length, failureCount);
          assert.equal(applicationObjectTupleHash(database), failureTupleHash);
          database.exec("ROLLBACK");
          assert.deepEqual(applicationObjects(database), []);
        } finally {
          if (database.isInTransaction()) database.exec("ROLLBACK");
          database.close();
        }
      });
    }
  }
}
