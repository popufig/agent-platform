import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { build, buildSync, type BuildOptions, type BuildResult } from "esbuild";
import * as ts from "typescript/unstable/ast";
import { API as TypeScriptApi } from "typescript/unstable/sync";

import * as codecSurface from "./registry-configuration-v2.ts";
import {
  RegistryConfigurationV2Error,
  canonicalAgentConfigurationV2,
  canonicalResolvedAgentConfigurationV2,
  parseCanonicalResolvedAgentConfigurationV2,
  type CanonicalAgentConfigurationV2,
  type RegistryConfigurationV2ErrorCode,
  type RegistryConfigurationV2Reference,
} from "./registry-configuration-v2.ts";

const CONFIGURATION_DOMAIN = "agent-platform/agent-configuration/v2";
const RESOLVED_DOMAIN = "agent-platform/resolved-agent-configuration/v2";
const TOOL_A = "tmv_AAAAAAAAAAAAAAAAAAAAAA";
const TOOL_C = "tmv_CCCCCCCCCCCCCCCCCCCCCC";
const SKILL_B = "skv_BBBBBBBBBBBBBBBBBBBBBB";
const NONE_POLICY = Object.freeze({
  agentInvocation: "none" as const,
  credentialProjection: "none" as const,
  privilegedExternalEffects: "none" as const,
  tenantNetworkEgress: "none" as const,
});

const SOURCE_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RUNTIME_ROOT = path.dirname(SOURCE_ROOT);
const CODEC_SOURCE = path.join(SOURCE_ROOT, "platform/registry-configuration-v2.ts");
const WEB_MESSAGE_SOURCE = path.join(SOURCE_ROOT, "registry-web-message-service.ts");
const WEB_INSTALLED_ROOT = path.join(SOURCE_ROOT, "registry-web-app/node_modules");
const GATE_2_NON_PRODUCT_LOADER = path.join(SOURCE_ROOT, "gate-2-permission-grpc-tls.ts");
const GATE_2_NON_PRODUCT_LOADER_SHA256 =
  "22a904adb171d85f9d738e58095675890d9289d28a4b893441a8e7f93da51eaf";
const RUNTIME_TSCONFIG = path.join(RUNTIME_ROOT, "tsconfig.json");

type ModuleAcquisitionForm =
  | "import"
  | "export"
  | "import-equals"
  | "dynamic-import"
  | "require"
  | "import-type";

interface ModuleAcquisition {
  readonly form: ModuleAcquisitionForm;
  readonly importer: string;
  readonly specifier: string;
  readonly imported: string;
  readonly local: string;
  readonly typeOnly: boolean;
}

function normalizedRelative(root: string, filePath: string): string {
  return path.relative(root, filePath).split(path.sep).join("/");
}

function pathInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== "..");
}

function fileIdentity(filePath: string): string {
  const realPath = fs.realpathSync.native(filePath);
  const stat = fs.statSync(realPath);
  return `${stat.dev}:${stat.ino}`;
}

function sha256File(filePath: string): string {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function assertImporterAwareImportMetaResolve(): void {
  const syntheticParent = pathToFileURL(path.join(RUNTIME_ROOT, "s0-05-parent-probe.mjs")).href;
  assert.equal(
    import.meta.resolve("./package.json", syntheticParent),
    pathToFileURL(path.join(RUNTIME_ROOT, "package.json")).href,
    "the registry-configuration-v2 gate requires importer-aware import.meta.resolve",
  );
}

function isTestSource(root: string, filePath: string): boolean {
  return /(?:^|\/)[^/]+\.test\.[cm]?[jt]sx?$/u.test(normalizedRelative(root, filePath));
}

function identityAwareSourceFiles(
  root: string,
  installedRoots: readonly string[],
): readonly string[] {
  const realRoot = fs.realpathSync.native(root);
  const lexicalInstalledRoots = installedRoots.map((installedRoot) => path.resolve(installedRoot));
  const realInstalledRoots = installedRoots
    .filter((installedRoot) => fs.existsSync(installedRoot))
    .map((installedRoot) => fs.realpathSync.native(installedRoot));
  const directoryByIdentity = new Map<string, string>();
  const fileByIdentity = new Map<string, string>();
  const files: string[] = [];
  const visit = (directory: string): void => {
    const directoryIdentity = fileIdentity(directory);
    const existingDirectory = directoryByIdentity.get(directoryIdentity);
    if (existingDirectory !== undefined) {
      throw new Error(`duplicate source directory identity: ${directory} aliases ${existingDirectory}`);
    }
    directoryByIdentity.set(directoryIdentity, directory);
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const candidate = path.join(directory, entry.name);
      const lexicalCandidate = path.resolve(candidate);
      if (lexicalInstalledRoots.includes(lexicalCandidate)) continue;
      if (entry.name === "node_modules") {
        throw new Error(`unexpected source node_modules root: ${candidate}`);
      }
      const realCandidate = fs.realpathSync.native(candidate);
      if (realInstalledRoots.some((installedRoot) => pathInside(installedRoot, realCandidate))) {
        throw new Error(`source alias reaches installed tree: ${candidate}`);
      }
      if (!pathInside(realRoot, realCandidate)) {
        throw new Error(`source alias escapes root: ${candidate}`);
      }
      const stat = fs.statSync(realCandidate);
      if (stat.isDirectory()) {
        visit(candidate);
        continue;
      }
      if (!stat.isFile() || !/\.[cm]?[jt]sx?$/u.test(candidate)) continue;
      const identity = fileIdentity(candidate);
      const existing = fileByIdentity.get(identity);
      if (existing !== undefined) {
        throw new Error(`duplicate source file identity: ${candidate} aliases ${existing}`);
      }
      fileByIdentity.set(identity, candidate);
      files.push(candidate);
    }
  };
  visit(root);
  return files.sort();
}

function resolvedSpecifierIdentity(importer: string, specifier: string): string | undefined {
  const resolvedUrls: URL[] = [];
  if (specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("file:")) {
    try {
      const resolved = specifier.startsWith("/")
        ? pathToFileURL(specifier)
        : new URL(specifier, pathToFileURL(importer));
      resolved.search = "";
      resolved.hash = "";
      if (resolved.protocol === "file:") resolvedUrls.push(resolved);
    } catch {
      return undefined;
    }
  } else {
    if (specifier.startsWith("#")) {
      let directory = path.dirname(importer);
      while (true) {
        const manifestPath = path.join(directory, "package.json");
        if (fs.existsSync(manifestPath)) {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
            readonly imports?: Readonly<Record<string, unknown>>;
          };
          const imports = manifest.imports;
          const targets: string[] = [];
          if (imports !== undefined) {
            const collectTargets = (value: unknown): void => {
              if (typeof value === "string") {
                targets.push(value);
                return;
              }
              if (value !== null && typeof value === "object" && !Array.isArray(value)) {
                for (const condition of Object.values(value)) collectTargets(condition);
              }
            };
            collectTargets(imports[specifier]);
            for (const [key, value] of Object.entries(imports)) {
              const wildcard = key.indexOf("*");
              if (wildcard < 0 || key.indexOf("*", wildcard + 1) >= 0) continue;
              const prefix = key.slice(0, wildcard);
              const suffix = key.slice(wildcard + 1);
              if (!specifier.startsWith(prefix) || !specifier.endsWith(suffix)) continue;
              const replacement = specifier.slice(prefix.length, specifier.length - suffix.length);
              const wildcardTargets: string[] = [];
              const collectWildcardTargets = (candidate: unknown): void => {
                if (typeof candidate === "string") {
                  wildcardTargets.push(candidate.replaceAll("*", replacement));
                  return;
                }
                if (candidate !== null && typeof candidate === "object" && !Array.isArray(candidate)) {
                  for (const condition of Object.values(candidate)) collectWildcardTargets(condition);
                }
              };
              collectWildcardTargets(value);
              targets.push(...wildcardTargets);
            }
          }
          for (const target of targets) {
            if (!target.startsWith("./")) continue;
            resolvedUrls.push(pathToFileURL(path.resolve(directory, target)));
          }
          break;
        }
        const parent = path.dirname(directory);
        if (parent === directory) break;
        directory = parent;
      }
    }
    try {
      const resolved = new URL(import.meta.resolve(specifier, pathToFileURL(importer).href));
      if (resolved.protocol === "file:") resolvedUrls.push(resolved);
    } catch {
      if (resolvedUrls.length === 0) return undefined;
    }
  }
  const identities = new Set<string>();
  for (const resolvedUrl of resolvedUrls) {
    const resolved = fileURLToPath(resolvedUrl);
    const candidates = new Set([resolved, `${resolved}.ts`, `${resolved}.tsx`, `${resolved}.mts`, `${resolved}.cts`]);
    const extension = path.extname(resolved);
    const replacements = new Map<string, readonly string[]>([
      [".js", [".ts", ".tsx"]],
      [".jsx", [".tsx", ".ts"]],
      [".mjs", [".mts"]],
      [".cjs", [".cts"]],
    ]).get(extension);
    if (replacements !== undefined) {
      const base = resolved.slice(0, -extension.length);
      for (const replacement of replacements) candidates.add(`${base}${replacement}`);
    }
    for (const candidate of candidates) {
      try {
        identities.add(fileIdentity(candidate));
        break;
      } catch (error) {
        const code = error instanceof Error && "code" in error ? error.code : undefined;
        if (
          code !== "ENOENT" && code !== "ENOTDIR" &&
          code !== "ERR_INVALID_ARG_VALUE" && code !== "ERR_INVALID_FILE_URL_PATH"
        ) throw error;
      }
    }
  }
  if (identities.size > 1) {
    throw new Error(`module specifier resolves to multiple source identities: ${specifier}`);
  }
  return identities.values().next().value as string | undefined;
}

function sortAcquisitions(acquisitions: readonly ModuleAcquisition[]): readonly ModuleAcquisition[] {
  return [...acquisitions].sort((left, right) => {
    const leftKey = JSON.stringify(left);
    const rightKey = JSON.stringify(right);
    return leftKey < rightKey ? -1 : leftKey > rightKey ? 1 : 0;
  });
}

function moduleLoaderCapabilityEvidence(
  sourceFile: ts.SourceFile,
  acquisitions: readonly ModuleAcquisition[],
): readonly string[] {
  const evidence = acquisitions
    .filter((acquisition) =>
      !acquisition.typeOnly &&
      ["module", "node:module", "node:vm", "vm"].includes(acquisition.specifier))
    .map((acquisition) => `${acquisition.form}:${acquisition.specifier}`);
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && (node.text === "eval" || node.text === "require")) {
      evidence.push(`${node.text}-identifier`);
    }
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      [
        "createRequire",
        "eval",
        "getBuiltinModule",
        "module",
        "node:module",
        "node:vm",
        "require",
        "runInContext",
        "runInThisContext",
        "vm",
        "_load",
      ]
        .includes(node.text)
    ) {
      evidence.push(`reflected-loader:${node.text}`);
    }
    if (ts.isPropertyAccessExpression(node)) {
      if (
        (ts.isIdentifier(node.expression) && node.expression.text === "module" &&
          node.name.text === "require") ||
        node.name.text === "getBuiltinModule"
      ) {
        evidence.push(`loader-property:${node.name.text}`);
      }
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return [...new Set(evidence)].sort();
}

interface RelativeModuleLikeLiteral {
  readonly recognizedAcquisition: boolean;
  readonly text: string;
}

function relativeModuleLikeLiterals(sourceFile: ts.SourceFile): readonly RelativeModuleLikeLiteral[] {
  const literals: RelativeModuleLikeLiteral[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      (node.text.startsWith(".") || node.text.startsWith("/") ||
        node.text.startsWith("file:") || node.text.startsWith("#"))
    ) {
      const parent = node.parent;
      const recognizedAcquisition =
        (ts.isImportDeclaration(parent) && parent.parent === sourceFile &&
          parent.moduleSpecifier === node) ||
        (ts.isExportDeclaration(parent) && parent.parent === sourceFile &&
          parent.moduleSpecifier === node) ||
        (ts.isExternalModuleReference(parent) && parent.expression === node &&
          parent.parent.parent === sourceFile) ||
        (ts.isCallExpression(parent) && parent.arguments[0] === node &&
          (parent.expression.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(parent.expression) && parent.expression.text === "require"))) ||
        (ts.isLiteralTypeNode(parent) && ts.isImportTypeNode(parent.parent));
      literals.push(Object.freeze({ recognizedAcquisition, text: node.text }));
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return literals.sort((left, right) =>
    left.text < right.text ? -1 : left.text > right.text ? 1 :
      Number(left.recognizedAcquisition) - Number(right.recognizedAcquisition));
}

function moduleAcquisitionsFromAst(
  sourceFile: ts.SourceFile,
  importer: string,
): readonly ModuleAcquisition[] {
  const acquisitions: ModuleAcquisition[] = [];
  const add = (
    form: ModuleAcquisitionForm,
    specifier: string,
    imported: string,
    local: string,
    typeOnly: boolean,
  ): void => {
    acquisitions.push(Object.freeze({ form, importer, specifier, imported, local, typeOnly }));
  };
  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
      const specifier = statement.moduleSpecifier.text;
      const clause = statement.importClause;
      if (clause === undefined) {
        add("import", specifier, "<side-effect>", "<side-effect>", false);
        continue;
      }
      const clauseTypeOnly = clause.phaseModifier === ts.SyntaxKind.TypeKeyword;
      if (clause.name !== undefined) add("import", specifier, "default", clause.name.text, clauseTypeOnly);
      if (clause.namedBindings === undefined) continue;
      if (ts.isNamespaceImport(clause.namedBindings)) {
        add("import", specifier, "*", clause.namedBindings.name.text, clauseTypeOnly);
        continue;
      }
      for (const element of clause.namedBindings.elements) {
        add(
          "import",
          specifier,
          (element.propertyName ?? element.name).text,
          element.name.text,
          clauseTypeOnly || element.isTypeOnly,
        );
      }
      continue;
    }
    if (ts.isExportDeclaration(statement) && statement.moduleSpecifier !== undefined &&
      ts.isStringLiteral(statement.moduleSpecifier)) {
      const specifier = statement.moduleSpecifier.text;
      if (statement.exportClause === undefined) {
        add("export", specifier, "*", "*", statement.isTypeOnly);
        continue;
      }
      if (ts.isNamespaceExport(statement.exportClause)) {
        add("export", specifier, "*", statement.exportClause.name.text, statement.isTypeOnly);
        continue;
      }
      for (const element of statement.exportClause.elements) {
        add(
          "export",
          specifier,
          (element.propertyName ?? element.name).text,
          element.name.text,
          statement.isTypeOnly || element.isTypeOnly,
        );
      }
      continue;
    }
    if (ts.isImportEqualsDeclaration(statement) &&
      ts.isExternalModuleReference(statement.moduleReference) &&
      statement.moduleReference.expression !== undefined &&
      ts.isStringLiteral(statement.moduleReference.expression)) {
      add(
        "import-equals",
        statement.moduleReference.expression.text,
        "*",
        statement.name.text,
        statement.isTypeOnly,
      );
    }
  }
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const form = node.expression.kind === ts.SyntaxKind.ImportKeyword
        ? "dynamic-import"
        : ts.isIdentifier(node.expression) && node.expression.text === "require"
          ? "require"
          : undefined;
      if (form !== undefined) {
        const argument = node.arguments[0];
        const specifier = argument !== undefined &&
          (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument))
          ? argument.text
          : "<nonliteral>";
        add(form, specifier, "*", "*", false);
      }
    }
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)) {
      add("import-type", node.argument.literal.text, "*", "*", true);
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return sortAcquisitions(acquisitions);
}

function withParsedFiles(
  files: readonly string[],
  run: (filePath: string, sourceFile: ts.SourceFile) => void,
): void {
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: [...files] });
  try {
    for (const filePath of files) {
      const sourceFile = snapshot.getDefaultProjectForFile(filePath)?.program.getSourceFile(filePath);
      if (sourceFile === undefined) throw new Error(`TypeScript AST missing for ${filePath}`);
      run(filePath, sourceFile);
    }
  } finally {
    snapshot.dispose();
    api.close();
  }
}

function codecConsumerAcquisitions(
  root: string,
  codecSource: string,
  installedRoots: readonly string[],
  approvedLoaderSources: Readonly<Record<string, string>> = {},
): readonly ModuleAcquisition[] {
  const codecIdentity = fileIdentity(codecSource);
  const approvedLoadersByIdentity = new Map(
    Object.entries(approvedLoaderSources).map(([filePath, digest]) => [fileIdentity(filePath), digest]),
  );
  const usedApprovedLoaders = new Set<string>();
  const allFiles = identityAwareSourceFiles(root, installedRoots);
  const testSourceIdentities = new Set(
    allFiles.filter((filePath) => isTestSource(root, filePath)).map(fileIdentity),
  );
  const files = allFiles.filter((filePath) =>
    fileIdentity(filePath) !== codecIdentity && !isTestSource(root, filePath));
  const result: ModuleAcquisition[] = [];
  withParsedFiles(files, (filePath, sourceFile) => {
    const acquisitions = moduleAcquisitionsFromAst(
      sourceFile,
      normalizedRelative(root, filePath),
    );
    const loaderEvidence = moduleLoaderCapabilityEvidence(sourceFile, acquisitions);
    const hasNonliteralAcquisition = acquisitions.some((entry) => entry.specifier === "<nonliteral>");
    if (loaderEvidence.length > 0 || hasNonliteralAcquisition) {
      const identity = fileIdentity(filePath);
      const expectedDigest = approvedLoadersByIdentity.get(identity);
      if (expectedDigest === undefined) {
        throw new Error(
          `unapproved module-loader capability cannot prove codec exclusion: ${normalizedRelative(root, filePath)}`,
        );
      }
      const actualDigest = sha256File(filePath);
      if (actualDigest !== expectedDigest) {
        throw new Error(
          `approved module-loader bytes changed: ${normalizedRelative(root, filePath)} ${actualDigest}`,
        );
      }
      usedApprovedLoaders.add(identity);
    }
    for (const literal of relativeModuleLikeLiterals(sourceFile)) {
      if (
        !literal.recognizedAcquisition &&
        resolvedSpecifierIdentity(filePath, literal.text) === codecIdentity
      ) {
        throw new Error(
          `codec source literal appears outside a recognized acquisition: ${normalizedRelative(root, filePath)}`,
        );
      }
    }
    for (const acquisition of acquisitions) {
      if (acquisition.specifier === "<nonliteral>") {
        continue;
      }
      const resolvedIdentity = resolvedSpecifierIdentity(filePath, acquisition.specifier);
      if (resolvedIdentity !== undefined && testSourceIdentities.has(resolvedIdentity)) {
        throw new Error(
          `production source acquires excluded test source: ${acquisition.importer}`,
        );
      }
      if (resolvedIdentity === codecIdentity) {
        result.push(acquisition);
      }
    }
  });
  if (usedApprovedLoaders.size !== approvedLoadersByIdentity.size) {
    throw new Error("an approved module-loader source no longer contains a loader capability");
  }
  return sortAcquisitions(result);
}

function exactModuleSurface(filePath: string, root: string): readonly ModuleAcquisition[] {
  let result: readonly ModuleAcquisition[] | undefined;
  withParsedFiles([filePath], (_path, sourceFile) => {
    result = moduleAcquisitionsFromAst(sourceFile, normalizedRelative(root, filePath));
  });
  if (result === undefined) throw new Error(`module surface was not inspected for ${filePath}`);
  return result;
}

const EXPECTED_WEB_BUNDLE_SOURCES = Object.freeze([
  "platform/agent-config-v1.ts",
  "platform/registry-admin-policy-v12.ts",
  "platform/registry-configuration-v2.ts",
  "platform/registry-model-only-message-preview-v12.ts",
  "platform/sqlite-control-plane.ts",
  "registry-web-bounded-responses-provider.ts",
  "registry-web-message-adapter.ts",
  "registry-web-message-service.ts",
  "registry-web-model-runner.ts",
  "registry-web-wire-limits.ts",
  "sqlite-schema-sql.ts",
]);

const EXPECTED_WEB_BUNDLE_EXTERNALS = Object.freeze([
  "@earendil-works/pi-ai",
  "@earendil-works/pi-ai/api/openai-prompt-cache",
  "@earendil-works/pi-ai/api/openai-responses-shared",
  "@earendil-works/pi-ai/api/simple-options",
  "node:buffer",
  "node:crypto",
  "node:fs",
  "node:path",
  "node:sqlite",
  "node:url",
  "node:util",
  "openai",
]);

function webMessageBuildOptions(overrides: BuildOptions = {}): BuildOptions {
  return {
    absWorkingDir: SOURCE_ROOT,
    entryPoints: [WEB_MESSAGE_SOURCE],
    bundle: true,
    format: "esm",
    logLevel: "silent",
    metafile: true,
    packages: "external",
    platform: "node",
    tsconfig: RUNTIME_TSCONFIG,
    write: false,
    ...overrides,
  };
}

function buildWebMessageService(overrides: BuildOptions = {}): BuildResult {
  return buildSync(webMessageBuildOptions(overrides));
}

function assertWebMessageBundleInventory(result: BuildResult): void {
  const metafile = result.metafile;
  if (metafile === undefined) throw new Error("Web message bundle omitted its requested metafile");
  assert.deepEqual(Object.keys(metafile.inputs).sort(), EXPECTED_WEB_BUNDLE_SOURCES);
  assert.deepEqual(
    [...new Set(Object.values(metafile.outputs).flatMap((output) =>
      output.imports.filter((dependency) => dependency.external).map((dependency) => dependency.path)))].sort(),
    EXPECTED_WEB_BUNDLE_EXTERNALS,
  );
}

function withCodecFixture(
  files: Readonly<Record<string, string>>,
  run: (root: string) => void,
): void {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "s0-05-codec-owner-"));
  try {
    for (const [relativePath, source] of Object.entries(files)) {
      const filePath = path.join(temporary, relativePath);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, source, { encoding: "utf8", flag: "wx" });
    }
    run(temporary);
  } finally {
    fs.rmSync(temporary, { force: true, recursive: true });
  }
}

interface SemanticConfiguration {
  readonly prompt: string;
  readonly tools: Readonly<{
    readonly builtins: readonly ("read" | "write" | "bash")[];
    readonly manifests: readonly string[];
  }>;
  readonly skills: readonly string[];
  readonly policy: typeof NONE_POLICY;
}

interface IndependentVector {
  readonly configuration: SemanticConfiguration;
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly configurationJsonHex: string;
  readonly configurationMessageHex: string;
  readonly resolvedMessageHex: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}

const VECTORS: readonly IndependentVector[] = Object.freeze([
  Object.freeze({
    configuration: Object.freeze({
      prompt: "",
      tools: Object.freeze({ builtins: Object.freeze([]), manifests: Object.freeze([]) }),
      skills: Object.freeze([]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([]),
    skillReferences: Object.freeze([]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d0000000000000000",
    configurationDigest: "281ac624e83d52188c1c1055444c0a79f5d349cc7fe465ef4d202377a00955f8",
    resolvedBundleDigest: "fc49bf7df51fd7666f5e92b032a0ca8277c22f2136b664c355c456d0a2029804",
  }),
  Object.freeze({
    configuration: Object.freeze({
      prompt: "line\n😀",
      tools: Object.freeze({
        builtins: Object.freeze(["read", "bash"] as const),
        manifests: Object.freeze([TOOL_A]),
      }),
      skills: Object.freeze([SKILL_B]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: TOOL_A, assetDigest: "11".repeat(32) }),
    ]),
    skillReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: SKILL_B, assetDigest: "22".repeat(32) }),
    ]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d00000001000000000000001a746d765f41414141414141414141414141414141414141414141111111111111111111111111111111111111111111111111111111111111111100000001000000000000001a736b765f424242424242424242424242424242424242424242422222222222222222222222222222222222222222222222222222222222222222",
    configurationDigest: "1dbe3fa1d1940548b10b9a43cd414977d9fcaed001bcbd1c3f9019f21ba124c9",
    resolvedBundleDigest: "19bfce073fb33f467ede32134fba83e4fd0618222066be90efe452d41a7049f0",
  }),
  Object.freeze({
    configuration: Object.freeze({
      prompt: "",
      tools: Object.freeze({
        builtins: Object.freeze([]),
        manifests: Object.freeze([TOOL_A, TOOL_C]),
      }),
      skills: Object.freeze([]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: TOOL_A, assetDigest: "11".repeat(32) }),
      Object.freeze({ assetOrdinal: 1, assetVersionId: TOOL_C, assetDigest: "33".repeat(32) }),
    ]),
    skillReferences: Object.freeze([]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d00000002000000000000001a746d765f414141414141414141414141414141414141414141411111111111111111111111111111111111111111111111111111111111111111000000010000001a746d765f43434343434343434343434343434343434343434343333333333333333333333333333333333333333333333333333333333333333300000000",
    configurationDigest: "9dfce8ca20e19a95d4ad01cc92f18ec46be4fa697e0a64dee2098373f9cf1805",
    resolvedBundleDigest: "fad0318d60343d4bbf025a005150b63e920628fc55dbfee7f904b4751d871082",
  }),
]);

function u32be(value: number): Buffer {
  assert.ok(Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff);
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}

function independentJsonString(value: string): string {
  let encoded = '"';
  for (const scalar of value) {
    const codePoint = scalar.codePointAt(0)!;
    if (scalar === '"') encoded += '\\"';
    else if (scalar === "\\") encoded += "\\\\";
    else if (scalar === "\b") encoded += "\\b";
    else if (scalar === "\t") encoded += "\\t";
    else if (scalar === "\n") encoded += "\\n";
    else if (scalar === "\f") encoded += "\\f";
    else if (scalar === "\r") encoded += "\\r";
    else if (codePoint <= 0x1f) {
      encoded += `\\u00${codePoint.toString(16).padStart(2, "0")}`;
    } else encoded += scalar;
  }
  return `${encoded}"`;
}

function independentCanonicalJson(configuration: SemanticConfiguration): Buffer {
  const strings = (values: readonly string[]): string =>
    `[${values.map(independentJsonString).join(",")}]`;
  return Buffer.from(
    `{"policy":{"agentInvocation":${independentJsonString(configuration.policy.agentInvocation)},` +
      `"credentialProjection":${independentJsonString(configuration.policy.credentialProjection)},` +
      `"privilegedExternalEffects":${independentJsonString(configuration.policy.privilegedExternalEffects)},` +
      `"tenantNetworkEgress":${independentJsonString(configuration.policy.tenantNetworkEgress)}},` +
      `"prompt":${independentJsonString(configuration.prompt)},` +
      `"skills":${strings(configuration.skills)},` +
      `"tools":{"builtins":${strings(configuration.tools.builtins)},` +
      `"manifests":${strings(configuration.tools.manifests)}}}`,
    "utf8",
  );
}

function independentReference(reference: RegistryConfigurationV2Reference): Buffer {
  const id = Buffer.from(reference.assetVersionId, "utf8");
  return Buffer.concat([
    u32be(reference.assetOrdinal),
    u32be(id.byteLength),
    id,
    Buffer.from(reference.assetDigest, "hex"),
  ]);
}

function independentMessages(vector: IndependentVector): {
  readonly json: Buffer;
  readonly configuration: Buffer;
  readonly resolved: Buffer;
} {
  const json = independentCanonicalJson(vector.configuration);
  const configuration = Buffer.concat([
    Buffer.from(CONFIGURATION_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(json.byteLength),
    json,
  ]);
  const resolved = Buffer.concat([
    Buffer.from(RESOLVED_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(json.byteLength),
    json,
    u32be(vector.toolManifestReferences.length),
    ...vector.toolManifestReferences.map(independentReference),
    u32be(vector.skillReferences.length),
    ...vector.skillReferences.map(independentReference),
  ]);
  return Object.freeze({ json, configuration, resolved });
}

function digest(bytes: Uint8Array): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

function expectError(
  action: () => unknown,
  code: RegistryConfigurationV2ErrorCode,
): RegistryConfigurationV2Error {
  let captured: RegistryConfigurationV2Error | undefined;
  assert.throws(action, (error: unknown) => {
    if (!(error instanceof RegistryConfigurationV2Error)) return false;
    captured = error;
    return error.name === "RegistryConfigurationV2Error" && error.code === code;
  });
  assert.ok(captured);
  return captured;
}

function semantic(
  prompt = "",
  manifests: readonly string[] = [],
  skills: readonly string[] = [],
): SemanticConfiguration {
  return {
    prompt,
    tools: { builtins: [], manifests },
    skills,
    policy: { ...NONE_POLICY },
  };
}

function reference(assetOrdinal: number, assetVersionId: string, byte = "11"): RegistryConfigurationV2Reference {
  return { assetOrdinal, assetVersionId, assetDigest: byte.repeat(32) };
}

function resolveVector(vector: IndependentVector) {
  const configuration = canonicalAgentConfigurationV2(vector.configuration);
  return canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
}

test("the pure module exposes only the exact runtime API and has only the exact publication owner", async () => {
  assertImporterAwareImportMetaResolve();
  assert.deepEqual(Object.keys(codecSurface).sort(), [
    "RegistryConfigurationV2Error",
    "canonicalAgentConfigurationV2",
    "canonicalResolvedAgentConfigurationV2",
    "parseCanonicalResolvedAgentConfigurationV2",
  ]);
  const acquisition = (
    form: ModuleAcquisitionForm,
    importer: string,
    specifier: string,
    imported: string,
    local: string,
    typeOnly = false,
  ): ModuleAcquisition => Object.freeze({ form, importer, specifier, imported, local, typeOnly });

  assert.deepEqual(exactModuleSurface(CODEC_SOURCE, SOURCE_ROOT), sortAcquisitions([
    acquisition("import", "platform/registry-configuration-v2.ts", "node:crypto", "createHash", "createHash"),
    acquisition("import", "platform/registry-configuration-v2.ts", "node:util", "TextDecoder", "TextDecoder"),
    acquisition("import", "platform/registry-configuration-v2.ts", "node:util", "TextEncoder", "TextEncoder"),
    acquisition("import", "platform/registry-configuration-v2.ts", "node:util", "types", "utilTypes"),
    acquisition(
      "import",
      "platform/registry-configuration-v2.ts",
      "./agent-config-v1.ts",
      "AgentConfigurationValidationError",
      "AgentConfigurationValidationError",
    ),
    acquisition(
      "import",
      "platform/registry-configuration-v2.ts",
      "./agent-config-v1.ts",
      "validateAgentConfigurationV1",
      "validateAgentConfigurationV1",
    ),
    acquisition(
      "import",
      "platform/registry-configuration-v2.ts",
      "./agent-config-v1.ts",
      "AgentConfigurationV1",
      "AgentConfigurationV1",
      true,
    ),
  ]));

  const expectedConsumers = sortAcquisitions([
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "canonicalAgentConfigurationV2",
      "canonicalAgentConfigurationV2",
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "canonicalResolvedAgentConfigurationV2",
      "canonicalResolvedAgentConfigurationV2",
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "parseCanonicalResolvedAgentConfigurationV2",
      "parseCanonicalResolvedAgentConfigurationV2",
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "RegistryConfigurationV2Error",
      "RegistryConfigurationV2Error",
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "CanonicalAgentConfigurationV2",
      "CanonicalAgentConfigurationV2",
      true,
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "CanonicalResolvedAgentConfigurationV2",
      "CanonicalResolvedAgentConfigurationV2",
      true,
    ),
    acquisition(
      "import",
      "platform/registry-agent-configuration-v12-operations.ts",
      "./registry-configuration-v2.ts",
      "RegistryConfigurationV2Reference",
      "RegistryConfigurationV2Reference",
      true,
    ),
    acquisition(
      "import",
      "registry-web-message-service.ts",
      "./platform/registry-configuration-v2.ts",
      "parseCanonicalResolvedAgentConfigurationV2",
      "parseCanonicalResolvedAgentConfigurationV2",
    ),
  ]);
  assert.deepEqual(
    codecConsumerAcquisitions(
      SOURCE_ROOT,
      CODEC_SOURCE,
      [WEB_INSTALLED_ROOT],
      { [GATE_2_NON_PRODUCT_LOADER]: GATE_2_NON_PRODUCT_LOADER_SHA256 },
    ),
    expectedConsumers,
  );
  // This is the Web module's static runtime closure. Injected runtime objects retain their
  // separately reviewed authorities; this inventory does not narrow those object capabilities.
  assertWebMessageBundleInventory(buildWebMessageService());

  const fixtureCodec = "export const parser = 1; export const construct = 2; export interface Token {}\n";
  const fixtureConsumers = (files: Readonly<Record<string, string>>): readonly ModuleAcquisition[] => {
    let result: readonly ModuleAcquisition[] | undefined;
    withCodecFixture({ "codec.ts": fixtureCodec, ...files }, (root) => {
      result = codecConsumerAcquisitions(root, path.join(root, "codec.ts"), []);
    });
    if (result === undefined) throw new Error("fixture consumer inventory was not inspected");
    return result;
  };

  assert.deepEqual(fixtureConsumers({
    "inert.ts": "// import { parser } from './codec.ts';\nexport const text = `require('./codec.ts')`;\n",
  }), []);
  assert.deepEqual(fixtureConsumers({
    "view.tsx": "import { parser as localParser } from './codec.ts'; export const view = <div />;\n",
  }), [acquisition("import", "view.tsx", "./codec.ts", "parser", "localParser")]);
  assert.deepEqual(fixtureConsumers({
    "alias.ts": "import { parser as hidden } from './codec.ts'; void hidden;\n",
    "barrel.ts": "export { parser as hidden } from './codec.ts';\n",
  }), sortAcquisitions([
    acquisition("import", "alias.ts", "./codec.ts", "parser", "hidden"),
    acquisition("export", "barrel.ts", "./codec.ts", "parser", "hidden"),
  ]));
  assert.deepEqual(fixtureConsumers({
    "default.ts": "import Codec from './codec.ts'; void Codec;\n",
    "namespace.ts": "import * as Codec from './codec.ts'; void Codec;\n",
    "namespace-export.ts": "export * as Codec from './codec.ts';\n",
    "star.ts": "export * from './codec.ts';\n",
  }), sortAcquisitions([
    acquisition("import", "default.ts", "./codec.ts", "default", "Codec"),
    acquisition("import", "namespace.ts", "./codec.ts", "*", "Codec"),
    acquisition("export", "namespace-export.ts", "./codec.ts", "*", "Codec"),
    acquisition("export", "star.ts", "./codec.ts", "*", "*"),
  ]));
  withCodecFixture({
    "loaders.cts": [
      "import Codec = require('./codec.ts');",
      "const required = require('./codec.ts');",
      "const dynamic = import('./codec.ts');",
      "type Imported = import('./codec.ts').Token;",
      "void Codec; void required; void dynamic;",
    ].join("\n"),
  }, (root) => {
    assert.deepEqual(exactModuleSurface(path.join(root, "loaders.cts"), root), sortAcquisitions([
      acquisition("import-equals", "loaders.cts", "./codec.ts", "*", "Codec"),
      acquisition("require", "loaders.cts", "./codec.ts", "*", "*"),
      acquisition("dynamic-import", "loaders.cts", "./codec.ts", "*", "*"),
      acquisition("import-type", "loaders.cts", "./codec.ts", "*", "*", true),
    ]));
  });
  assert.deepEqual(fixtureConsumers({
    "import-equals.cts": "import Codec = require('./codec.ts'); void Codec;\n",
  }), [acquisition("import-equals", "import-equals.cts", "./codec.ts", "*", "Codec")]);
  assert.throws(
    () => fixtureConsumers({
      "dynamic.ts": "const target = './codec.ts'; void import(target);\n",
    }),
    /unapproved module-loader capability cannot prove codec exclusion/u,
  );
  assert.throws(
    () => fixtureConsumers({
      "create-require.ts": [
        "import { createRequire } from 'node:module';",
        "const load = createRequire(import.meta.url);",
        "void load('./codec.ts');",
      ].join("\n"),
    }),
    /unapproved module-loader capability cannot prove codec exclusion/u,
  );
  assert.throws(
    () => fixtureConsumers({
      "aliased-require.cts": "const load = require; void load('./codec.ts');\n",
    }),
    /unapproved module-loader capability cannot prove codec exclusion/u,
  );
  assert.throws(
    () => fixtureConsumers({
      "custom-loader.ts": "declare const load: (path: string) => unknown; void load('./codec.ts');\n",
    }),
    /codec source literal appears outside a recognized acquisition/u,
  );
  assert.throws(
    () => fixtureConsumers({
      "accepted-and-hidden.ts": [
        "import { parser } from './codec.ts';",
        "declare const load: (path: string) => unknown;",
        "void parser; void load('./codec.ts');",
      ].join("\n"),
    }),
    /codec source literal appears outside a recognized acquisition/u,
  );
  assert.throws(
    () => fixtureConsumers({
      "ambient.ts": [
        "declare module 'ambient-owner-control' {",
        "  export { parser } from './codec.ts';",
        "}",
      ].join("\n"),
    }),
    /codec source literal appears outside a recognized acquisition/u,
  );
  for (const [name, source] of Object.entries({
    "eval-identifier.ts": "void eval('1');\n",
    "node-vm-import.ts": "import { runInThisContext } from 'node:vm'; void runInThisContext('1');\n",
    "reflected-eval.ts": "void Reflect.get(globalThis, 'eval')('1');\n",
    "reflected-node-vm.ts": "void Reflect.get(process, 'getBuiltinModule')('node:vm');\n",
    "reflected-run-in-context.ts": "void Reflect.get({}, 'runInContext');\n",
    "reflected-run-in-this-context.ts": "void Reflect.get({}, 'runInThisContext');\n",
    "reflected-underscore-load.ts": "void Reflect.get({}, '_load');\n",
    "vm-import.ts": "import 'vm';\n",
  })) {
    assert.throws(
      () => fixtureConsumers({ [name]: source }),
      /unapproved module-loader capability cannot prove codec exclusion/u,
    );
  }
  assert.throws(
    () => assert.deepEqual(fixtureConsumers({
      "third.ts": "import { parser } from './codec.ts'; void parser;\n",
    }), []),
    /Expected values to be strictly deep-equal/u,
  );
  assert.throws(
    () => assert.deepEqual(fixtureConsumers({
      "third.ts": "import type { Token } from './codec.ts'; export type Hidden = Token;\n",
    }), []),
    /Expected values to be strictly deep-equal/u,
  );
  assert.throws(
    () => assert.deepEqual(fixtureConsumers({
      "web.ts": "import { parser, construct } from './codec.ts'; void parser; void construct;\n",
    }), [acquisition("import", "web.ts", "./codec.ts", "parser", "parser")]),
    /Expected values to be strictly deep-equal/u,
  );
  withCodecFixture({
    "package.json": JSON.stringify({ imports: { "#codec": "./codec.ts" } }),
    "codec.ts": fixtureCodec,
    "package-alias.ts": "import { parser } from '#codec'; void parser;\n",
  }, (root) => {
    assert.deepEqual(codecConsumerAcquisitions(root, path.join(root, "codec.ts"), []), [
      acquisition("import", "package-alias.ts", "#codec", "parser", "parser"),
    ]);
  });
  withCodecFixture({
    "codec.ts": fixtureCodec,
    "nested/consumer.ts": "import { parser } from 'codec-file'; void parser;\n",
  }, (root) => {
    const installedRoot = path.join(root, "nested/node_modules");
    const packageRoot = path.join(installedRoot, "codec-file");
    fs.mkdirSync(packageRoot, { recursive: true });
    fs.writeFileSync(
      path.join(packageRoot, "package.json"),
      JSON.stringify({ main: "../../../codec.ts" }),
      "utf8",
    );
    assert.deepEqual(codecConsumerAcquisitions(
      root,
      path.join(root, "codec.ts"),
      [installedRoot],
    ), [acquisition("import", "nested/consumer.ts", "codec-file", "parser", "parser")]);
  });
  withCodecFixture({
    "codec.ts": fixtureCodec,
    "hidden.test.ts": "import type { Token } from './codec.ts'; export type Hidden = Token;\n",
    "production.ts": "import type { Hidden } from './hidden.test.ts'; export type Public = Hidden;\n",
  }, (root) => {
    assert.throws(
      () => codecConsumerAcquisitions(root, path.join(root, "codec.ts"), []),
      /production source acquires excluded test source/u,
    );
  });
  withCodecFixture({ "codec.ts": fixtureCodec }, (root) => {
    const installedRoot = path.join(root, "node_modules");
    const installedFile = path.join(installedRoot, "codec-package/index.ts");
    fs.mkdirSync(path.dirname(installedFile), { recursive: true });
    fs.writeFileSync(installedFile, fixtureCodec, "utf8");
    fs.symlinkSync(installedFile, path.join(root, "codec-alias.ts"));
    assert.throws(
      () => identityAwareSourceFiles(root, [installedRoot]),
      /source alias reaches installed tree/u,
    );
  });
  withCodecFixture({ "codec.ts": fixtureCodec }, (root) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "s0-05-source-escape-"));
    try {
      const outsideFile = path.join(outside, "escape.ts");
      fs.writeFileSync(outsideFile, fixtureCodec, "utf8");
      fs.symlinkSync(outsideFile, path.join(root, "escape.ts"));
      assert.throws(() => identityAwareSourceFiles(root, []), /source alias escapes root/u);
    } finally {
      fs.rmSync(outside, { force: true, recursive: true });
    }
  });
  withCodecFixture({ "codec.ts": fixtureCodec }, (root) => {
    fs.linkSync(path.join(root, "codec.ts"), path.join(root, "hardlink.ts"));
    assert.throws(() => identityAwareSourceFiles(root, []), /duplicate source file identity/u);
  });
  withCodecFixture({ "codec.ts": fixtureCodec, "real/source.ts": "export const value = 1;\n" }, (root) => {
    fs.symlinkSync(path.join(root, "real"), path.join(root, "directory-alias"), "dir");
    assert.throws(
      () => identityAwareSourceFiles(root, []),
      /duplicate source directory identity/u,
    );
  });
  withCodecFixture({
    "package.json": JSON.stringify({
      imports: { "#codec": { default: "./codec.ts", development: "./other.ts" } },
    }),
    "codec.ts": fixtureCodec,
    "consumer.ts": "import { parser } from '#codec'; void parser;\n",
    "other.ts": "export const parser = 2;\n",
  }, (root) => {
    assert.throws(
      () => codecConsumerAcquisitions(root, path.join(root, "codec.ts"), []),
      /module specifier resolves to multiple source identities/u,
    );
  });

  const appendToWebEntry = async (
    suffix: string,
    plugins: BuildOptions["plugins"] = [],
  ): Promise<BuildResult> =>
    build(webMessageBuildOptions({
      plugins: [{
        name: "s0-05-mutated-web-entry",
        setup(context) {
          context.onLoad({ filter: /registry-web-message-service\.ts$/ }, (args) => ({
            contents: `${fs.readFileSync(args.path, "utf8")}\n${suffix}\n`,
            loader: "ts",
          }));
        },
      }, ...plugins],
    }));
  await assert.rejects(
    async () => assertWebMessageBundleInventory(await appendToWebEntry(
      "import './platform/registry-agent-configuration-v12-operations.ts';",
    )),
    /Expected values to be strictly deep-equal/u,
  );
  await assert.rejects(
    async () => assertWebMessageBundleInventory(
      await appendToWebEntry("import 's0-05-unlisted-package';"),
    ),
    /Expected values to be strictly deep-equal/u,
  );
  await assert.rejects(
    async () => assertWebMessageBundleInventory(await appendToWebEntry(
      "import 's0-05-virtual-source';",
      [{
        name: "s0-05-virtual-source",
        setup(context) {
          context.onResolve({ filter: /^s0-05-virtual-source$/ }, () => ({
            namespace: "s0-05-control",
            path: "virtual-source.ts",
          }));
          context.onLoad({ filter: /.*/, namespace: "s0-05-control" }, () => ({
            contents: "throw new Error('S0-05 virtual source control');",
            loader: "ts",
          }));
        },
      }]),
    ),
    /Expected values to be strictly deep-equal/u,
  );
});

test("three checked-in vectors fix complete JSON, message, length, and digest bytes", () => {
  const expectedLengths = [
    [194, 240, 257],
    [273, 319, 468],
    [251, 297, 446],
  ] as const;
  for (const [index, vector] of VECTORS.entries()) {
    const messages = independentMessages(vector);
    assert.equal(messages.json.toString("hex"), vector.configurationJsonHex);
    assert.equal(messages.configuration.toString("hex"), vector.configurationMessageHex);
    assert.equal(messages.resolved.toString("hex"), vector.resolvedMessageHex);
    assert.deepEqual(
      [messages.json.byteLength, messages.configuration.byteLength, messages.resolved.byteLength],
      expectedLengths[index],
    );
    assert.equal(digest(messages.configuration), vector.configurationDigest);
    assert.equal(digest(messages.resolved), vector.resolvedBundleDigest);

    const production = resolveVector(vector);
    assert.equal(Buffer.from(production.copyConfigurationJsonBytes()).toString("hex"), vector.configurationJsonHex);
    assert.equal(production.configurationJson, Buffer.from(vector.configurationJsonHex, "hex").toString("utf8"));
    assert.equal(production.configurationDigest, vector.configurationDigest);
    assert.equal(production.resolvedBundleDigest, vector.resolvedBundleDigest);
    assert.deepEqual(production.toolManifestReferences, vector.toolManifestReferences);
    assert.deepEqual(production.skillReferences, vector.skillReferences);

    const parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from(vector.configurationJsonHex, "hex"),
      toolManifestReferences: vector.toolManifestReferences,
      skillReferences: vector.skillReferences,
    });
    assert.equal(parsed.configurationDigest, vector.configurationDigest);
    assert.equal(parsed.resolvedBundleDigest, vector.resolvedBundleDigest);
  }
});

test("each framing field independently controls the accepted digest", () => {
  const vector = VECTORS[1]!;
  const messages = independentMessages(vector);
  const configurationDomainLength = Buffer.byteLength(CONFIGURATION_DOMAIN, "ascii");
  const resolvedDomainLength = Buffer.byteLength(RESOLVED_DOMAIN, "ascii");
  const jsonLength = Buffer.from(vector.configurationJsonHex, "hex").byteLength;
  const resolvedJsonStart = resolvedDomainLength + 1 + 4 + 4;
  const toolCount = resolvedJsonStart + jsonLength;
  const toolOrdinal = toolCount + 4;
  const toolIdLength = toolOrdinal + 4;
  const toolId = toolIdLength + 4;
  const toolDigest = toolId + Buffer.byteLength(TOOL_A);
  const skillCount = toolDigest + 32;
  const skillOrdinal = skillCount + 4;
  const skillIdLength = skillOrdinal + 4;
  const skillId = skillIdLength + 4;
  const skillDigest = skillId + Buffer.byteLength(SKILL_B);
  const mutationCases: readonly [string, Buffer, number][] = [
    ["configuration domain", messages.configuration, 0],
    ["configuration NUL", messages.configuration, configurationDomainLength],
    ["configuration schema", messages.configuration, configurationDomainLength + 1 + 3],
    ["configuration JSON length", messages.configuration, configurationDomainLength + 1 + 4 + 3],
    ["configuration JSON", messages.configuration, configurationDomainLength + 1 + 4 + 4],
    ["resolved domain", messages.resolved, 0],
    ["resolved NUL", messages.resolved, resolvedDomainLength],
    ["resolved schema", messages.resolved, resolvedDomainLength + 1 + 3],
    ["resolved JSON length", messages.resolved, resolvedDomainLength + 1 + 4 + 3],
    ["resolved JSON", messages.resolved, resolvedJsonStart],
    ["tool count", messages.resolved, toolCount + 3],
    ["tool ordinal", messages.resolved, toolOrdinal + 3],
    ["tool id length", messages.resolved, toolIdLength + 3],
    ["tool id bytes", messages.resolved, toolId],
    ["tool digest", messages.resolved, toolDigest],
    ["skill count", messages.resolved, skillCount + 3],
    ["skill ordinal", messages.resolved, skillOrdinal + 3],
    ["skill id length", messages.resolved, skillIdLength + 3],
    ["skill id bytes", messages.resolved, skillId],
    ["skill digest", messages.resolved, skillDigest],
  ];
  for (const [label, source, offset] of mutationCases) {
    const mutated = Buffer.from(source);
    mutated[offset] = mutated[offset]! ^ 1;
    assert.notEqual(digest(mutated), digest(source), label);
  }

  const swappedKinds = Buffer.concat([
    messages.resolved.subarray(0, toolCount),
    u32be(1),
    messages.resolved.subarray(skillOrdinal, messages.resolved.length),
    u32be(1),
    messages.resolved.subarray(toolOrdinal, skillCount),
  ]);
  assert.notEqual(digest(swappedKinds), vector.resolvedBundleDigest, "kind section");
});

test("the schema-specific emitter fixes key order and every string escape without normalization", () => {
  const prompt = "\"\\\b\t\n\f\r\u0001/  ﻿éé";
  const token = canonicalAgentConfigurationV2(semantic(prompt));
  assert.equal(
    token.configurationJson,
    "{\"policy\":{\"agentInvocation\":\"none\",\"credentialProjection\":\"none\",\"privilegedExternalEffects\":\"none\",\"tenantNetworkEgress\":\"none\"},\"prompt\":\"\\\"\\\\\\b\\t\\n\\f\\r\\u0001/  ﻿éé\",\"skills\":[],\"tools\":{\"builtins\":[],\"manifests\":[]}}",
  );
  assert.equal(token.configurationJson.includes("\\/"), false);
  assert.equal(token.configurationJson.endsWith("\n"), false);

  const nfc = canonicalAgentConfigurationV2(semantic("é"));
  const nfd = canonicalAgentConfigurationV2(semantic("é"));
  assert.notEqual(nfc.configurationDigest, nfd.configurationDigest);
  assert.notDeepEqual(nfc.copyConfigurationJsonBytes(), nfd.copyConfigurationJsonBytes());
});

test("tokens and every exposed snapshot are frozen, owned, reusable, and copy-only", () => {
  const source = semantic("before", [TOOL_A], [SKILL_B]) as unknown as {
    prompt: string;
    tools: { builtins: string[]; manifests: string[] };
    skills: string[];
    policy: Record<string, string>;
  };
  const configuration = canonicalAgentConfigurationV2(source);
  source.prompt = "after";
  source.tools.manifests[0] = TOOL_C;
  source.skills.length = 0;
  source.policy.agentInvocation = "widened";
  assert.equal(configuration.configuration.prompt, "before");
  assert.deepEqual(configuration.configuration.tools.manifests, [TOOL_A]);
  assert.deepEqual(configuration.configuration.skills, [SKILL_B]);
  assert.ok(Object.isFrozen(configuration));
  assert.ok(Object.isFrozen(configuration.configuration));
  assert.ok(Object.isFrozen(configuration.configuration.policy));
  assert.ok(Object.isFrozen(configuration.configuration.tools));
  assert.ok(Object.isFrozen(configuration.configuration.tools.manifests));
  assert.ok(Object.isFrozen(configuration.copyConfigurationJsonBytes));

  const firstBytes = configuration.copyConfigurationJsonBytes();
  const secondBytes = configuration.copyConfigurationJsonBytes();
  assert.notEqual(firstBytes, secondBytes);
  firstBytes.fill(0);
  assert.equal(Buffer.from(configuration.copyConfigurationJsonBytes()).toString("utf8"), configuration.configurationJson);

  const refs: Array<{
    assetOrdinal: number;
    assetVersionId: string;
    assetDigest: string;
  }> = [{
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
    assetDigest: "11".repeat(32),
  }];
  const resolved = canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: refs,
    skillReferences: [reference(0, SKILL_B, "22")],
  });
  refs[0]!.assetDigest = "ff".repeat(32);
  refs.push(reference(1, TOOL_C));
  assert.equal(resolved.toolManifestReferences.length, 1);
  assert.equal(resolved.toolManifestReferences[0]!.assetDigest, "11".repeat(32));
  assert.ok(Object.isFrozen(resolved));
  assert.ok(Object.isFrozen(resolved.toolManifestReferences));
  assert.ok(Object.isFrozen(resolved.toolManifestReferences[0]));
  assert.ok(Object.isFrozen(resolved.skillReferences));
  assert.equal(
    canonicalResolvedAgentConfigurationV2({
      configuration: resolved,
      toolManifestReferences: resolved.toolManifestReferences,
      skillReferences: resolved.skillReferences,
    }).resolvedBundleDigest,
    resolved.resolvedBundleDigest,
    "a genuine resolved token also has configuration-token provenance",
  );
});

test("caller capture rejects proxies, accessors, symbols, subclasses, sparse arrays, extras, and coercion", () => {
  let evaluations = 0;
  const rootProxy = new Proxy(semantic(), {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
    getPrototypeOf() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(() => canonicalAgentConfigurationV2(rootProxy), "INVALID_CONFIGURATION");

  const nestedProxy = semantic();
  (nestedProxy as { tools: unknown }).tools = new Proxy(nestedProxy.tools, {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(() => canonicalAgentConfigurationV2(nestedProxy), "INVALID_CONFIGURATION");

  const accessor = semantic() as unknown as Record<string, unknown>;
  Object.defineProperty(accessor, "prompt", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "hidden";
    },
  });
  expectError(() => canonicalAgentConfigurationV2(accessor), "INVALID_CONFIGURATION");
  assert.equal(evaluations, 0);

  const symbol = semantic() as SemanticConfiguration & Record<symbol, unknown>;
  Object.defineProperty(symbol, Symbol("hidden"), { value: true });
  expectError(() => canonicalAgentConfigurationV2(symbol), "INVALID_CONFIGURATION");

  const custom = semantic();
  Object.setPrototypeOf(custom, { inherited: true });
  expectError(() => canonicalAgentConfigurationV2(custom), "INVALID_CONFIGURATION");

  const sparse = new Array(1);
  expectError(
    () => canonicalAgentConfigurationV2({ ...semantic(), skills: sparse }),
    "INVALID_CONFIGURATION",
  );
  const extra = [TOOL_A];
  Object.defineProperty(extra, "hidden", { value: true });
  expectError(
    () => canonicalAgentConfigurationV2(semantic("", extra)),
    "INVALID_CONFIGURATION",
  );
  class ArraySubclass<T> extends Array<T> {}
  expectError(
    () => canonicalAgentConfigurationV2(semantic("", new ArraySubclass(TOOL_A))),
    "INVALID_CONFIGURATION",
  );
  const coercible = { toString: () => { evaluations += 1; return ""; } };
  expectError(
    () => canonicalAgentConfigurationV2({ ...semantic(), prompt: coercible }),
    "INVALID_CONFIGURATION",
  );
  assert.equal(evaluations, 0);
});

test("configuration semantic boundaries map only to INVALID_CONFIGURATION", () => {
  for (const candidate of [
    null,
    {},
    { ...semantic(), prompt: "x\0y" },
    { ...semantic(), prompt: "\ud800" },
    { ...semantic(), unexpected: true },
    { ...semantic(), policy: { ...NONE_POLICY, agentInvocation: "allow" } },
    semantic("", ["tmv_short"]),
    semantic("", [], ["skv_short"]),
  ]) {
    expectError(() => canonicalAgentConfigurationV2(candidate), "INVALID_CONFIGURATION");
  }
});

test("only locally proven configuration tokens enter resolved construction", async () => {
  const local = canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  const candidates: unknown[] = [
    null,
    {},
    { ...local },
    Object.freeze({
      configuration: local.configuration,
      configurationJson: local.configurationJson,
      configurationDigest: local.configurationDigest,
      schemaVersion: 1,
      copyConfigurationJsonBytes: local.copyConfigurationJsonBytes,
    }),
    new Proxy(local, {}),
  ];
  if (typeof structuredClone === "function") {
    candidates.push(structuredClone({
      configuration: local.configuration,
      configurationJson: local.configurationJson,
      configurationDigest: local.configurationDigest,
      schemaVersion: 1,
    }));
  }
  for (const candidate of candidates) {
    expectError(
      () => canonicalResolvedAgentConfigurationV2({
        configuration: candidate as CanonicalAgentConfigurationV2,
        toolManifestReferences: [reference(0, TOOL_A)],
        skillReferences: [],
      }),
      "INVALID_CONFIGURATION_TOKEN",
    );
  }

  const otherModule = await import(new URL(
    "./registry-configuration-v2.ts?foreign-token-owner=1",
    import.meta.url,
  ).href);
  const foreign = otherModule.canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: foreign,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );

  const foreignResolved = otherModule.canonicalResolvedAgentConfigurationV2({
    configuration: foreign,
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  });
  expectError(
    () => canonicalAgentConfigurationV2(foreignResolved),
    "INVALID_CONFIGURATION",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: foreignResolved,
      toolManifestReferences: foreignResolved.toolManifestReferences,
      skillReferences: foreignResolved.skillReferences,
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );
  assert.throws(
    () => otherModule.canonicalResolvedAgentConfigurationV2({
      configuration: local,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    (error: unknown) =>
      error instanceof Error &&
      Reflect.get(error, "code") === "INVALID_CONFIGURATION_TOKEN",
  );
});

test("reference sets close JSON order, kind, id, ordinal, digest, and exact shape before hashing", () => {
  const configuration = canonicalAgentConfigurationV2(semantic("", [TOOL_A, TOOL_C], [SKILL_B]));
  const validTools = [reference(0, TOOL_A), reference(1, TOOL_C, "33")];
  const validSkills = [reference(0, SKILL_B, "22")];
  const cases: readonly [string, readonly RegistryConfigurationV2Reference[], readonly RegistryConfigurationV2Reference[]][] = [
    ["missing", validTools.slice(0, 1), validSkills],
    ["extra", [...validTools, reference(2, TOOL_A)], validSkills],
    ["reordered", [validTools[1]!, validTools[0]!], validSkills],
    ["duplicate", [validTools[0]!, validTools[0]!], validSkills],
    ["wrong ordinal", [{ ...validTools[0]!, assetOrdinal: 1 }, validTools[1]!], validSkills],
    ["wrong id", [reference(0, TOOL_C), validTools[1]!], validSkills],
    ["wrong kind", [reference(0, SKILL_B), validTools[1]!], validSkills],
    ["wrong prefix", [reference(0, `bad_${"A".repeat(22)}`), validTools[1]!], validSkills],
    ["uppercase digest", [{ ...validTools[0]!, assetDigest: "AA".repeat(32) }, validTools[1]!], validSkills],
    ["short digest", [{ ...validTools[0]!, assetDigest: "11" }, validTools[1]!], validSkills],
    ["skill/tool crossing", validTools, [reference(0, TOOL_A, "22")]],
    ["extra skill", validTools, [...validSkills, reference(1, SKILL_B)]],
  ];
  for (const [label, toolManifestReferences, skillReferences] of cases) {
    const error = expectError(
      () => canonicalResolvedAgentConfigurationV2({
        configuration,
        toolManifestReferences,
        skillReferences,
      }),
      "INVALID_REFERENCE_SET",
    );
    assert.ok(error.message.length > 0, label);
  }

  for (const root of [
    null,
    {},
    { configuration, toolManifestReferences: validTools },
    { configuration, toolManifestReferences: validTools, skillReferences: validSkills, extra: true },
  ]) {
    expectError(
      () => canonicalResolvedAgentConfigurationV2(root as never),
      "INVALID_REFERENCE_SET",
    );
  }

  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [
        { ...validTools[0]!, assetOrdinal: -0 },
        validTools[1]!,
      ],
      skillReferences: validSkills,
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("reference capture never evaluates proxies or accessors and rejects sparse or extended arrays", () => {
  const configuration = canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  let evaluations = 0;
  const rootProxy = new Proxy({
    configuration,
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  }, {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2(rootProxy),
    "INVALID_REFERENCE_SET",
  );
  const rootAccessor: Record<string, unknown> = {
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  };
  Object.defineProperty(rootAccessor, "configuration", {
    enumerable: true,
    get() {
      evaluations += 1;
      return configuration;
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2(rootAccessor as never),
    "INVALID_REFERENCE_SET",
  );
  const proxy = new Proxy(reference(0, TOOL_A), {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [proxy],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  const accessor: Record<string, unknown> = {
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
  };
  Object.defineProperty(accessor, "assetDigest", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "11".repeat(32);
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [accessor as unknown as RegistryConfigurationV2Reference],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  assert.equal(evaluations, 0);

  const sparse = new Array(1) as RegistryConfigurationV2Reference[];
  expectError(
    () => canonicalResolvedAgentConfigurationV2({ configuration, toolManifestReferences: sparse, skillReferences: [] }),
    "INVALID_REFERENCE_SET",
  );
  const extended = [reference(0, TOOL_A)] as RegistryConfigurationV2Reference[] & { hidden?: boolean };
  extended.hidden = true;
  expectError(
    () => canonicalResolvedAgentConfigurationV2({ configuration, toolManifestReferences: extended, skillReferences: [] }),
    "INVALID_REFERENCE_SET",
  );
});

test("zero and 128 references are accepted while 129 is rejected", () => {
  const empty = resolveVector(VECTORS[0]!);
  assert.equal(empty.toolManifestReferences.length, 0);
  assert.equal(empty.skillReferences.length, 0);

  const ids = Array.from({ length: 128 }, (_, index) => `tmv_${index.toString(36).padStart(22, "0")}`);
  const skills = Array.from({ length: 128 }, (_, index) => `skv_${index.toString(36).padStart(22, "0")}`);
  const configuration = canonicalAgentConfigurationV2(semantic("", ids, skills));
  const resolved = canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: ids.map((id, index) => reference(index, id)),
    skillReferences: skills.map((id, index) => reference(index, id, "22")),
  });
  assert.equal(resolved.toolManifestReferences.length, 128);
  assert.equal(resolved.skillReferences.length, 128);

  expectError(
    () => canonicalAgentConfigurationV2(semantic("", [...ids, TOOL_A])),
    "INVALID_CONFIGURATION",
  );
  const tooMany = [...resolved.toolManifestReferences, reference(128, TOOL_A)];
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: tooMany,
      skillReferences: resolved.skillReferences,
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("stored parsing preserves exact canonical bytes and accepts offset and pooled views", () => {
  const vector = VECTORS[1]!;
  const exact = Buffer.from(vector.configurationJsonHex, "hex");
  const backing = Buffer.alloc(exact.byteLength + 2, 0x7f);
  exact.copy(backing, 1);
  const offset = new Uint8Array(backing.buffer, backing.byteOffset + 1, exact.byteLength);
  const parsedOffset = parseCanonicalResolvedAgentConfigurationV2({
    configurationJsonBytes: offset,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
  backing.fill(0);
  assert.equal(parsedOffset.resolvedBundleDigest, vector.resolvedBundleDigest);

  const poolFiller = Buffer.allocUnsafe(64);
  const first = Buffer.allocUnsafe(exact.byteLength);
  const second = Buffer.allocUnsafe(exact.byteLength);
  const pooled = first.buffer === poolFiller.buffer ? first : second;
  pooled.set(exact);
  assert.ok(pooled.buffer.byteLength >= pooled.byteLength);
  const parsedPooled = parseCanonicalResolvedAgentConfigurationV2({
    configurationJsonBytes: pooled,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
  assert.equal(parsedPooled.configurationDigest, vector.configurationDigest);
});

test("stored parsing rejects root, byte-view, shared, resizable, and detached attacks as corruption", () => {
  const vector = VECTORS[0]!;
  const exact = Buffer.from(vector.configurationJsonHex, "hex");
  let evaluations = 0;
  const accessor: Record<string, unknown> = {
    toolManifestReferences: [],
    skillReferences: [],
  };
  Object.defineProperty(accessor, "configurationJsonBytes", {
    enumerable: true,
    get() {
      evaluations += 1;
      return exact;
    },
  });
  for (const input of [
    null,
    {},
    accessor,
    new Proxy({ configurationJsonBytes: exact, toolManifestReferences: [], skillReferences: [] }, {
      ownKeys() {
        evaluations += 1;
        throw new Error("must not execute");
      },
    }),
  ]) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2(input as never),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
  assert.equal(evaluations, 0);

  class ByteSubclass extends Uint8Array {}
  const foreign = runInNewContext(`new Uint8Array([${[...exact].join(",")}])`) as Uint8Array;
  const byteCandidates: unknown[] = [
    exact.toString("utf8"),
    exact.buffer,
    new DataView(exact.buffer, exact.byteOffset, exact.byteLength),
    new ByteSubclass(exact),
    new Proxy(new Uint8Array(exact), {}),
    foreign,
    new Uint8Array(new SharedArrayBuffer(exact.byteLength)),
  ];
  const ResizableArrayBuffer = ArrayBuffer as unknown as {
    new(byteLength: number, options: { readonly maxByteLength: number }): ArrayBuffer;
  };
  const resizable = new ResizableArrayBuffer(exact.byteLength, { maxByteLength: exact.byteLength + 16 });
  if ((resizable as ArrayBuffer & { readonly resizable?: boolean }).resizable === true) {
    const view = new Uint8Array(resizable, 0, exact.byteLength);
    view.set(exact);
    byteCandidates.push(view);
  }
  const detached = new Uint8Array(exact);
  structuredClone(detached.buffer, { transfer: [detached.buffer] });
  byteCandidates.push(detached);
  for (const configurationJsonBytes of byteCandidates) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes: configurationJsonBytes as Uint8Array,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }

  Object.setPrototypeOf(foreign, Uint8Array.prototype);
  assert.equal(
    parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: foreign,
      toolManifestReferences: [],
      skillReferences: [],
    }).configurationDigest,
    vector.configurationDigest,
  );
});

test("stored parsing rejects malformed UTF-8, BOM, oversized input, and noncanonical JSON", () => {
  const vector = VECTORS[0]!;
  const canonical = Buffer.from(vector.configurationJsonHex, "hex");
  const malformed = [
    Buffer.from([0x80]),
    Buffer.from([0xc0, 0xaf]),
    Buffer.from([0xed, 0xa0, 0x80]),
    Buffer.from([0xe2, 0x82]),
    Buffer.from([0xf4, 0x90, 0x80, 0x80]),
  ];
  const canonicalText = canonical.toString("utf8");
  const noncanonical = [
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), canonical]),
    Buffer.from(` ${canonicalText}`),
    Buffer.from(`${canonicalText}\n`),
    Buffer.from(canonicalText.replace("{\"policy\"", "{\n\"policy\"")),
    Buffer.from(canonicalText.replace("\"prompt\":\"\"", "\"prompt\":\"\\u0000\"")),
    Buffer.from(canonicalText.replace("\"prompt\":\"\"", "\"prompt\":\"\\/\"")),
    Buffer.from(canonicalText.replace("\"policy\":", "\"prompt\":\"\",\"policy\":")),
    Buffer.from("{}"),
    Buffer.alloc(1_048_577, 0x20),
    ...malformed,
  ];
  for (const configurationJsonBytes of noncanonical) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }

  for (const [literal, escaped] of [
    ["\n", "\\u000a"],
    ["\n", "\\u000A"],
    [" ", "\\u2028"],
    [" ", "\\u2029"],
    ["﻿", "\\ufeff"],
  ] as const) {
    const rich = canonicalAgentConfigurationV2(semantic(literal));
    const alternate = Buffer.from(
      rich.configurationJson.replace(literal === "\n" ? "\\n" : literal, escaped),
      "utf8",
    );
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes: alternate,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
});

test("stored parse maps every reference disagreement to CORRUPT_STORED_CONFIGURATION", () => {
  const vector = VECTORS[1]!;
  const configurationJsonBytes = Buffer.from(vector.configurationJsonHex, "hex");
  let evaluations = 0;
  const accessor: Record<string, unknown> = {
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
  };
  Object.defineProperty(accessor, "assetDigest", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "11".repeat(32);
    },
  });
  for (const toolManifestReferences of [
    [],
    [reference(1, TOOL_A)],
    [reference(0, SKILL_B)],
    [reference(0, TOOL_A, "AA")],
    [accessor as unknown as RegistryConfigurationV2Reference],
    new Proxy([reference(0, TOOL_A)], {}),
  ]) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes,
        toolManifestReferences,
        skillReferences: vector.skillReferences,
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
  assert.equal(evaluations, 0);
});

test("intentional A,C JSON with C,A references is rejected before accepting the mutation digest", () => {
  const vector = VECTORS[2]!;
  const configuration = canonicalAgentConfigurationV2(vector.configuration);
  const swapped = [
    reference(0, TOOL_C, "33"),
    reference(1, TOOL_A, "11"),
  ];
  const independentlyFramed = Buffer.concat([
    Buffer.from(RESOLVED_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(Buffer.from(vector.configurationJsonHex, "hex").byteLength),
    Buffer.from(vector.configurationJsonHex, "hex"),
    u32be(2),
    ...swapped.map(independentReference),
    u32be(0),
  ]);
  assert.equal(
    digest(independentlyFramed),
    "efdb4e4dbb850e68e1e148eb005619910f674d2104db3fe732a50a3415cb8a5a",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: swapped,
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("all four public semantic error codes are stable", () => {
  expectError(() => canonicalAgentConfigurationV2(null), "INVALID_CONFIGURATION");
  const token = canonicalAgentConfigurationV2(semantic());
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: { ...token } as CanonicalAgentConfigurationV2,
      toolManifestReferences: [],
      skillReferences: [],
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: token,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  expectError(
    () => parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from("{}"),
      toolManifestReferences: [],
      skillReferences: [],
    }),
    "CORRUPT_STORED_CONFIGURATION",
  );
});

test("an unrelated runtime failure crosses the codec without semantic relabelling", () => {
  const descriptor = Object.getOwnPropertyDescriptor(Object, "getPrototypeOf");
  assert.ok(descriptor);
  const sentinel = new Error("runtime sentinel");
  let captured: unknown;
  Object.defineProperty(Object, "getPrototypeOf", {
    ...descriptor,
    value: () => {
      throw sentinel;
    },
  });
  try {
    canonicalAgentConfigurationV2(semantic());
  } catch (error) {
    captured = error;
  } finally {
    Object.defineProperty(Object, "getPrototypeOf", descriptor);
  }
  assert.equal(captured, sentinel);
  assert.equal(captured instanceof RegistryConfigurationV2Error, false);
});

test("stored decoding captures its intrinsic and never relabels later prototype poisoning", () => {
  const vector = VECTORS[0]!;
  const descriptor = Object.getOwnPropertyDescriptor(TextDecoder.prototype, "decode");
  assert.ok(descriptor);
  const sentinel = new Error("decoder prototype sentinel");
  Object.defineProperty(TextDecoder.prototype, "decode", {
    ...descriptor,
    value: () => {
      throw sentinel;
    },
  });
  try {
    const parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from(vector.configurationJsonHex, "hex"),
      toolManifestReferences: vector.toolManifestReferences,
      skillReferences: vector.skillReferences,
    });
    assert.equal(parsed.configurationDigest, vector.configurationDigest);
  } finally {
    Object.defineProperty(TextDecoder.prototype, "decode", descriptor);
  }
});
