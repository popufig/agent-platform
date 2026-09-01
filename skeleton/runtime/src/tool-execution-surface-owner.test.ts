import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
import * as ts from "typescript/unstable/ast";
import {
  API as TypeScriptApi,
  type Checker,
  SignatureKind,
  type Symbol as TsSymbol,
  SymbolFlags,
  type Type,
} from "typescript/unstable/sync";

const THIS_FILE = fileURLToPath(import.meta.url);
const SOURCE_ROOT = path.dirname(THIS_FILE);
const RUNTIME_ROOT = path.dirname(SOURCE_ROOT);
const SCRIPTS_ROOT = path.join(RUNTIME_ROOT, "scripts");
const TOOLS_FILE = path.join(SOURCE_ROOT, "tools.ts");
const MANIFEST_TOOLS_FILE = path.join(SOURCE_ROOT, "manifest-tools.ts");
const PACKAGE_JSON = path.join(RUNTIME_ROOT, "package.json");
const SOURCE_PATTERN = /\.[cm]?[jt]sx?$/u;
const TEST_SOURCE_PATTERN = /(?:^|\/)[^/]+\.test\.[cm]?[jt]sx?$/u;
const TOOL_FIELDS = Object.freeze(["description", "execute", "label", "name", "parameters"]);
const TOOL_TYPE_NAMES = new Set(["AgentTool", "LoadedTool"]);
const AGENT_TOOL_TYPE_NAMES = new Set(["AgentTool"]);
const STRUCTURAL_TOOL_SYMBOL_CACHE = new WeakMap<Checker, Map<number, boolean>>();
const TOOL_AUTHORITY_TYPE_CACHE = new WeakMap<Checker, Map<number, boolean>>();

type OwnerModule = "manifest-tools" | "tools";

interface ValueImport {
  readonly module: OwnerModule;
  readonly imported: string;
  readonly importer: string;
  readonly testOnly: boolean;
}

interface ToolAnalysis {
  readonly constructorOwners: readonly string[];
  readonly owners: readonly string[];
  readonly referenceFiles: readonly string[];
  readonly violations: readonly string[];
}

interface ConstructionShape {
  readonly erasedAny: boolean;
  readonly fields: Set<string>;
  readonly unknown: boolean;
}

interface UnresolvedRuntimeModuleSpecifier {
  readonly kind: "dynamic-import" | "require" | "require-escape";
  readonly node: ts.Node;
}

interface RuntimeValueModuleScan {
  readonly specifiers: readonly string[];
  readonly unresolved: readonly UnresolvedRuntimeModuleSpecifier[];
}

type ObjectCallKind = "assign" | "create" | "defineProperties" | "defineProperty" |
  "fromEntries" | "getOwnPropertyDescriptors" | "setPrototypeOf";

interface BooleanSccFrame {
  authority: boolean;
  index: number;
  lowlink: number;
}

function createBooleanSccEvaluator<Key, Node>(
  completed: Map<Key, boolean>,
  keyOf: (node: Node) => Key,
  evaluateNode: (node: Node) => boolean,
): (node: Node) => boolean {
  const frames = new Map<Key, BooleanSccFrame>();
  const componentStack: Key[] = [];
  const evaluationStack: Key[] = [];
  const onComponentStack = new Set<Key>();
  let nextIndex = 0;
  const evaluate = (node: Node): boolean => {
    const key = keyOf(node);
    const cached = completed.get(key);
    if (cached !== undefined) return cached;
    const parentKey = evaluationStack.at(-1);
    const activeFrame = frames.get(key);
    if (activeFrame !== undefined && onComponentStack.has(key)) {
      if (parentKey !== undefined) {
        const parentFrame = frames.get(parentKey);
        if (parentFrame !== undefined) {
          parentFrame.lowlink = Math.min(parentFrame.lowlink, activeFrame.index);
        }
      }
      return false;
    }
    const frame: BooleanSccFrame = {
      authority: false,
      index: nextIndex,
      lowlink: nextIndex,
    };
    nextIndex += 1;
    frames.set(key, frame);
    componentStack.push(key);
    onComponentStack.add(key);
    evaluationStack.push(key);
    try {
      frame.authority = evaluateNode(node);
    } finally {
      evaluationStack.pop();
    }
    if (frame.lowlink === frame.index) {
      const component: Key[] = [];
      let componentAuthority = false;
      while (componentStack.length > 0) {
        const member = componentStack.pop();
        if (member === undefined) break;
        onComponentStack.delete(member);
        component.push(member);
        componentAuthority ||= frames.get(member)?.authority === true;
        if (Object.is(member, key)) break;
      }
      for (const member of component) completed.set(member, componentAuthority);
    }
    if (parentKey !== undefined && onComponentStack.has(key)) {
      const parentFrame = frames.get(parentKey);
      if (parentFrame !== undefined) {
        parentFrame.lowlink = Math.min(parentFrame.lowlink, frame.lowlink);
      }
    }
    return completed.get(key) ?? false;
  };
  return evaluate;
}

function createBooleanFixedPointEvaluator<Key, Node>(
  completed: Map<Key, boolean>,
  keyOf: (node: Node) => Key,
  evaluateNode: (node: Node) => boolean,
): (node: Node) => boolean {
  const nodes = new Map<Key, Node>();
  const dependents = new Map<Key, Set<Key>>();
  const queue: Key[] = [];
  const queued = new Set<Key>();
  let activeParent: Key | undefined;
  let running = false;
  const schedule = (key: Key): void => {
    if (queued.has(key)) return;
    queued.add(key);
    queue.push(key);
  };
  const register = (node: Node): Key => {
    const key = keyOf(node);
    if (!nodes.has(key)) {
      nodes.set(key, node);
      if (!completed.has(key)) completed.set(key, false);
      schedule(key);
    }
    return key;
  };
  const evaluate = (node: Node): boolean => {
    const key = register(node);
    if (activeParent !== undefined) {
      let parents = dependents.get(key);
      if (parents === undefined) {
        parents = new Set<Key>();
        dependents.set(key, parents);
      }
      parents.add(activeParent);
    }
    if (running) return completed.get(key) === true;
    running = true;
    let cursor = 0;
    try {
      while (cursor < queue.length) {
        const currentKey = queue[cursor];
        cursor += 1;
        if (currentKey === undefined) break;
        queued.delete(currentKey);
        if (completed.get(currentKey) === true) continue;
        const current = nodes.get(currentKey);
        if (current === undefined) continue;
        activeParent = currentKey;
        const result = evaluateNode(current);
        activeParent = undefined;
        if (!result || completed.get(currentKey) === true) continue;
        completed.set(currentKey, true);
        for (const parent of dependents.get(currentKey) ?? []) schedule(parent);
      }
    } finally {
      if (cursor > 0) queue.splice(0, cursor);
      activeParent = undefined;
      running = false;
    }
    return completed.get(key) === true;
  };
  return evaluate;
}

const GATE2_DYNAMIC_IMPORT_EXCEPTION_SOURCE = `async function loadPiAiDeclaredDirectDependencies(): Promise<readonly string[]> {
  const packageJson = JSON.parse(readFileSync(piAiPackageJsonPath, "utf8")) as {
    dependencies?: Record<string, string>;
  };
  const dependencies = Object.keys(packageJson.dependencies ?? {}).sort();
  assert.ok(dependencies.length > 0, "pi-ai must declare the direct dependencies being tested");
  const requireFromPiAi = createRequire(piAiPackageJsonPath);
  for (const dependency of dependencies) {
    const entry = requireFromPiAi.resolve(dependency);
    await import(pathToFileURL(entry).href);
  }
  return dependencies;
}`;

function pathIsInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === "" || (relative !== ".." && !relative.startsWith(`..${path.sep}`));
}

function fileIdentity(filePath: string): string {
  const stat = fs.statSync(fs.realpathSync.native(filePath));
  return `${stat.dev}:${stat.ino}`;
}

function sourceLabel(filePath: string): string {
  if (pathIsInside(SOURCE_ROOT, filePath)) {
    return path.relative(SOURCE_ROOT, filePath).split(path.sep).join("/");
  }
  if (pathIsInside(SCRIPTS_ROOT, filePath)) {
    return `scripts/${path.relative(SCRIPTS_ROOT, filePath).split(path.sep).join("/")}`;
  }
  return path.relative(RUNTIME_ROOT, filePath).split(path.sep).join("/");
}

function sourceFiles(root: string, allowMissingRoot = false): readonly string[] {
  if (!fs.existsSync(root)) {
    if (allowMissingRoot) return [];
    throw new Error(`required source root is missing: ${root}`);
  }
  const realRoot = fs.realpathSync.native(root);
  const files: string[] = [];
  const visitedDirectories = new Set<string>();
  const visitedFiles = new Set<string>();

  const visit = (directory: string): void => {
    const directoryIdentity = fileIdentity(directory);
    if (visitedDirectories.has(directoryIdentity)) {
      throw new Error(`duplicate or cyclic source directory alias: ${directory}`);
    }
    visitedDirectories.add(directoryIdentity);
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const candidate = path.join(directory, entry.name);
      const realPath = fs.realpathSync.native(candidate);
      if (!pathIsInside(realRoot, realPath)) {
        throw new Error(`source alias escapes ${root}: ${candidate}`);
      }
      const stat = fs.statSync(realPath);
      if (stat.isDirectory()) {
        visit(realPath);
        continue;
      }
      if (!stat.isFile() || !SOURCE_PATTERN.test(entry.name)) continue;
      const identity = `${stat.dev}:${stat.ino}`;
      if (visitedFiles.has(identity)) throw new Error(`duplicate source-file alias: ${candidate}`);
      visitedFiles.add(identity);
      files.push(realPath);
    }
  };

  visit(realRoot);
  return files.sort();
}

function firstPartySourceFiles(): readonly string[] {
  return [...sourceFiles(SOURCE_ROOT), ...sourceFiles(SCRIPTS_ROOT, true)].sort();
}

function isTestSource(label: string): boolean {
  return TEST_SOURCE_PATTERN.test(label);
}

function constantPropertyExpression(expression: ts.Expression, checker?: Checker): string | undefined {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression) ||
    ts.isNumericLiteral(expression)) {
    return expression.text;
  }
  if (ts.isParenthesizedExpression(expression)) return constantPropertyExpression(expression.expression, checker);
  if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = constantPropertyExpression(expression.left, checker);
    const right = constantPropertyExpression(expression.right, checker);
    return left === undefined || right === undefined ? undefined : `${left}${right}`;
  }
  if (checker !== undefined) {
    const constant = checker.getConstantValue(expression);
    if (typeof constant === "string" || typeof constant === "number") return String(constant);
    const type = checker.getTypeAtLocation(expression);
    if (type?.isLiteralType() === true &&
      (typeof type.value === "string" || typeof type.value === "number")) {
      return String(type.value);
    }
  }
  return undefined;
}

function propertyNameText(name: ts.PropertyName | undefined, checker?: Checker): string | undefined {
  if (name === undefined) return undefined;
  if (ts.isComputedPropertyName(name)) return constantPropertyExpression(name.expression, checker);
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  return undefined;
}

function memberNames(
  node: ts.ObjectLiteralExpression | ts.ClassLikeDeclaration,
  checker?: Checker,
): ReadonlySet<string> {
  const names = new Set<string>();
  const members = ts.isObjectLiteralExpression(node) ? node.properties : node.members;
  for (const member of members) {
    if (ts.isSpreadAssignment(member)) continue;
    if (!("name" in member)) continue;
    const propertyName = member.name as ts.PropertyName | undefined;
    const name = propertyNameText(propertyName, checker);
    if (name !== undefined) names.add(name);
    else if (propertyName !== undefined && ts.isComputedPropertyName(propertyName)) names.add("<computed>");
  }
  if (checker !== undefined && members.some((member) =>
    "name" in member && member.name !== undefined && ts.isComputedPropertyName(member.name as ts.PropertyName))) {
    const type = checker.getTypeAtLocation(node);
    if (type !== undefined && !type.isErrorType()) {
      for (const property of checker.getPropertiesOfType(type)) names.add(property.name);
    }
  }
  return names;
}

function classInstanceMemberNames(
  node: ts.ClassLikeDeclaration,
  checker?: Checker,
  seenSymbols = new Set<number>(),
): ReadonlySet<string> {
  const names = new Set(memberNames(node, checker));
  if (checker === undefined) return names;
  if (node.name !== undefined) {
    const symbol = checker.getSymbolAtLocation(node.name);
    if (symbol !== undefined && !seenSymbols.has(symbol.id)) {
      seenSymbols.add(symbol.id);
      const instanceType = checker.getDeclaredTypeOfSymbol(symbol);
      if (!instanceType.isErrorType()) {
        for (const property of checker.getPropertiesOfType(instanceType)) names.add(property.name);
      }
    }
  }
  for (const clause of node.heritageClauses ?? []) {
    if (clause.token !== ts.SyntaxKind.ExtendsKeyword) continue;
    for (const heritageType of clause.types) {
      const symbol = checker.getSymbolAtLocation(heritageType.expression);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) continue;
      const nextSeen = new Set(seenSymbols);
      nextSeen.add(target.id);
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        if (declaration !== undefined && ts.isClassLikeDeclaration(declaration)) {
          for (const property of classInstanceMemberNames(declaration, checker, nextSeen)) names.add(property);
        }
      }
    }
  }
  return names;
}

function hasToolFields(names: ReadonlySet<string>): boolean {
  return TOOL_FIELDS.every((field) => names.has(field));
}

function hasToolMetadataFields(names: ReadonlySet<string>): boolean {
  return ["description", "label", "name", "parameters"].every((field) => names.has(field));
}

function hasToolClassFields(names: ReadonlySet<string>): boolean {
  return names.has("name") && names.has("parameters") && names.has("execute");
}

function unwrapExpression(expression: ts.Expression): ts.Expression {
  if (ts.isParenthesizedExpression(expression)) return unwrapExpression(expression.expression);
  if (ts.isAsExpression(expression)) return unwrapExpression(expression.expression);
  if (ts.isAssertionExpression(expression)) return unwrapExpression(expression.expression);
  if (ts.isNonNullExpression(expression)) return unwrapExpression(expression.expression);
  if (ts.isSatisfiesExpression(expression)) return unwrapExpression(expression.expression);
  return expression;
}

function isAuthorityAssignmentOperator(kind: ts.SyntaxKind): boolean {
  return kind === ts.SyntaxKind.EqualsToken ||
    kind === ts.SyntaxKind.BarBarEqualsToken ||
    kind === ts.SyntaxKind.AmpersandAmpersandEqualsToken ||
    kind === ts.SyntaxKind.QuestionQuestionEqualsToken;
}

function assignmentTargetLeaves(expression: ts.Expression): readonly ts.Expression[] {
  const target = unwrapExpression(expression);
  if (ts.isArrayLiteralExpression(target)) {
    return target.elements.flatMap((element) => {
      if (ts.isOmittedExpression(element)) return [];
      return assignmentTargetLeaves(ts.isSpreadElement(element) ? element.expression : element);
    });
  }
  if (ts.isObjectLiteralExpression(target)) {
    return target.properties.flatMap((property) => {
      if (ts.isPropertyAssignment(property)) return assignmentTargetLeaves(property.initializer);
      if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name)) {
        return [property.name];
      }
      if (ts.isSpreadAssignment(property)) return assignmentTargetLeaves(property.expression);
      return [];
    });
  }
  return [target];
}

function assignmentPatternDefaults(
  expression: ts.Expression,
): readonly { readonly source: ts.Expression; readonly target: ts.Expression }[] {
  const pattern = unwrapExpression(expression);
  if (ts.isArrayLiteralExpression(pattern)) {
    return pattern.elements.flatMap((element) => {
      if (ts.isOmittedExpression(element)) return [];
      return assignmentPatternDefaults(ts.isSpreadElement(element) ? element.expression : element);
    });
  }
  if (ts.isObjectLiteralExpression(pattern)) {
    return pattern.properties.flatMap((property) => {
      if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name) &&
        property.objectAssignmentInitializer !== undefined) {
        return [{ source: property.objectAssignmentInitializer, target: property.name }];
      }
      if (ts.isPropertyAssignment(property)) return assignmentPatternDefaults(property.initializer);
      if (ts.isSpreadAssignment(property)) return assignmentPatternDefaults(property.expression);
      return [];
    });
  }
  if (ts.isBinaryExpression(pattern) && pattern.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    return [
      { source: pattern.right, target: pattern.left },
      ...assignmentPatternDefaults(pattern.left),
    ];
  }
  return [];
}

function assignmentTargetContainsArrayDefault(expression: ts.Expression): boolean {
  const target = unwrapExpression(expression);
  if (ts.isArrayLiteralExpression(target)) {
    return assignmentPatternDefaults(target).length > 0 || target.elements.some((element) =>
      !ts.isOmittedExpression(element) && assignmentTargetContainsArrayDefault(
        ts.isSpreadElement(element) ? element.expression : element,
      ));
  }
  if (ts.isObjectLiteralExpression(target)) {
    return target.properties.some((property) => {
      if (ts.isPropertyAssignment(property)) return assignmentTargetContainsArrayDefault(property.initializer);
      if (ts.isSpreadAssignment(property)) return assignmentTargetContainsArrayDefault(property.expression);
      return false;
    });
  }
  if (ts.isBinaryExpression(target) && target.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    return assignmentTargetContainsArrayDefault(target.left);
  }
  return false;
}

function isAssertionOnAssignmentWithArrayDefault(
  node: ts.Node,
): node is ts.AsExpression | ts.TypeAssertion {
  if (!ts.isAsExpression(node) && !ts.isAssertionExpression(node)) return false;
  let current: ts.Node = node;
  while (ts.isParenthesizedExpression(current.parent) || ts.isAsExpression(current.parent) ||
    ts.isAssertionExpression(current.parent) || ts.isNonNullExpression(current.parent)) {
    current = current.parent;
  }
  if (!ts.isBinaryExpression(current.parent) || current.parent.right !== current ||
    current.parent.operatorToken.kind !== ts.SyntaxKind.EqualsToken) {
    return false;
  }
  return assignmentTargetContainsArrayDefault(current.parent.left);
}

function nearestNamedFunction(node: ts.Node): string {
  for (let parent = node.parent; parent !== undefined; parent = parent.parent) {
    if ((ts.isFunctionDeclaration(parent) || ts.isMethodDeclaration(parent)) && parent.name !== undefined) {
      return parent.name.getText();
    }
    if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) return parent.name.text;
  }
  return "<module>";
}

function terminalIdentifier(node: ts.Node): ts.Identifier | undefined {
  if (ts.isIdentifier(node)) return node;
  if (ts.isQualifiedName(node)) return node.right;
  if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.name)) return node.name;
  return undefined;
}

function typeMentionsNamedTool(
  type: ts.TypeNode | undefined,
  names: ReadonlySet<string>,
): boolean {
  if (type === undefined) return false;
  let found = false;
  const visit = (node: ts.Node): void => {
    if (found) return;
    const identifier = ts.isTypeReferenceNode(node)
      ? terminalIdentifier(node.typeName)
        : ts.isImportTypeNode(node) && node.qualifier !== undefined
          ? terminalIdentifier(node.qualifier)
        : ts.isExpressionWithTypeArguments(node)
          ? terminalIdentifier(unwrapExpression(node.expression))
          : undefined;
    if (identifier !== undefined && names.has(identifier.text)) {
      found = true;
      return;
    }
    node.forEachChild(visit);
  };
  visit(type);
  return found;
}

function typeMentionsTool(type: ts.TypeNode | undefined): boolean {
  return typeMentionsNamedTool(type, TOOL_TYPE_NAMES);
}

function toolBoundaryKind(
  type: ts.TypeNode | undefined,
  checker?: Checker,
  seenSymbols = new Set<number>(),
  substitutions = new Map<string, ts.TypeNode | null>(),
): "container" | "direct" | undefined {
  if (type === undefined) return undefined;
  if (ts.isNamedTupleMember(type)) {
    return toolBoundaryKind(type.type, checker, seenSymbols, substitutions);
  }
  if (ts.isParenthesizedTypeNode(type) || ts.isTypeOperatorNode(type) || ts.isOptionalTypeNode(type) ||
    ts.isRestTypeNode(type)) {
    return toolBoundaryKind(type.type, checker, seenSymbols, substitutions);
  }
  if (ts.isArrayTypeNode(type)) {
    return toolBoundaryKind(type.elementType, checker, seenSymbols, substitutions) === undefined
      ? undefined
      : "container";
  }
  if (ts.isTupleTypeNode(type)) {
    return type.elements.some((element) =>
      toolBoundaryKind(element, checker, seenSymbols, substitutions) !== undefined)
      ? "container"
      : undefined;
  }
  if (ts.isUnionTypeNode(type) || ts.isIntersectionTypeNode(type)) {
    const kinds = type.types.map((member) => toolBoundaryKind(member, checker, seenSymbols, substitutions));
    if (kinds.includes("direct")) return "direct";
    return kinds.includes("container") ? "container" : undefined;
  }
  if (ts.isTypeLiteralNode(type)) {
    const memberFields = new Set(type.members.map((member) =>
      "name" in member ? propertyNameText(member.name as ts.PropertyName | undefined) : undefined)
      .filter((name): name is string => name !== undefined));
    if (hasToolFields(memberFields)) return "direct";
    return type.members.some((member) => {
      if (!("type" in member)) return false;
      const memberSubstitutions = new Map(substitutions);
      const parameters = "typeParameters" in member
        ? member.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
        : undefined;
      for (const parameter of parameters ?? []) {
        memberSubstitutions.set(
          parameter.name.text,
          parameter.defaultType ?? parameter.constraint ?? null,
        );
      }
      return toolBoundaryKind(
        member.type as ts.TypeNode | undefined,
        checker,
        seenSymbols,
        memberSubstitutions,
      ) !== undefined;
    })
      ? "container"
      : undefined;
  }
  if (ts.isMappedTypeNode(type)) {
    return toolBoundaryKind(type.type, checker, seenSymbols, substitutions) === undefined
      ? undefined
      : "container";
  }
  if (ts.isIndexedAccessTypeNode(type)) {
    return toolBoundaryKind(type.objectType, checker, seenSymbols, substitutions) === undefined
      ? undefined
      : "container";
  }
  if (ts.isConditionalTypeNode(type)) {
    return toolBoundaryKind(type.trueType, checker, seenSymbols, substitutions) !== undefined ||
      toolBoundaryKind(type.falseType, checker, seenSymbols, substitutions) !== undefined
      ? "container"
      : undefined;
  }
  if (ts.isFunctionTypeNode(type) || ts.isConstructorTypeNode(type)) {
    const functionSubstitutions = new Map(substitutions);
    for (const parameter of type.typeParameters ?? []) {
      functionSubstitutions.set(
        parameter.name.text,
        parameter.defaultType ?? parameter.constraint ?? null,
      );
    }
    return toolBoundaryKind(type.type, checker, seenSymbols, functionSubstitutions);
  }
  if (ts.isTypeQueryNode(type)) {
    const symbol = checker?.getSymbolAtLocation(type.exprName);
    const target = symbol === undefined
      ? undefined
      : (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
    if (target === undefined || seenSymbols.has(target.id)) return undefined;
    const nextSeen = new Set(seenSymbols);
    nextSeen.add(target.id);
    for (const handle of target.declarations) {
      const declaration = handle.resolve();
      if (declaration === undefined) continue;
      if ("type" in declaration) {
        const kind = toolBoundaryKind(
          declaration.type as ts.TypeNode | undefined,
          checker,
          nextSeen,
          substitutions,
        );
        if (kind !== undefined) return kind;
      }
      if (ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined &&
        ts.isCallExpression(unwrapExpression(declaration.initializer))) {
        const signature = checker?.getResolvedSignature(unwrapExpression(declaration.initializer));
        const signatureDeclaration = (signature?.getTarget() ?? signature)?.declaration?.resolve();
        if (signatureDeclaration !== undefined && ts.isFunctionLikeDeclaration(signatureDeclaration)) {
          const kind = toolBoundaryKind(
            signatureDeclaration.type,
            checker,
            nextSeen,
            substitutions,
          );
          if (kind !== undefined) return kind;
        }
      }
    }
    return undefined;
  }
  if (!ts.isTypeReferenceNode(type)) return undefined;
  const unqualifiedName = ts.isIdentifier(type.typeName) ? type.typeName.text : undefined;
  if (unqualifiedName !== undefined && substitutions.has(unqualifiedName)) {
    const substitution = substitutions.get(unqualifiedName);
    if (substitution === null || substitution === undefined) return undefined;
    const nextSubstitutions = new Map(substitutions);
    nextSubstitutions.delete(unqualifiedName);
    return toolBoundaryKind(substitution, checker, seenSymbols, nextSubstitutions);
  }
  const finalName = terminalIdentifier(type.typeName)?.text;
  if (finalName === "AgentTool" || finalName === "LoadedTool") return "direct";
  if (type.typeArguments?.some((argument) =>
    toolBoundaryKind(argument, checker, seenSymbols, substitutions) !== undefined) === true) {
    return "container";
  }
  const symbol = checker?.getSymbolAtLocation(type.typeName);
  const target = symbol === undefined
    ? undefined
    : (symbol.flags & SymbolFlags.Alias) === 0
      ? symbol
      : checker?.getAliasedSymbol(symbol);
  if (target === undefined || seenSymbols.has(target.id)) return undefined;
  if (checker !== undefined && target.declarations.some((handle) => {
    const declaration = handle.resolve();
    return declaration !== undefined &&
      (ts.isInterfaceDeclaration(declaration) || ts.isTypeAliasDeclaration(declaration));
  })) {
    let checkerCache = STRUCTURAL_TOOL_SYMBOL_CACHE.get(checker);
    if (checkerCache === undefined) {
      checkerCache = new Map<number, boolean>();
      STRUCTURAL_TOOL_SYMBOL_CACHE.set(checker, checkerCache);
    }
    let structuralTool = checkerCache.get(target.id);
    if (structuralTool === undefined) {
      const declaredType = checker.getDeclaredTypeOfSymbol(target);
      structuralTool = !declaredType.isErrorType() &&
        hasToolFields(new Set(checker.getPropertiesOfType(declaredType).map((property) => property.name)));
      checkerCache.set(target.id, structuralTool);
    }
    if (structuralTool) return "direct";
  }
  const nextSeen = new Set(seenSymbols);
  nextSeen.add(target.id);
  for (const handle of target.declarations) {
    const declaration = handle.resolve();
    if (declaration === undefined) continue;
    if (ts.isTypeParameterDeclaration(declaration)) {
      const kind = toolBoundaryKind(declaration.constraint, checker, nextSeen, substitutions);
      if (kind !== undefined) return kind;
      continue;
    }
    if (ts.isInterfaceDeclaration(declaration)) {
      const memberFields = new Set(declaration.members.map((member) =>
        "name" in member ? propertyNameText(member.name as ts.PropertyName | undefined) : undefined)
        .filter((name): name is string => name !== undefined));
      if (hasToolFields(memberFields)) return "direct";
      if (declaration.members.some((member) =>
        {
          if (!("type" in member)) return false;
          const memberSubstitutions = new Map(substitutions);
          const parameters = "typeParameters" in member
            ? member.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
            : undefined;
          for (const parameter of parameters ?? []) {
            memberSubstitutions.set(
              parameter.name.text,
              parameter.defaultType ?? parameter.constraint ?? null,
            );
          }
          return toolBoundaryKind(
            member.type as ts.TypeNode | undefined,
            checker,
            nextSeen,
            memberSubstitutions,
          ) !== undefined;
        })) {
        return "container";
      }
      continue;
    }
    if (!ts.isTypeAliasDeclaration(declaration)) continue;
    const nextSubstitutions = new Map(substitutions);
    for (let index = 0; index < (declaration.typeParameters?.length ?? 0); index += 1) {
      const parameter = declaration.typeParameters?.[index];
      const argument = type.typeArguments?.[index];
      if (parameter !== undefined) {
        nextSubstitutions.set(
          parameter.name.text,
          argument ?? parameter.defaultType ?? parameter.constraint ?? null,
        );
      }
    }
    const kind = toolBoundaryKind(declaration.type, checker, nextSeen, nextSubstitutions);
    if (kind !== undefined) return kind;
  }
  return undefined;
}

function typeMentionsAgentTool(type: ts.TypeNode | undefined): boolean {
  return typeMentionsNamedTool(type, AGENT_TOOL_TYPE_NAMES);
}

function semanticToolShape(node: ts.Node, checker?: Checker): boolean {
  if (checker === undefined) return false;
  const type = checker.getTypeAtLocation(node);
  if (type === undefined || type.isErrorType()) return false;
  return hasToolFields(new Set(checker.getPropertiesOfType(type).map((property) => property.name)));
}

function semanticToolConstructor(node: ts.Node, checker?: Checker): boolean {
  if (checker === undefined) return false;
  const locationType = checker.getTypeAtLocation(node);
  const resolvedType = ts.isCallExpression(node)
    ? checker.getResolvedSignature(node) === undefined
      ? undefined
      : checker.getReturnTypeOfSignature(checker.getResolvedSignature(node)!)
    : undefined;
  const types = [locationType, resolvedType]
    .filter((type): type is NonNullable<typeof type> => type !== undefined && !type.isErrorType());
  return types.some((type) => checker.getSignaturesOfType(type, SignatureKind.Construct).some((signature) => {
    const instanceType = checker.getReturnTypeOfSignature(signature);
    return instanceType !== undefined && !instanceType.isErrorType() &&
      hasToolFields(new Set(checker.getPropertiesOfType(instanceType).map((property) => property.name)));
  }));
}

function semanticConstructionFields(node: ts.Node, checker?: Checker): Set<string> {
  if (checker === undefined) return new Set<string>();
  const type = checker.getTypeAtLocation(node);
  if (type === undefined || type.isErrorType()) return new Set<string>();
  const toolFields = new Set<string>(TOOL_FIELDS);
  return new Set(checker.getPropertiesOfType(type)
    .map((property) => property.name)
    .filter((property) => toolFields.has(property)));
}

function semanticAny(node: ts.Node, checker?: Checker): boolean {
  const type = checker?.getTypeAtLocation(node);
  return type?.isIntrinsicType() === true && type.intrinsicName === "any";
}

function expressionAssertsAny(expression: ts.Expression): boolean {
  if (ts.isParenthesizedExpression(expression) || ts.isNonNullExpression(expression)) {
    return expressionAssertsAny(expression.expression);
  }
  if (ts.isAsExpression(expression) || ts.isAssertionExpression(expression)) {
    return expression.type.kind === ts.SyntaxKind.AnyKeyword || expressionAssertsAny(expression.expression);
  }
  return false;
}

function expressionCarriesUnknownAny(expression: ts.Expression, checker?: Checker): boolean {
  if (semanticAny(expression, checker) || expressionAssertsAny(expression)) return true;
  if (ts.isParenthesizedExpression(expression) || ts.isNonNullExpression(expression) ||
    ts.isAsExpression(expression) || ts.isAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression)) {
    return expressionCarriesUnknownAny(expression.expression, checker);
  }
  return false;
}

function typeContainsAny(type: ts.TypeNode | undefined): boolean {
  if (type === undefined) return false;
  if (type.kind === ts.SyntaxKind.AnyKeyword) return true;
  if (ts.isParenthesizedTypeNode(type) || ts.isTypeOperatorNode(type) || ts.isOptionalTypeNode(type) ||
    ts.isRestTypeNode(type)) return typeContainsAny(type.type);
  if (ts.isArrayTypeNode(type)) return typeContainsAny(type.elementType);
  if (ts.isTupleTypeNode(type)) return type.elements.some((element) => typeContainsAny(element));
  if (ts.isUnionTypeNode(type) || ts.isIntersectionTypeNode(type)) {
    return type.types.some((member) => typeContainsAny(member));
  }
  if (ts.isTypeReferenceNode(type)) {
    return type.typeArguments?.some((argument) => typeContainsAny(argument)) ?? false;
  }
  return false;
}

function functionLikeName(node: ts.FunctionLikeDeclaration): string {
  if ((ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isFunctionExpression(node)) &&
    node.name !== undefined) {
    return node.name.getText();
  }
  if (ts.isVariableDeclaration(node.parent) && ts.isIdentifier(node.parent.name)) return node.parent.name.text;
  return nearestNamedFunction(node);
}

function functionIsCallArgumentCallback(node: ts.FunctionLikeDeclaration): boolean {
  let current: ts.Node = node;
  while (ts.isParenthesizedExpression(current.parent)) current = current.parent;
  return ts.isCallExpression(current.parent) && current.parent.arguments.some((argument) => argument === current);
}

function functionReturnsTool(node: ts.FunctionLikeDeclaration, checker?: Checker): boolean {
  if (functionIsCallArgumentCallback(node)) return false;
  if (node.type !== undefined && ts.isTypeReferenceNode(node.type) &&
    (terminalIdentifier(node.type.typeName)?.text === "AgentTool" ||
      terminalIdentifier(node.type.typeName)?.text === "LoadedTool")) {
    return true;
  }
  if (checker === undefined) return false;
  const signature = checker.getSignatureFromDeclaration(node);
  if (signature === undefined) return false;
  const returnType = checker.getReturnTypeOfSignature(signature);
  if (returnType === undefined || returnType.isErrorType()) return false;
  return hasToolFields(new Set(checker.getPropertiesOfType(returnType).map((property) => property.name)));
}

function contextMentionsTool(node: ts.ObjectLiteralExpression): boolean {
  const parent = node.parent;
  if ((ts.isAsExpression(parent) || ts.isSatisfiesExpression(parent)) && typeMentionsTool(parent.type)) {
    return true;
  }
  if (ts.isVariableDeclaration(parent) && typeMentionsTool(parent.type)) return true;
  for (let current: ts.Node | undefined = parent; current !== undefined; current = current.parent) {
    if (ts.isFunctionLikeDeclaration(current) && typeMentionsTool(current.type)) return true;
  }
  return false;
}

function toolBoundIdentifiers(sourceFile: ts.SourceFile): ReadonlySet<string> {
  const identifiers = new Set<string>();
  const visit = (node: ts.Node): void => {
    if ((ts.isParameterDeclaration(node) || ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) &&
      ts.isIdentifier(node.name) && typeMentionsTool(node.type)) {
      identifiers.add(node.name.text);
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return identifiers;
}

function expressionRefersToTool(
  expression: ts.Expression,
  identifiers: ReadonlySet<string>,
  checker?: Checker,
): boolean {
  const text = expression.getText();
  if (/\b(?:createBashTool|createReadTool|createWriteTool|toolFrom)\s*\(/u.test(text)) return true;
  if (checker !== undefined) {
    const type = checker.getTypeAtLocation(expression);
    if (type !== undefined && /\b(?:AgentTool|LoadedTool)\b/u.test(checker.typeToString(type, expression))) {
      return true;
    }
    return false;
  }
  for (const identifier of identifiers) {
    if (new RegExp(`\\b${identifier}\\b`, "u").test(text)) return true;
  }
  return false;
}

function expressionContextMentionsTool(node: ts.Expression, checker?: Checker): boolean {
  if (checker !== undefined) {
    const type = checker.getTypeAtLocation(node);
    if (type !== undefined && /\bAgentTool\b/u.test(checker.typeToString(type, node))) return true;
  }
  for (let current: ts.Node | undefined = node.parent; current !== undefined; current = current.parent) {
    if ((ts.isAsExpression(current) || ts.isSatisfiesExpression(current)) && typeMentionsTool(current.type)) {
      return true;
    }
    if (ts.isVariableDeclaration(current) && typeMentionsTool(current.type)) return true;
    if (ts.isFunctionLikeDeclaration(current) && typeMentionsTool(current.type)) return true;
  }
  return false;
}

function className(node: ts.ClassLikeDeclaration): string {
  return node.name?.text ?? "<anonymous-class>";
}

function analyzeToolSource(sourceFile: ts.SourceFile, label: string, checker?: Checker): ToolAnalysis {
  interface DynamicCandidate {
    erasedAny: boolean;
    readonly fields: Set<string>;
    readonly name: string;
    readonly origins: Set<string>;
    readonly position: number;
    dynamic: boolean;
    unknown: boolean;
  }

  const constructorOwners: string[] = [];
  const owners: string[] = [];
  const violations: string[] = [];
  const toolIdentifiers = toolBoundIdentifiers(sourceFile);
  const toolContainerIdentifiers = new Set<string>();
  const dynamicCandidates = new Map<string, DynamicCandidate>();
  const objectAssignAliases = new Set<string>();
  const objectCreateAliases = new Set<string>();
  const objectDefinePropertiesAliases = new Set<string>();
  const objectDefinePropertyAliases = new Set<string>();
  const objectFromEntriesAliases = new Set<string>();
  const objectGetDescriptorsAliases = new Set<string>();
  const objectSetPrototypeAliases = new Set<string>();
  const proxyConstructorAliases = new Set<string>();
  const thisAliasNames = new Set<string>();
  const thisAliasSymbols = new Set<number>();
  const sourceValueShadowNames = new Set<string>();
  const mutatedReadOnlyConsumerNames = new Set<string>();
  const readOnlyConsumerAliases = new Set<string>();
  let referencesToolType = false;

  const readOnlyConsumerOwnerName = (expression: ts.Expression): string | undefined => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped) &&
      (unwrapped.text === "console" || unwrapped.text === "JSON" || unwrapped.text === "Promise")) {
      return unwrapped.text;
    }
    if (ts.isPropertyAccessExpression(unwrapped) && ts.isIdentifier(unwrapExpression(unwrapped.expression)) &&
      ((unwrapExpression(unwrapped.expression) as ts.Identifier).text === "globalThis" ||
        (unwrapExpression(unwrapped.expression) as ts.Identifier).text === "global") &&
      (unwrapped.name.text === "console" || unwrapped.name.text === "JSON" ||
        unwrapped.name.text === "Promise")) {
      return unwrapped.name.text;
    }
    return undefined;
  };
  const collectSourceValueShadows = (node: ts.Node): void => {
    if ((ts.isVariableDeclaration(node) || ts.isParameterDeclaration(node) ||
      ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) &&
      node.name !== undefined && ts.isIdentifier(node.name)) {
      sourceValueShadowNames.add(node.name.text);
    }
    if (ts.isImportClause(node) && node.name !== undefined) sourceValueShadowNames.add(node.name.text);
    if (ts.isNamespaceImport(node) || ts.isImportSpecifier(node)) sourceValueShadowNames.add(node.name.text);
    if (ts.isBinaryExpression(node) && isAuthorityAssignmentOperator(node.operatorToken.kind)) {
      for (const target of assignmentTargetLeaves(node.left)) {
        const owner = readOnlyConsumerOwnerName(target) ??
          ((ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target))
            ? readOnlyConsumerOwnerName(target.expression)
            : undefined);
        if (owner !== undefined) mutatedReadOnlyConsumerNames.add(owner);
      }
    }
    if (ts.isCallExpression(node) && node.arguments[0] !== undefined) {
      const callee = unwrapExpression(node.expression);
      if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
        ts.isIdentifier(unwrapExpression(callee.expression))) {
        const owner = (unwrapExpression(callee.expression) as ts.Identifier).text;
        const method = ts.isPropertyAccessExpression(callee)
          ? callee.name.text
          : callee.argumentExpression === undefined
            ? undefined
            : constantPropertyExpression(callee.argumentExpression, checker);
        if ((owner === "Object" && (method === "assign" || method === "defineProperty" ||
          method === "defineProperties")) || (owner === "Reflect" &&
          (method === "defineProperty" || method === "deleteProperty" || method === "set"))) {
          const target = readOnlyConsumerOwnerName(node.arguments[0]);
          if (target !== undefined) mutatedReadOnlyConsumerNames.add(target);
          const root = unwrapExpression(node.arguments[0]);
          if (target === undefined && ts.isIdentifier(root) &&
            (root.text === "globalThis" || root.text === "global")) {
            if ((method === "defineProperty" || method === "set") && node.arguments[1] !== undefined) {
              const key = constantPropertyExpression(node.arguments[1], checker);
              if (key === "console" || key === "JSON" || key === "Promise") {
                mutatedReadOnlyConsumerNames.add(key);
              }
            }
            if (method === "assign") {
              for (const source of node.arguments.slice(1)) {
                const literal = unwrapExpression(source);
                if (!ts.isObjectLiteralExpression(literal)) continue;
                for (const property of literal.properties) {
                  if (!("name" in property)) continue;
                  const key = propertyNameText(property.name as ts.PropertyName | undefined, checker);
                  if (key === "console" || key === "JSON" || key === "Promise") {
                    mutatedReadOnlyConsumerNames.add(key);
                  }
                }
              }
            }
          }
        }
      }
    }
    node.forEachChild(collectSourceValueShadows);
  };
  collectSourceValueShadows(sourceFile);
  if (mutatedReadOnlyConsumerNames.has("Promise")) {
    violations.push(`${label}: Tool container read-only Promise boundary is source-mutated`);
  }

  const isThisAlias = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (unwrapped.kind === ts.SyntaxKind.ThisKeyword) return true;
    if (!ts.isIdentifier(unwrapped)) return false;
    const symbol = checker?.getSymbolAtLocation(unwrapped);
    return symbol === undefined ? thisAliasNames.has(unwrapped.text) : thisAliasSymbols.has(symbol.id);
  };
  const identifierKey = (identifier: ts.Identifier): string => {
    const shorthandValue = ts.isShorthandPropertyAssignment(identifier.parent) &&
      identifier.parent.name === identifier
      ? checker?.getShorthandAssignmentValueSymbol(identifier.parent)
      : undefined;
    const symbol = shorthandValue ?? checker?.getSymbolAtLocation(identifier);
    return symbol === undefined ? `name:${identifier.text}` : `symbol:${symbol.id}`;
  };
  let toolAuthorityTypeCache = checker === undefined ? undefined : TOOL_AUTHORITY_TYPE_CACHE.get(checker);
  if (checker !== undefined && toolAuthorityTypeCache === undefined) {
    toolAuthorityTypeCache = new Map<number, boolean>();
    TOOL_AUTHORITY_TYPE_CACHE.set(checker, toolAuthorityTypeCache);
  }
  const activeAuthorityReturnSignatures = new Set<string>();
  const activeDirectReturnSignatures = new Set<string>();
  const signatureDeclaration = (signature: ReturnType<Checker["getSignaturesOfType"]>[number]):
  ts.SignatureDeclaration | undefined => {
    const declaration = ((signature.getTarget() ?? signature).declaration ?? signature.declaration)?.resolve();
    return declaration !== undefined && ts.isSignatureDeclaration(declaration) ? declaration : undefined;
  };
  const signatureTraversalKey = (signature: ReturnType<Checker["getSignaturesOfType"]>[number]):
  string | undefined => {
    const declaration = signatureDeclaration(signature);
    if (declaration === undefined) return undefined;
    const fileName = declaration.getSourceFile().fileName.split(path.sep).join("/");
    return `${fileName}:${declaration.getStart()}:${declaration.getEnd()}`;
  };
  const signatureComesFromDependency = (
    signature: ReturnType<Checker["getSignaturesOfType"]>[number],
  ): boolean => {
    const declaration = signatureDeclaration(signature);
    if (declaration === undefined) return false;
    const fileName = declaration.getSourceFile().fileName.split(path.sep).join("/");
    return fileName.includes("/node_modules/");
  };
  const dependencySyntaxSymbolCache = new Map<string, boolean>();
  const dependencyQueriedSymbolCache = new Map<number, boolean>();
  const isTypeOnlyAlias = (symbol: TsSymbol): boolean => {
    if ((symbol.flags & SymbolFlags.Alias) === 0 || symbol.declarations.length === 0) return false;
    return symbol.declarations.every((handle) => {
      const declaration = handle.resolve();
      if (declaration === undefined) return false;
      if (ts.isExportDeclaration(declaration)) return declaration.isTypeOnly;
      if (ts.isExportSpecifier(declaration)) {
        const exportDeclaration = declaration.parent.parent;
        return declaration.isTypeOnly ||
          (ts.isExportDeclaration(exportDeclaration) && exportDeclaration.isTypeOnly);
      }
      if (ts.isImportEqualsDeclaration(declaration)) return declaration.isTypeOnly;
      if (ts.isImportClause(declaration)) {
        return declaration.phaseModifier === ts.SyntaxKind.TypeKeyword;
      }
      if (ts.isImportSpecifier(declaration)) {
        const importClause = declaration.parent.parent;
        return declaration.isTypeOnly ||
          (ts.isImportClause(importClause) &&
            importClause.phaseModifier === ts.SyntaxKind.TypeKeyword);
      }
      if (ts.isNamespaceImport(declaration)) {
        const importClause = declaration.parent;
        return ts.isImportClause(importClause) &&
          importClause.phaseModifier === ts.SyntaxKind.TypeKeyword;
      }
      return false;
    });
  };
  let evaluateDependencyQueriedSymbol = (_target: TsSymbol): boolean => false;
  const dependencyQueriedSymbolMentionsToolAuthority = (candidate: TsSymbol): boolean => {
    if (isTypeOnlyAlias(candidate)) return false;
    const target = (candidate.flags & SymbolFlags.Alias) === 0
      ? candidate
      : checker?.getAliasedSymbol(candidate);
    if (target === undefined || (target.flags & SymbolFlags.Value) === 0) return false;
    return evaluateDependencyQueriedSymbol(target);
  };
  const dependencyQueriedDeclarationMentionsToolAuthority = (
    declaration: ts.Node,
    seenSymbols: ReadonlySet<number>,
  ): boolean => {
    if (ts.isSourceFile(declaration) || ts.isModuleDeclaration(declaration)) {
      return false;
    }
    if (ts.isVariableStatement(declaration)) {
      return declaration.declarationList.declarations.some((entry) =>
        dependencyQueriedDeclarationMentionsToolAuthority(entry, seenSymbols));
    }
    if (ts.isImportEqualsDeclaration(declaration)) {
      if (ts.isExternalModuleReference(declaration.moduleReference)) return false;
      const symbol = checker?.getSymbolAtLocation(declaration.name);
      return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
    }
    if (ts.isExportDeclaration(declaration)) {
      if (declaration.isTypeOnly) return false;
      if (declaration.exportClause !== undefined) {
        if (ts.isNamedExports(declaration.exportClause)) {
          return declaration.exportClause.elements.some((element) => {
            if (element.isTypeOnly) return false;
            const symbol = checker?.getSymbolAtLocation(element.name);
            return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
          });
        }
        const symbol = checker?.getSymbolAtLocation(declaration.exportClause.name);
        return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
      }
      const moduleSymbol = declaration.moduleSpecifier === undefined
        ? undefined
        : checker?.getSymbolAtLocation(declaration.moduleSpecifier);
      return moduleSymbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(moduleSymbol);
    }
    if (ts.isExportAssignment(declaration)) {
      const symbol = checker?.getSymbolAtLocation(unwrapExpression(declaration.expression));
      return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
    }
    if ("type" in declaration && dependencyTypeNodeMentionsToolAuthority(
        declaration.type as ts.TypeNode | undefined,
        new Set(seenSymbols),
      )) {
      return true;
    }
    if (!ts.isInterfaceDeclaration(declaration) && !ts.isClassLikeDeclaration(declaration)) {
      return false;
    }
    const queriedSubstitutions = new Map<string, boolean>();
    for (const parameter of declaration.typeParameters ?? []) {
      const replacement = parameter.defaultType ?? parameter.constraint;
      queriedSubstitutions.set(
        parameter.name.text,
        replacement !== undefined && dependencyTypeNodeMentionsToolAuthority(
          replacement,
          new Set(seenSymbols),
          queriedSubstitutions,
        ),
      );
    }
    const memberFields = new Set(declaration.members.map((member) =>
      "name" in member ? propertyNameText(member.name as ts.PropertyName | undefined) : undefined)
      .filter((name): name is string => name !== undefined));
    return hasToolFields(memberFields) || declaration.members.some((member) => {
      if (!("type" in member)) return false;
      const memberSubstitutions = new Map(queriedSubstitutions);
      const memberParameters = "typeParameters" in member
        ? member.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
        : undefined;
      for (const parameter of memberParameters ?? []) {
        const replacement = parameter.defaultType ?? parameter.constraint;
        memberSubstitutions.set(
          parameter.name.text,
          replacement !== undefined && dependencyTypeNodeMentionsToolAuthority(
            replacement,
            new Set(seenSymbols),
            memberSubstitutions,
          ),
        );
      }
      return dependencyTypeNodeMentionsToolAuthority(
        member.type as ts.TypeNode | undefined,
        new Set(seenSymbols),
        memberSubstitutions,
      );
    }) || declaration.heritageClauses?.some((clause) => clause.types.some((heritage) =>
      dependencyTypeNodeMentionsToolAuthority(
        heritage,
        new Set(seenSymbols),
        queriedSubstitutions,
      ))) === true;
  };
  evaluateDependencyQueriedSymbol = createBooleanSccEvaluator(
    dependencyQueriedSymbolCache,
    (target) => target.id,
    (target) => {
      const declarationSeen = new Set<number>([target.id]);
      const moduleFlags = SymbolFlags.ValueModule | SymbolFlags.NamespaceModule;
      return ((target.flags & moduleFlags) !== 0 &&
        (checker?.getExportsOfModule(target) ?? []).some(
          dependencyQueriedSymbolMentionsToolAuthority,
        )) || target.declarations.some((handle) => {
        const declaration = handle.resolve();
        return declaration !== undefined && dependencyQueriedDeclarationMentionsToolAuthority(
          declaration,
          declarationSeen,
        );
      });
    },
  );
  interface DependencySyntaxTraversal {
    readonly substitutions: ReadonlyMap<string, boolean>;
    readonly target: TsSymbol;
    readonly typeArguments: readonly ts.TypeNode[] | undefined;
  }
  const dependencySyntaxTraversalKey = (traversal: DependencySyntaxTraversal): string =>
    `${traversal.target.id}:${traversal.typeArguments?.length ?? 0}:${[...traversal.substitutions.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}=${value ? 1 : 0}`).join(",")}`;
  let evaluateDependencySyntaxSymbol = (_traversal: DependencySyntaxTraversal): boolean => false;
  const dependencySyntaxSymbolMentionsToolAuthorityBody = (
    traversal: DependencySyntaxTraversal,
  ): boolean => {
    const { substitutions, target, typeArguments } = traversal;
    const nextSeen = new Set<number>([target.id]);
    return target.declarations.some((handle) => {
      const declaration = handle.resolve();
      if (declaration === undefined) return false;
      const nextSubstitutions = new Map<string, boolean>();
      const parameters = "typeParameters" in declaration
        ? declaration.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
        : undefined;
      for (let index = 0; index < (parameters?.length ?? 0); index += 1) {
        const parameter = parameters?.[index];
        if (parameter === undefined) continue;
        const argument = typeArguments?.[index];
        const replacement = argument ?? parameter.defaultType ?? parameter.constraint;
        nextSubstitutions.set(
          parameter.name.text,
          replacement !== undefined &&
            dependencyTypeNodeMentionsToolAuthority(replacement, new Set<number>(), new Map(substitutions)),
        );
      }
      if (ts.isTypeParameterDeclaration(declaration)) {
        return dependencyTypeNodeMentionsToolAuthority(
          declaration.defaultType ?? declaration.constraint,
          nextSeen,
          nextSubstitutions,
        );
      }
      if (ts.isTypeAliasDeclaration(declaration)) {
        return dependencyTypeNodeMentionsToolAuthority(declaration.type, nextSeen, nextSubstitutions);
      }
      if (ts.isInterfaceDeclaration(declaration) || ts.isClassLikeDeclaration(declaration)) {
        const memberFields = new Set(declaration.members.map((member) =>
          "name" in member ? propertyNameText(member.name as ts.PropertyName | undefined) : undefined)
          .filter((name): name is string => name !== undefined));
        return hasToolFields(memberFields) || declaration.members.some((member) => {
          if (!("type" in member)) return false;
          const memberSubstitutions = new Map(nextSubstitutions);
          const memberParameters = "typeParameters" in member
            ? member.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
            : undefined;
          for (const parameter of memberParameters ?? []) {
            const replacement = parameter.defaultType ?? parameter.constraint;
            memberSubstitutions.set(
              parameter.name.text,
              replacement !== undefined && dependencyTypeNodeMentionsToolAuthority(
                replacement,
                nextSeen,
                memberSubstitutions,
              ),
            );
          }
          return dependencyTypeNodeMentionsToolAuthority(
            member.type as ts.TypeNode | undefined,
            nextSeen,
            memberSubstitutions,
          );
        }) || declaration.heritageClauses?.some((clause) => clause.types.some((heritage) =>
          dependencyTypeNodeMentionsToolAuthority(
            heritage,
            nextSeen,
            nextSubstitutions,
          ))) === true;
      }
      return "type" in declaration && dependencyTypeNodeMentionsToolAuthority(
        declaration.type as ts.TypeNode | undefined,
        nextSeen,
        nextSubstitutions,
      );
    });
  };
  evaluateDependencySyntaxSymbol = createBooleanFixedPointEvaluator(
    dependencySyntaxSymbolCache,
    dependencySyntaxTraversalKey,
    dependencySyntaxSymbolMentionsToolAuthorityBody,
  );
  const dependencyTypeNodeMentionsToolAuthority = (
    type: ts.TypeNode | ts.ExpressionWithTypeArguments | undefined,
    seenSymbols = new Set<number>(),
    substitutions = new Map<string, boolean>(),
  ): boolean => {
    if (type === undefined) return false;
    if (ts.isNamedTupleMember(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.type, seenSymbols, substitutions);
    }
    if (ts.isParenthesizedTypeNode(type) || ts.isTypeOperatorNode(type) || ts.isOptionalTypeNode(type) ||
      ts.isRestTypeNode(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.type, seenSymbols, substitutions);
    }
    if (ts.isArrayTypeNode(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.elementType, seenSymbols, substitutions);
    }
    if (ts.isTupleTypeNode(type) || ts.isUnionTypeNode(type) || ts.isIntersectionTypeNode(type)) {
      const members = ts.isTupleTypeNode(type) ? type.elements : type.types;
      return members.some((member) =>
        dependencyTypeNodeMentionsToolAuthority(member, seenSymbols, substitutions));
    }
    if (ts.isTypeLiteralNode(type)) {
      const memberFields = new Set(type.members.map((member) =>
        "name" in member ? propertyNameText(member.name as ts.PropertyName | undefined) : undefined)
        .filter((name): name is string => name !== undefined));
      return hasToolFields(memberFields) || type.members.some((member) =>
        "type" in member && dependencyTypeNodeMentionsToolAuthority(
          member.type as ts.TypeNode | undefined,
          seenSymbols,
          substitutions,
        ));
    }
    if (ts.isMappedTypeNode(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.type, seenSymbols, substitutions);
    }
    if (ts.isIndexedAccessTypeNode(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.objectType, seenSymbols, substitutions);
    }
    if (ts.isConditionalTypeNode(type)) {
      return dependencyTypeNodeMentionsToolAuthority(type.trueType, seenSymbols, substitutions) ||
        dependencyTypeNodeMentionsToolAuthority(type.falseType, seenSymbols, substitutions);
    }
    if (ts.isFunctionTypeNode(type) || ts.isConstructorTypeNode(type)) {
      const functionSubstitutions = new Map(substitutions);
      for (const parameter of type.typeParameters ?? []) {
        const replacement = parameter.defaultType ?? parameter.constraint;
        functionSubstitutions.set(
          parameter.name.text,
          replacement === undefined
            ? false
            : dependencyTypeNodeMentionsToolAuthority(
              replacement,
              seenSymbols,
              functionSubstitutions,
            ),
        );
      }
      return dependencyTypeNodeMentionsToolAuthority(type.type, seenSymbols, functionSubstitutions);
    }
    if (ts.isTypeQueryNode(type)) {
      const symbol = checker?.getSymbolAtLocation(type.exprName);
      return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
    }
    if (ts.isImportTypeNode(type) && type.isTypeOf) {
      const reference = type.qualifier ??
        (ts.isLiteralTypeNode(type.argument) ? type.argument.literal : type.argument);
      const symbol = checker?.getSymbolAtLocation(reference);
      return symbol !== undefined && dependencyQueriedSymbolMentionsToolAuthority(symbol);
    }
    let referenceName: ts.Node;
    let typeArguments: readonly ts.TypeNode[] | undefined;
    if (ts.isTypeReferenceNode(type)) {
      referenceName = type.typeName;
      typeArguments = type.typeArguments;
    } else if (ts.isExpressionWithTypeArguments(type)) {
      referenceName = unwrapExpression(type.expression);
      while (ts.isElementAccessExpression(referenceName)) {
        referenceName = unwrapExpression(referenceName.expression);
      }
      typeArguments = type.typeArguments;
    } else if (ts.isImportTypeNode(type) && type.qualifier !== undefined) {
      referenceName = type.qualifier;
      typeArguments = type.typeArguments;
    } else {
      return false;
    }
    const finalName = terminalIdentifier(referenceName)?.text;
    const substitutionKey = ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName)
      ? type.typeName.text
      : ts.isExpressionWithTypeArguments(type) && ts.isIdentifier(referenceName)
        ? referenceName.text
        : undefined;
    const substitution = substitutionKey === undefined ? undefined : substitutions.get(substitutionKey);
    if (substitution !== undefined) return substitution;
    if (finalName === "AgentTool" || finalName === "LoadedTool") return true;
    if (typeArguments?.some((argument) =>
      dependencyTypeNodeMentionsToolAuthority(argument, seenSymbols, substitutions)) === true) {
      return true;
    }
    const symbol = checker?.getSymbolAtLocation(referenceName);
    const target = symbol === undefined
      ? undefined
      : (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
    return target !== undefined && evaluateDependencySyntaxSymbol({
      substitutions,
      target,
      typeArguments,
    });
  };
  const semanticDependencyArgumentCache = new Map<number, boolean>();
  let evaluateSemanticDependencyArgument = (_type: Type): boolean => false;
  const semanticDependencyArgumentMentionsToolAuthority = (type: Type): boolean =>
    evaluateSemanticDependencyArgument(type);
  const semanticDependencyArgumentMentionsToolAuthorityBody = (type: Type): boolean => {
    if (type.isUnionType() || type.isIntersectionType()) {
      return type.getTypes().some(semanticDependencyArgumentMentionsToolAuthority);
    }
    if (hasToolFields(new Set(checker?.getPropertiesOfType(type).map((property) => property.name) ?? []))) {
      return true;
    }
    const argumentsList = [
      ...type.getAliasTypeArguments(),
      ...(type.isTypeReference() ? checker?.getTypeArguments(type) ?? [] : []),
    ];
    if (argumentsList.some(semanticDependencyArgumentMentionsToolAuthority)) {
      return true;
    }
    return [
      ...(checker?.getSignaturesOfType(type, SignatureKind.Call) ?? []),
      ...(checker?.getSignaturesOfType(type, SignatureKind.Construct) ?? []),
    ].some((signature) => {
      const returnType = checker?.getReturnTypeOfSignature(signature);
      return returnType !== undefined && semanticDependencyArgumentMentionsToolAuthority(returnType);
    });
  };
  evaluateSemanticDependencyArgument = createBooleanSccEvaluator(
    semanticDependencyArgumentCache,
    (type) => type.id,
    semanticDependencyArgumentMentionsToolAuthorityBody,
  );
  const declaredToolAuthorityCache = new Map<string, boolean>();
  const declaredToolAuthorityScoped = (type: Type, admitSourceAuthored: boolean): boolean => {
    const cacheKey = `${type.id}:${admitSourceAuthored ? 1 : 0}`;
    const cachedType = declaredToolAuthorityCache.get(cacheKey);
    if (cachedType !== undefined) return cachedType;
    declaredToolAuthorityCache.set(cacheKey, false);
    const semanticArguments = [
      ...type.getAliasTypeArguments(),
      ...(type.isTypeReference() ? checker?.getTypeArguments(type) ?? [] : []),
    ];
    for (const symbol of [type.getAliasSymbol(), type.getSymbol()]) {
      if (symbol === undefined) continue;
      const declaresAuthority = symbol.declarations.some((handle) => {
        const declaration = handle.resolve();
        if (declaration === undefined) return false;
        const fileName = declaration.getSourceFile().fileName.split(path.sep).join("/");
        if (fileName.includes("/node_modules/typescript/") ||
          fileName.includes("/node_modules/@types/node/") ||
          (!fileName.includes("/node_modules/") && !admitSourceAuthored)) {
          return false;
        }
        const substitutions = new Map<string, boolean>();
        const parameters = "typeParameters" in declaration
          ? declaration.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
          : undefined;
        for (let index = 0; index < (parameters?.length ?? 0); index += 1) {
          const parameter = parameters?.[index];
          if (parameter === undefined) continue;
          const argument = semanticArguments[index];
          const replacement = argument === undefined
            ? dependencyTypeNodeMentionsToolAuthority(parameter.defaultType ?? parameter.constraint)
            : semanticDependencyArgumentMentionsToolAuthority(argument);
          substitutions.set(parameter.name.text, replacement);
        }
        if ("type" in declaration && dependencyTypeNodeMentionsToolAuthority(
          declaration.type as ts.TypeNode | undefined,
          new Set<number>(),
          substitutions,
        )) {
          return true;
        }
        if (ts.isInterfaceDeclaration(declaration) || ts.isClassLikeDeclaration(declaration)) {
          return declaration.members.some((member) => {
            if (!("type" in member)) return false;
            const memberSubstitutions = new Map(substitutions);
            const memberParameters = "typeParameters" in member
              ? member.typeParameters as readonly ts.TypeParameterDeclaration[] | undefined
              : undefined;
            for (const parameter of memberParameters ?? []) {
              const replacement = parameter.defaultType ?? parameter.constraint;
              memberSubstitutions.set(
                parameter.name.text,
                replacement !== undefined && dependencyTypeNodeMentionsToolAuthority(
                  replacement,
                  new Set<number>(),
                  memberSubstitutions,
                ),
              );
            }
            return dependencyTypeNodeMentionsToolAuthority(
              member.type as ts.TypeNode | undefined,
              new Set<number>(),
              memberSubstitutions,
            );
          }) || declaration.heritageClauses?.some((clause) => clause.types.some((heritage) =>
            dependencyTypeNodeMentionsToolAuthority(
              heritage,
              new Set<number>(),
              substitutions,
            ))) === true;
        }
        return false;
      });
      if (declaresAuthority) {
        declaredToolAuthorityCache.set(cacheKey, true);
        return true;
      }
    }
    declaredToolAuthorityCache.set(cacheKey, false);
    return false;
  };
  const typeDeclarationMentionsToolAuthority = (type: Type): boolean =>
    declaredToolAuthorityScoped(type, false);
  const sourceTypeDeclarationMentionsToolAuthority = (type: Type): boolean =>
    declaredToolAuthorityScoped(type, true);
  interface SemanticTypeTraversal {
    readonly location: ts.Node;
    readonly type: Type;
  }
  const completedToolAuthorityTypeCache = toolAuthorityTypeCache ?? new Map<number, boolean>();
  let evaluateCheckedType = (_traversal: SemanticTypeTraversal): boolean => false;
  const checkedTypeMentionsTool = (type: Type | undefined, location: ts.Node): boolean =>
    checker !== undefined && type !== undefined && !type.isErrorType() &&
      evaluateCheckedType({ location, type });
  const checkedTypeMentionsToolBody = (type: Type, location: ts.Node): boolean => {
    if (checker === undefined) return false;
    if (sourceTypeDeclarationMentionsToolAuthority(type)) return true;
    if (type.isTypeParameter()) {
      const constraint = checker.getBaseConstraintOfType(type);
      const defaults = type.getSymbol()?.declarations.flatMap((handle) => {
        const declaration = handle.resolve();
        if (declaration === undefined || !ts.isTypeParameterDeclaration(declaration) ||
          declaration.defaultType === undefined) {
          return [];
        }
        const defaultType = checker.getTypeAtLocation(declaration.defaultType);
        return defaultType === undefined ? [] : [defaultType];
      }) ?? [];
      if ((constraint !== undefined && checkedTypeMentionsTool(constraint, location)) ||
        defaults.some((defaultType) => checkedTypeMentionsTool(defaultType, location))) {
        return true;
      }
    }
    const members = type.isUnionType() || type.isIntersectionType() ? type.getTypes() : undefined;
    if (members?.some((member) => checkedTypeMentionsTool(member, location)) === true) {
      return true;
    }
    if (type.isTypeReference() && checker.getTypeArguments(type).some((argument) =>
      checkedTypeMentionsTool(argument, location))) {
      return true;
    }
    const signatures = [
      ...checker.getSignaturesOfType(type, SignatureKind.Call),
      ...checker.getSignaturesOfType(type, SignatureKind.Construct),
    ];
    if (signatures.some((signature) => {
      if (signatureComesFromDependency(signature)) return false;
      const returnType = checker.getReturnTypeOfSignature(signature);
      if (returnType === undefined) return false;
      const key = signatureTraversalKey(signature) ?? `return-type:${returnType.id}`;
      if (activeAuthorityReturnSignatures.has(key)) return false;
      activeAuthorityReturnSignatures.add(key);
      try {
        return checkedTypeMentionsTool(returnType, location);
      } finally {
        activeAuthorityReturnSignatures.delete(key);
      }
    })) {
      return true;
    }
    const properties = checker.getPropertiesOfType(type);
    return hasToolFields(new Set(properties.map((property) => property.name))) ||
      properties.some((property) => checkedTypeMentionsTool(checker.getTypeOfSymbol(property), location));
  };
  evaluateCheckedType = createBooleanSccEvaluator(
    completedToolAuthorityTypeCache,
    (traversal) => traversal.type.id,
    (traversal) => checkedTypeMentionsToolBody(traversal.type, traversal.location),
  );
  const directToolContainerTypeCache = new Map<number, boolean>();
  let evaluateDirectToolType = (_traversal: SemanticTypeTraversal): boolean => false;
  const checkedTypeContainsDirectTool = (type: Type | undefined, location: ts.Node): boolean =>
    checker !== undefined && type !== undefined && !type.isErrorType() &&
      evaluateDirectToolType({ location, type });
  const checkedTypeContainsDirectToolBody = (type: Type, location: ts.Node): boolean => {
    if (checker === undefined) return false;
    if (type.isTypeParameter()) {
      const constraint = checker.getBaseConstraintOfType(type);
      const defaults = type.getSymbol()?.declarations.flatMap((handle) => {
        const declaration = handle.resolve();
        if (declaration === undefined || !ts.isTypeParameterDeclaration(declaration) ||
          declaration.defaultType === undefined) {
          return [];
        }
        const defaultType = checker.getTypeAtLocation(declaration.defaultType);
        return defaultType === undefined ? [] : [defaultType];
      }) ?? [];
      if ((constraint !== undefined && checkedTypeContainsDirectTool(constraint, location)) ||
        defaults.some((defaultType) => checkedTypeContainsDirectTool(defaultType, location))) {
        return true;
      }
    }
    const members = type.isUnionType() || type.isIntersectionType() ? type.getTypes() : undefined;
    if (members?.some((member) => checkedTypeContainsDirectTool(member, location)) === true) {
      return true;
    }
    if (hasToolFields(new Set(checker.getPropertiesOfType(type).map((property) => property.name)))) {
      return true;
    }
    if (type.isTypeReference() && checker.getTypeArguments(type).some((argument) =>
      typeDeclarationMentionsToolAuthority(argument) || checkedTypeContainsDirectTool(argument, location))) {
      return true;
    }
    if ([
      ...checker.getSignaturesOfType(type, SignatureKind.Call),
      ...checker.getSignaturesOfType(type, SignatureKind.Construct),
    ].some((signature) => {
      if (signatureComesFromDependency(signature)) return false;
      const returnType = checker.getReturnTypeOfSignature(signature);
      if (returnType === undefined) return false;
      const key = signatureTraversalKey(signature) ?? `return-type:${returnType.id}`;
      if (activeDirectReturnSignatures.has(key)) return false;
      activeDirectReturnSignatures.add(key);
      try {
        return checkedTypeContainsDirectTool(returnType, location);
      } finally {
        activeDirectReturnSignatures.delete(key);
      }
    })) {
      return true;
    }
    return false;
  };
  evaluateDirectToolType = createBooleanSccEvaluator(
    directToolContainerTypeCache,
    (traversal) => traversal.type.id,
    (traversal) => checkedTypeContainsDirectToolBody(traversal.type, traversal.location),
  );
  const semanticTypeMentionsTool = (expression: ts.Expression): boolean =>
    checkedTypeMentionsTool(checker?.getTypeAtLocation(expression), expression);
  const tupleSyntaxSymbolCache = new Map<number, boolean>();
  const typeSyntaxContainsTuple = (type: ts.TypeNode, seenSymbols = new Set<number>()): boolean => {
    if (ts.isTupleTypeNode(type)) return true;
    let containsTuple = false;
    type.forEachChild((child) => {
      if (!containsTuple && ts.isTypeNode(child)) {
        containsTuple = typeSyntaxContainsTuple(child, seenSymbols);
      }
    });
    if (containsTuple || !ts.isTypeReferenceNode(type)) return containsTuple;
    const symbol = checker?.getSymbolAtLocation(type.typeName);
    const target = symbol === undefined
      ? undefined
      : (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
    if (target === undefined || seenSymbols.has(target.id)) return false;
    const cached = tupleSyntaxSymbolCache.get(target.id);
    if (cached !== undefined) return cached;
    const nextSeen = new Set(seenSymbols);
    nextSeen.add(target.id);
    const result = target.declarations.some((handle) => {
      const declaration = handle.resolve();
      return declaration !== undefined && ts.isTypeAliasDeclaration(declaration) &&
        typeSyntaxContainsTuple(declaration.type, nextSeen);
    });
    tupleSyntaxSymbolCache.set(target.id, result);
    return result;
  };
  const explicitIdentifierToolContainerCache = new Map<number, boolean | undefined>();
  const explicitIdentifierToolContainer = (identifier: ts.Identifier): boolean | undefined => {
    const symbol = checker?.getSymbolAtLocation(identifier);
    if (symbol === undefined) return undefined;
    if (explicitIdentifierToolContainerCache.has(symbol.id)) {
      return explicitIdentifierToolContainerCache.get(symbol.id);
    }
    for (const handle of symbol.declarations) {
      const declaration = handle.resolve();
      if (declaration === undefined || !("type" in declaration)) continue;
      const type = declaration.type as ts.TypeNode | undefined;
      if (type === undefined) continue;
      if (typeMentionsTool(type) && toolBoundaryKind(type, checker) === "container") {
        explicitIdentifierToolContainerCache.set(symbol.id, true);
        return true;
      }
      const containsTuple = typeSyntaxContainsTuple(type);
      if (containsTuple && toolBoundaryKind(type, checker) === "container") {
        explicitIdentifierToolContainerCache.set(symbol.id, true);
        return true;
      }
    }
    const result = undefined;
    explicitIdentifierToolContainerCache.set(symbol.id, result);
    return result;
  };
  const checkedTypeIsMutableContainer = (type: Type): boolean => {
    if (checker === undefined) return false;
    if (type.isUnionType()) return type.getTypes().some(checkedTypeIsMutableContainer);
    if (type.isIntrinsicType() && (type.intrinsicName === "any" || type.intrinsicName === "unknown")) {
      return true;
    }
    const properties = new Set(checker.getPropertiesOfType(type).map((property) => property.name));
    return ["add", "copyWithin", "fill", "push", "set", "splice", "unshift"]
      .some((method) => properties.has(method));
  };
  const semanticToolContainer = (expression: ts.Expression): boolean => {
    if (checker === undefined) return false;
    const type = checker.getTypeAtLocation(expression);
    if (type === undefined ||
      (!typeDeclarationMentionsToolAuthority(type) && !checkedTypeContainsDirectTool(type, expression))) {
      return false;
    }
    return checkedTypeIsMutableContainer(type);
  };
  const checkedTypeIsToolCarrier = (type: Type, location: ts.Node): boolean => {
    if (type.isUnionType()) return type.getTypes().some((member) => checkedTypeIsToolCarrier(member, location));
    if (type.isErrorType()) return false;
    const declaredAuthority = typeDeclarationMentionsToolAuthority(type);
    if (!declaredAuthority && !checkedTypeMentionsTool(type, location)) return false;
    if (declaredAuthority) return true;
    return checker?.getPropertiesOfType(type).some((property) => {
      const propertyType = checker.getTypeOfSymbol(property);
      return propertyType !== undefined &&
        (typeDeclarationMentionsToolAuthority(propertyType) ||
          checkedTypeMentionsTool(propertyType, location));
    }) === true ||
      [
        ...(checker?.getSignaturesOfType(type, SignatureKind.Call) ?? []),
        ...(checker?.getSignaturesOfType(type, SignatureKind.Construct) ?? []),
      ].some((signature) =>
        checkedTypeMentionsTool(checker?.getReturnTypeOfSignature(signature), location));
  };
  const semanticToolCarrier = (expression: ts.Expression): boolean => {
    if (checker === undefined || semanticToolShape(expression, checker)) return false;
    const type = checker.getTypeAtLocation(expression);
    return type !== undefined && checkedTypeIsToolCarrier(type, expression);
  };
  const expressionReferencesToolContainer = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
      if (toolContainerIdentifiers.has(identifierKey(unwrapped))) return true;
      const explicit = explicitIdentifierToolContainer(unwrapped);
      if (explicit !== undefined) return explicit;
    }
    if (semanticToolContainer(unwrapped) || semanticToolCarrier(unwrapped)) return true;
    return checker === undefined && ts.isIdentifier(unwrapped) && toolIdentifiers.has(unwrapped.text);
  };
  const expressionErasesToolContainer = (expression: ts.Expression): boolean =>
    expressionReferencesToolContainer(expression) && !semanticTypeMentionsTool(expression);
  const expressionHasTrackedToolContainerOrigin = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
      if (toolContainerIdentifiers.has(identifierKey(unwrapped))) return true;
      const explicit = explicitIdentifierToolContainer(unwrapped);
      return explicit ?? (semanticToolContainer(unwrapped) || semanticToolCarrier(unwrapped));
    }
    if (ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) {
      return semanticToolContainer(unwrapped) || semanticToolCarrier(unwrapped);
    }
    if (ts.isAwaitExpression(unwrapped)) {
      return expressionHasTrackedToolContainerOrigin(unwrapped.expression);
    }
    if (ts.isBinaryExpression(unwrapped)) {
      return expressionHasTrackedToolContainerOrigin(unwrapped.left) ||
        expressionHasTrackedToolContainerOrigin(unwrapped.right);
    }
    if (ts.isConditionalExpression(unwrapped)) {
      return expressionHasTrackedToolContainerOrigin(unwrapped.whenTrue) ||
        expressionHasTrackedToolContainerOrigin(unwrapped.whenFalse);
    }
    if (ts.isCallExpression(unwrapped)) {
      const callee = unwrapExpression(unwrapped.expression);
      const trackedInput = unwrapped.arguments.some((argument) =>
        !ts.isSpreadElement(argument) && expressionHasTrackedToolContainerOrigin(argument)) ||
        ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
          expressionHasTrackedToolContainerOrigin(callee.expression));
      return semanticToolContainer(unwrapped) || semanticToolCarrier(unwrapped) ||
        (trackedInput && semanticTypeMentionsTool(unwrapped));
    }
    if (ts.isNewExpression(unwrapped)) {
      return semanticToolContainer(unwrapped) || semanticToolCarrier(unwrapped);
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      return unwrapped.properties.some((property) => {
        if (ts.isPropertyAssignment(property)) {
          return expressionHasTrackedToolContainerOrigin(property.initializer);
        }
        if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name)) {
          return expressionHasTrackedToolContainerOrigin(property.name);
        }
        return ts.isSpreadAssignment(property) &&
          expressionHasTrackedToolContainerOrigin(property.expression);
      });
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      return unwrapped.elements.some((element) =>
        !ts.isOmittedExpression(element) && expressionHasTrackedToolContainerOrigin(
          ts.isSpreadElement(element) ? element.expression : element,
        ));
    }
    return false;
  };
  const contextualBoundaryErasesToolContainer = (expression: ts.Expression): boolean =>
    expressionHasTrackedToolContainerOrigin(expression) && checker !== undefined &&
    (() => {
      const contextual = checker.getContextualType(expression);
      return contextual !== undefined && !contextual.isErrorType() &&
        !checkedTypeMentionsTool(contextual, expression);
    })();
  const symbolDeclarationMatches = (node: ts.Node, pattern: RegExp): boolean => {
    const symbol = checker?.getSymbolAtLocation(node);
    if (symbol === undefined) return false;
    const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
    return target?.declarations.some((handle) => {
      const declaration = handle.resolve();
      return declaration !== undefined && pattern.test(
        declaration.getSourceFile().fileName.split(path.sep).join("/"),
      );
    }) === true;
  };
  const symbolResolvesToExactFunction = (
    node: ts.Node,
    filePath: string,
    name: string,
  ): boolean => {
    const symbol = checker?.getSymbolAtLocation(node);
    if (symbol === undefined) return false;
    const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
    return target?.declarations.some((handle) => {
      const declaration = handle.resolve();
      return declaration !== undefined && ts.isFunctionDeclaration(declaration) &&
        declaration.name?.text === name &&
        path.resolve(declaration.getSourceFile().fileName) === path.resolve(filePath);
    }) === true;
  };
  const symbolHasSourceDeclaration = (node: ts.Node): boolean => {
    const symbol = checker?.getSymbolAtLocation(node);
    if (symbol === undefined) return false;
    const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
    return target?.declarations.some((handle) =>
      handle.resolve()?.getSourceFile().fileName === sourceFile.fileName) === true ||
      symbol.declarations.some((handle) =>
        handle.resolve()?.getSourceFile().fileName === sourceFile.fileName);
  };
  const symbolComesFromNodeAssertImport = (node: ts.Node): boolean => {
    const symbol = checker?.getSymbolAtLocation(node);
    if (symbol === undefined) return false;
    return symbol.declarations.some((handle) => {
      let declaration = handle.resolve();
      while (declaration !== undefined && !ts.isImportDeclaration(declaration)) {
        declaration = declaration.parent;
      }
      return declaration !== undefined &&
        (literalModuleSpecifier(declaration.moduleSpecifier) === "node:assert" ||
          literalModuleSpecifier(declaration.moduleSpecifier) === "node:assert/strict");
    });
  };
  const approvedGlobalReadOnlyMember = (expression: ts.Expression): boolean => {
    const member = unwrapExpression(expression);
    if (!(ts.isPropertyAccessExpression(member) || ts.isElementAccessExpression(member)) ||
      !ts.isIdentifier(unwrapExpression(member.expression))) return false;
    const owner = unwrapExpression(member.expression) as ts.Identifier;
    const method = ts.isPropertyAccessExpression(member)
      ? member.name.text
      : member.argumentExpression === undefined
        ? undefined
        : constantPropertyExpression(member.argumentExpression, checker);
    if (owner.text === "JSON" && method === "stringify") {
      return !sourceValueShadowNames.has(owner.text) &&
        !mutatedReadOnlyConsumerNames.has(owner.text) && !symbolHasSourceDeclaration(owner);
    }
    if (owner.text === "Promise" && method === "resolve") {
      return !sourceValueShadowNames.has(owner.text) &&
        !mutatedReadOnlyConsumerNames.has(owner.text) && !symbolHasSourceDeclaration(owner);
    }
    return owner.text === "console" && method !== undefined &&
      ["debug", "dir", "error", "info", "log", "warn"].includes(method) &&
      !sourceValueShadowNames.has(owner.text) && !mutatedReadOnlyConsumerNames.has(owner.text) &&
      !symbolHasSourceDeclaration(owner);
  };
  const approvedReadOnlyToolContainerCall = (node: ts.CallExpression): boolean => {
    const callee = unwrapExpression(node.expression);
    if (approvedGlobalReadOnlyMember(callee)) return true;
    if (ts.isIdentifier(callee) && readOnlyConsumerAliases.has(identifierKey(callee))) return true;
    if (ts.isIdentifier(callee) && callee.text === "installPathPolicy" &&
      symbolResolvesToExactFunction(callee, path.join(SOURCE_ROOT, "path-policy.ts"), "installPathPolicy")) {
      return true;
    }
    if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(unwrapExpression(callee.expression))) {
      const owner = unwrapExpression(callee.expression) as ts.Identifier;
      if (["deepEqual", "deepStrictEqual", "equal", "ok", "strictEqual"].includes(callee.name.text) &&
        (symbolComesFromNodeAssertImport(owner) ||
          symbolDeclarationMatches(callee.name, /\/@types\/node\/assert(?:\/strict)?\.d\.ts$/u))) {
        return true;
      }
    }
    return ts.isIdentifier(callee) &&
      (symbolComesFromNodeAssertImport(callee) ||
        symbolDeclarationMatches(callee, /\/@types\/node\/assert(?:\/strict)?\.d\.ts$/u));
  };
  const declaredCallParameter = (
    node: ts.Node,
    index: number,
  ): { readonly declaration: ts.FunctionLikeDeclaration; readonly parameter: ts.ParameterDeclaration } | undefined => {
    const signature = checker?.getResolvedSignature(node);
    const declaration = (signature?.getTarget() ?? signature)?.declaration?.resolve();
    if (declaration === undefined || !ts.isFunctionLikeDeclaration(declaration)) return undefined;
    const parameters = declaration.parameters;
    const parameter = parameters[index] ?? (parameters.at(-1)?.dotDotDotToken !== undefined
      ? parameters.at(-1)
      : undefined);
    return parameter === undefined ? undefined : { declaration, parameter };
  };
  const declaredTypeParameters = (
    declaration: ts.FunctionLikeDeclaration,
  ): readonly ts.TypeParameterDeclaration[] => {
    const parameters = new Map<string, ts.TypeParameterDeclaration>();
    for (let current: ts.Node | undefined = declaration; current !== undefined; current = current.parent) {
      if (ts.isFunctionLikeDeclaration(current) || ts.isClassLikeDeclaration(current) ||
        ts.isInterfaceDeclaration(current) || ts.isTypeAliasDeclaration(current)) {
        for (const typeParameter of current.typeParameters ?? []) {
          if (!parameters.has(typeParameter.name.text)) {
            parameters.set(typeParameter.name.text, typeParameter);
          }
        }
      }
    }
    return [...parameters.values()];
  };
  const parameterReferencesDeclaredTypeParameter = (
    declaration: ts.FunctionLikeDeclaration,
    parameter: ts.ParameterDeclaration,
  ): boolean => {
    if (parameter.type === undefined) return false;
    const parameterText = parameter.type.getText(parameter.type.getSourceFile());
    return declaredTypeParameters(declaration).some((typeParameter) => {
      const escaped = typeParameter.name.text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "u").test(parameterText);
    });
  };
  const objectLiteralOriginsRetainDeclaredAuthority = (
    argument: ts.Expression,
    parameter: ts.ParameterDeclaration,
  ): boolean => {
    if (checker === undefined) return false;
    const literal = unwrapExpression(argument);
    if (!ts.isObjectLiteralExpression(literal)) return false;
    const parameterType = checker.getTypeAtLocation(parameter);
    if (parameterType === undefined || parameterType.isErrorType()) return false;
    let sawTrackedProperty = false;
    for (const property of literal.properties) {
      let key: string | undefined;
      let value: ts.Expression | undefined;
      if (ts.isPropertyAssignment(property)) {
        key = propertyNameText(property.name, checker);
        value = property.initializer;
      } else if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name)) {
        key = property.name.text;
        value = property.name;
      } else if (ts.isSpreadAssignment(property)) {
        value = property.expression;
      }
      if (value === undefined || !expressionHasTrackedToolContainerOrigin(value)) continue;
      sawTrackedProperty = true;
      if (key === undefined) return false;
      const symbol = checker.getPropertyOfType(parameterType, key);
      const propertyType = symbol === undefined
        ? undefined
        : checker.getTypeOfSymbolAtLocation(symbol, parameter);
      const declaredPropertyRetainsTool = symbol?.declarations.some((handle) => {
        const declaration = handle.resolve();
        return declaration !== undefined && "type" in declaration &&
          toolBoundaryKind(
            declaration.type as ts.TypeNode | undefined,
            checker,
          ) !== undefined;
      }) === true;
      if (!checkedTypeMentionsTool(propertyType, value) && !declaredPropertyRetainsTool) return false;
    }
    return sawTrackedProperty;
  };
  const crossesUnconstrainedGenericParameter = (
    node: ts.Node,
    index: number,
    argument: ts.Expression,
  ): boolean => {
    const resolved = declaredCallParameter(node, index);
    if (resolved === undefined) return false;
    const { declaration, parameter } = resolved;
    if (parameter.type === undefined) return false;
    if (objectLiteralOriginsRetainDeclaredAuthority(argument, parameter)) return false;
    const parameterText = parameter.type.getText(parameter.type.getSourceFile());
    return declaredTypeParameters(declaration).some((typeParameter) => {
      if (toolBoundaryKind(typeParameter.constraint, checker) !== undefined) return false;
      const escaped = typeParameter.name.text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "u").test(parameterText);
    });
  };
  const argumentBoundaryErasesToolContainer = (
    node: ts.Node,
    index: number,
    argument: ts.Expression,
  ): boolean => {
    if (!expressionHasTrackedToolContainerOrigin(argument)) return false;
    const contextual = checker?.getContextualType(argument);
    if (contextual !== undefined && !contextual.isErrorType() &&
      !checkedTypeMentionsTool(contextual, argument)) return true;
    if (crossesUnconstrainedGenericParameter(node, index, argument)) return true;
    if (contextual !== undefined && !contextual.isErrorType()) return false;
    const resolved = declaredCallParameter(node, index);
    return resolved !== undefined &&
      toolBoundaryKind(resolved.parameter.type, checker) === undefined &&
      !parameterReferencesDeclaredTypeParameter(resolved.declaration, resolved.parameter);
  };
  const typeDeclaresToolCollection = (type: ts.TypeNode | undefined): boolean => {
    if (type === undefined || !typeMentionsTool(type)) return false;
    if (ts.isParenthesizedTypeNode(type) || ts.isTypeOperatorNode(type) || ts.isOptionalTypeNode(type) ||
      ts.isRestTypeNode(type)) return typeDeclaresToolCollection(type.type);
    if (ts.isArrayTypeNode(type) || ts.isTupleTypeNode(type)) return true;
    if (!ts.isTypeReferenceNode(type)) return false;
    const collection = terminalIdentifier(type.typeName)?.text;
    return collection !== undefined &&
      ["Array", "Map", "ReadonlyArray", "ReadonlyMap", "ReadonlySet", "Set", "WeakMap", "WeakSet"]
        .includes(collection) &&
      type.typeArguments?.some((argument) => toolBoundaryKind(argument, checker) !== undefined) === true;
  };
  const mutatingContainerMethod = (expression: ts.Expression): string | undefined => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isPropertyAccessExpression(unwrapped)) return unwrapped.name.text;
    if (ts.isElementAccessExpression(unwrapped) && unwrapped.argumentExpression !== undefined) {
      return constantPropertyExpression(unwrapped.argumentExpression, checker);
    }
    return undefined;
  };
  const prototypeContainerMutator = (expression: ts.Expression): string | undefined => {
    const unwrapped = unwrapExpression(expression);
    if (!(ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped))) return undefined;
    const method = mutatingContainerMethod(unwrapped);
    if (method === undefined || !["add", "copyWithin", "fill", "push", "set", "splice", "unshift"]
      .includes(method)) return undefined;
    const prototype = unwrapExpression(unwrapped.expression);
    if (!(ts.isPropertyAccessExpression(prototype) || ts.isElementAccessExpression(prototype)) ||
      mutatingContainerMethod(prototype) !== "prototype" ||
      !ts.isIdentifier(unwrapExpression(prototype.expression))) return undefined;
    const owner = (unwrapExpression(prototype.expression) as ts.Identifier).text;
    return ["Array", "Map", "Set", "WeakMap", "WeakSet"].includes(owner) ? method : undefined;
  };
  const approvedManifestToolAppend = (node: ts.CallExpression): boolean => {
    if (label !== "manifest-tools.ts" || nearestNamedFunction(node) !== "loadManifestTools" ||
      node.arguments.length !== 1) return false;
    const callee = unwrapExpression(node.expression);
    if (!(ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) ||
      mutatingContainerMethod(callee) !== "push" ||
      !ts.isIdentifier(unwrapExpression(callee.expression)) ||
      (unwrapExpression(callee.expression) as ts.Identifier).text !== "tools") return false;
    const entry = unwrapExpression(node.arguments[0] as ts.Expression);
    if (!ts.isObjectLiteralExpression(entry)) return false;
    const names = entry.properties.map((property) =>
      "name" in property ? propertyNameText(property.name as ts.PropertyName | undefined, checker) : undefined)
      .filter((name): name is string => name !== undefined)
      .sort();
    if (names.join(",") !== "binding,manifest,sourcePath,tool") return false;
    const tool = entry.properties.find((property) =>
      "name" in property && propertyNameText(property.name as ts.PropertyName | undefined, checker) === "tool");
    if (tool === undefined || !ts.isPropertyAssignment(tool)) return false;
    const initializer = unwrapExpression(tool.initializer);
    return ts.isCallExpression(initializer) && ts.isIdentifier(unwrapExpression(initializer.expression)) &&
      (unwrapExpression(initializer.expression) as ts.Identifier).text === "toolFrom" &&
      initializer.arguments.length === 2 && initializer.arguments[0]?.getText(sourceFile) === "manifest" &&
      initializer.arguments[1]?.getText(sourceFile) === "env";
  };
  const candidateFor = (identifier: ts.Identifier): DynamicCandidate => {
    const key = identifierKey(identifier);
    const current = dynamicCandidates.get(key);
    if (current !== undefined) return current;
    const created: DynamicCandidate = {
      dynamic: false,
      erasedAny: false,
      fields: new Set<string>(),
      name: identifier.text,
      origins: new Set<string>(),
      position: identifier.getStart(sourceFile),
      unknown: false,
    };
    dynamicCandidates.set(key, created);
    return created;
  };
  const objectStaticMethod = (expression: ts.Expression): ObjectCallKind | undefined => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isPropertyAccessExpression(unwrapped) && ts.isIdentifier(unwrapped.expression) &&
      ((unwrapped.expression.text === "Object" &&
        (unwrapped.name.text === "assign" || unwrapped.name.text === "create" ||
          unwrapped.name.text === "defineProperties" || unwrapped.name.text === "defineProperty" ||
          unwrapped.name.text === "fromEntries" || unwrapped.name.text === "getOwnPropertyDescriptors" ||
          unwrapped.name.text === "setPrototypeOf")) ||
        (unwrapped.expression.text === "Reflect" && unwrapped.name.text === "setPrototypeOf"))) {
      return unwrapped.name.text as ObjectCallKind;
    }
    if (ts.isElementAccessExpression(unwrapped) && ts.isIdentifier(unwrapped.expression) &&
      (unwrapped.expression.text === "Object" || unwrapped.expression.text === "Reflect") &&
      unwrapped.argumentExpression !== undefined) {
      const key = constantPropertyExpression(unwrapped.argumentExpression, checker);
      if (unwrapped.expression.text === "Object" &&
        (key === "assign" || key === "create" || key === "defineProperties" || key === "defineProperty" ||
          key === "fromEntries" || key === "getOwnPropertyDescriptors" || key === "setPrototypeOf")) {
        return key;
      }
      if (unwrapped.expression.text === "Reflect" && key === "setPrototypeOf") return key;
    }
    return undefined;
  };
  const objectCallKind = (node: ts.CallExpression): ObjectCallKind | undefined => {
    const direct = objectStaticMethod(node.expression);
    if (direct !== undefined) return direct;
    const expression = unwrapExpression(node.expression);
    if (!ts.isIdentifier(expression)) return undefined;
    const key = identifierKey(expression);
    if (objectAssignAliases.has(key)) return "assign";
    if (objectCreateAliases.has(key)) return "create";
    if (objectDefinePropertiesAliases.has(key)) return "defineProperties";
    if (objectDefinePropertyAliases.has(key)) return "defineProperty";
    if (objectFromEntriesAliases.has(key)) return "fromEntries";
    if (objectGetDescriptorsAliases.has(key)) return "getOwnPropertyDescriptors";
    if (objectSetPrototypeAliases.has(key)) return "setPrototypeOf";
    return undefined;
  };
  const isProxyConstructorExpression = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
      return unwrapped.text === "Proxy" || proxyConstructorAliases.has(identifierKey(unwrapped));
    }
    if ((ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) &&
      ts.isIdentifier(unwrapExpression(unwrapped.expression)) &&
      (unwrapExpression(unwrapped.expression) as ts.Identifier).text === "globalThis") {
      const key = ts.isPropertyAccessExpression(unwrapped)
        ? unwrapped.name.text
        : unwrapped.argumentExpression === undefined
          ? undefined
          : constantPropertyExpression(unwrapped.argumentExpression, checker);
      return key === "Proxy";
    }
    return false;
  };
  const isReflectConstructCall = (node: ts.CallExpression): boolean => {
    const expression = unwrapExpression(node.expression);
    if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) {
      return expression.expression.text === "Reflect" && expression.name.text === "construct";
    }
    return ts.isElementAccessExpression(expression) && ts.isIdentifier(expression.expression) &&
      expression.expression.text === "Reflect" && expression.argumentExpression !== undefined &&
      constantPropertyExpression(expression.argumentExpression, checker) === "construct";
  };
  const callTargetDeclaresTool = (node: ts.CallExpression): boolean => {
    const symbol = checker?.getSymbolAtLocation(node.expression);
    const target = symbol === undefined
      ? undefined
      : (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
    if (target === undefined) return false;
    for (const handle of target.declarations) {
      const declaration = handle.resolve();
      if (declaration === undefined) continue;
      if (ts.isFunctionLikeDeclaration(declaration) && functionReturnsTool(declaration, checker)) return true;
      if (ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined &&
        ts.isFunctionLikeDeclaration(declaration.initializer) &&
        functionReturnsTool(declaration.initializer, checker)) {
        return true;
      }
    }
    return false;
  };
  const mixinConstructorFields = (
    expression: ts.Expression,
    seenSymbols = new Set<number>(),
  ): Set<string> => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isClassExpression(unwrapped)) return new Set(classInstanceMemberNames(unwrapped, checker));
    if (ts.isIdentifier(unwrapped)) {
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) return new Set<string>();
      const nextSeen = new Set(seenSymbols);
      nextSeen.add(target.id);
      const fields = new Set<string>();
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        if (declaration !== undefined && ts.isClassLikeDeclaration(declaration)) {
          for (const field of classInstanceMemberNames(declaration, checker)) fields.add(field);
        }
      }
      return fields;
    }
    if (!ts.isCallExpression(unwrapped)) return new Set<string>();
    const symbol = checker?.getSymbolAtLocation(unwrapped.expression);
    const target = symbol === undefined
      ? undefined
      : (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
    if (target === undefined || seenSymbols.has(target.id)) return new Set<string>();
    const nextSeen = new Set(seenSymbols);
    nextSeen.add(target.id);
    const returnedClasses: ts.ClassExpression[] = [];
    const collectReturnedClasses = (functionNode: ts.FunctionLikeDeclaration): void => {
      if (functionNode.body === undefined) return;
      if (ts.isClassExpression(functionNode.body)) {
        returnedClasses.push(functionNode.body);
        return;
      }
      if (!ts.isBlock(functionNode.body)) return;
      const inspect = (node: ts.Node): void => {
        if (node !== functionNode.body && ts.isFunctionLikeDeclaration(node)) return;
        if (ts.isReturnStatement(node) && node.expression !== undefined &&
          ts.isClassExpression(unwrapExpression(node.expression))) {
          returnedClasses.push(unwrapExpression(node.expression) as ts.ClassExpression);
        }
        node.forEachChild(inspect);
      };
      functionNode.body.forEachChild(inspect);
    };
    for (const handle of target.declarations) {
      const declaration = handle.resolve();
      if (declaration !== undefined && ts.isFunctionLikeDeclaration(declaration)) {
        collectReturnedClasses(declaration);
      }
      if (declaration !== undefined && ts.isVariableDeclaration(declaration) &&
        declaration.initializer !== undefined && ts.isFunctionLikeDeclaration(declaration.initializer)) {
        collectReturnedClasses(declaration.initializer);
      }
    }
    if (returnedClasses.length === 0) return new Set<string>();
    const fields = new Set<string>();
    for (const returnedClass of returnedClasses) {
      for (const field of classInstanceMemberNames(returnedClass, checker)) fields.add(field);
    }
    for (const argument of unwrapped.arguments) {
      for (const field of mixinConstructorFields(argument, nextSeen)) fields.add(field);
    }
    return fields;
  };
  const expressionArgumentErasesAny = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isArrayLiteralExpression(unwrapped)) {
      return expressionAssertsAny(expression) || unwrapped.elements.some((element) =>
        !ts.isOmittedExpression(element) && expressionArgumentErasesAny(element));
    }
    if (ts.isObjectLiteralExpression(unwrapped) && !expressionAssertsAny(expression)) return false;
    if (ts.isArrowFunction(unwrapped) || ts.isFunctionExpression(unwrapped)) {
      if (typeContainsAny(unwrapped.type)) return true;
      if (!ts.isBlock(unwrapped.body)) return expressionArgumentErasesAny(unwrapped.body);
      let erased = false;
      const inspect = (node: ts.Node): void => {
        if (node !== unwrapped.body && ts.isFunctionLikeDeclaration(node)) return;
        if (ts.isReturnStatement(node) && node.expression !== undefined) {
          erased ||= expressionArgumentErasesAny(node.expression);
        }
        node.forEachChild(inspect);
      };
      unwrapped.body.forEachChild(inspect);
      return erased;
    }
    if (ts.isConditionalExpression(unwrapped)) {
      return expressionArgumentErasesAny(unwrapped.whenTrue) ||
        expressionArgumentErasesAny(unwrapped.whenFalse);
    }
    if (ts.isIdentifier(unwrapped)) {
      const candidate = dynamicCandidates.get(identifierKey(unwrapped));
      if (candidate?.erasedAny === true) return true;
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target !== undefined) {
        for (const handle of target.declarations) {
          const declaration = handle.resolve();
          if (declaration !== undefined && "type" in declaration &&
            typeContainsAny(declaration.type as ts.TypeNode | undefined)) {
            return true;
          }
        }
      }
    }
    return expressionCarriesUnknownAny(expression, checker);
  };
  const transparentCollectionInputs = (node: ts.CallExpression): readonly ts.Expression[] => {
    const expression = unwrapExpression(node.expression);
    if (ts.isPropertyAccessExpression(expression)) {
      if (ts.isIdentifier(expression.expression) &&
        ((expression.expression.text === "Array" && (expression.name.text === "of" ||
          expression.name.text === "from")) ||
          (expression.expression.text === "Promise" && expression.name.text === "resolve"))) {
        return [...node.arguments];
      }
      if (expression.name.text === "concat" || expression.name.text === "map" ||
        expression.name.text === "flatMap") {
        return [expression.expression, ...node.arguments];
      }
    }
    if (ts.isElementAccessExpression(expression) && ts.isIdentifier(expression.expression) &&
      expression.expression.text === "Array" && expression.argumentExpression !== undefined) {
      const key = constantPropertyExpression(expression.argumentExpression, checker);
      if (key === "of" || key === "from") return [...node.arguments];
    }
    return [];
  };
  const knownConstructionShape = (
    expression: ts.Expression,
    seenSymbols = new Set<number>(),
  ): ConstructionShape => {
    const unwrapped = unwrapExpression(expression);
    const semanticFields = semanticConstructionFields(unwrapped, checker);
    const expressionErasesAny = expressionCarriesUnknownAny(expression, checker);
    if (semanticToolShape(unwrapped, checker)) {
      return {
        erasedAny: expressionErasesAny,
        fields: new Set(TOOL_FIELDS),
        unknown: expressionErasesAny,
      };
    }
    if (ts.isIdentifier(unwrapped)) {
      const local = dynamicCandidates.get(identifierKey(unwrapped));
      if (local !== undefined && (local.fields.size > 0 || local.unknown)) {
        return {
          erasedAny: expressionErasesAny || local.erasedAny,
          fields: new Set([...semanticFields, ...local.fields]),
          unknown: expressionErasesAny || local.unknown,
        };
      }
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      if (symbol === undefined) {
        return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
      }
      const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) {
        return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
      }
      const nextSeen = new Set(seenSymbols);
      nextSeen.add(target.id);
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      let resolvedInitializer = false;
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        const initializer = declaration !== undefined && ts.isExportAssignment(declaration)
          ? declaration.expression
          : declaration !== undefined &&
          (ts.isVariableDeclaration(declaration) || ts.isPropertyAssignment(declaration) ||
            ts.isParameterDeclaration(declaration))
            ? declaration.initializer
            : undefined;
        if (initializer === undefined) continue;
        resolvedInitializer = true;
        const shape = knownConstructionShape(initializer, nextSeen);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown: unknown || !resolvedInitializer };
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const element of unwrapped.elements) {
        if (ts.isOmittedExpression(element)) {
          unknown = true;
          continue;
        }
        const shape = knownConstructionShape(element, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      const fields = new Set([...semanticFields, ...memberNames(unwrapped, checker)]
        .filter((name) => name !== "<computed>"));
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const property of unwrapped.properties) {
        const inheritedExpression = ts.isSpreadAssignment(property)
          ? property.expression
          : ts.isPropertyAssignment(property) && propertyNameText(property.name, checker) === "__proto__"
            ? property.initializer
            : undefined;
        if (inheritedExpression === undefined) continue;
        const shape = knownConstructionShape(inheritedExpression, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "assign") {
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const argument of unwrapped.arguments) {
        const shape = knownConstructionShape(argument, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "defineProperty") {
      const target = unwrapped.arguments[0];
      const shape = target === undefined
        ? { erasedAny: false, fields: new Set<string>(), unknown: false }
        : knownConstructionShape(target, seenSymbols);
      const fields = new Set([...semanticFields, ...shape.fields]);
      const key = unwrapped.arguments[1] === undefined
        ? undefined
        : constantPropertyExpression(unwrapped.arguments[1], checker);
      if (key !== undefined) fields.add(key);
      return {
        erasedAny: expressionErasesAny || shape.erasedAny,
        fields,
        unknown: expressionErasesAny || shape.unknown,
      };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "getOwnPropertyDescriptors") {
      const target = unwrapped.arguments[0];
      if (target === undefined) {
        return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
      }
      const shape = knownConstructionShape(target, seenSymbols);
      return {
        erasedAny: expressionErasesAny || shape.erasedAny,
        fields: new Set([...semanticFields, ...shape.fields]),
        unknown: expressionErasesAny || shape.unknown,
      };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "defineProperties") {
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const argument of unwrapped.arguments.slice(0, 2)) {
        const shape = knownConstructionShape(argument, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "fromEntries") {
      const fields = new Set(semanticFields);
      const entries = unwrapped.arguments[0] === undefined
        ? undefined
        : unwrapExpression(unwrapped.arguments[0]);
      let exactLiteralEntries = entries !== undefined && ts.isArrayLiteralExpression(entries);
      if (entries !== undefined && ts.isArrayLiteralExpression(entries)) {
        for (const entry of entries.elements) {
          if (ts.isOmittedExpression(entry)) {
            exactLiteralEntries = false;
            continue;
          }
          const tuple = unwrapExpression(entry);
          if (!ts.isArrayLiteralExpression(tuple) || tuple.elements[0] === undefined ||
            ts.isOmittedExpression(tuple.elements[0])) {
            exactLiteralEntries = false;
            continue;
          }
          const key = constantPropertyExpression(tuple.elements[0], checker);
          if (key === undefined) exactLiteralEntries = false;
          else fields.add(key);
        }
      }
      // Even a literal entry list crosses a dictionary-producing API whose lib type can
      // erase missing required fields (notably the empty-list overload). Keep it unknown
      // so a declared Tool boundary fails closed; exact Tool keys are still recognized
      // above and reported as a concrete construction.
      return { erasedAny: expressionErasesAny && !exactLiteralEntries, fields, unknown: true };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "setPrototypeOf") {
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const argument of unwrapped.arguments.slice(0, 2)) {
        const shape = knownConstructionShape(argument, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isCallExpression(unwrapped) && objectCallKind(unwrapped) === "create") {
      const fields = new Set(semanticFields);
      let erasedAny = expressionErasesAny;
      let unknown = expressionErasesAny;
      for (const argument of unwrapped.arguments.slice(0, 2)) {
        const shape = knownConstructionShape(argument, seenSymbols);
        for (const field of shape.fields) fields.add(field);
        erasedAny ||= shape.erasedAny;
        unknown ||= shape.unknown;
      }
      return { erasedAny, fields, unknown };
    }
    if (ts.isCallExpression(unwrapped) && isReflectConstructCall(unwrapped) &&
      unwrapped.arguments[0] !== undefined && isProxyConstructorExpression(unwrapped.arguments[0])) {
      const constructorArguments = unwrapped.arguments[1] === undefined
        ? undefined
        : unwrapExpression(unwrapped.arguments[1]);
      const target = constructorArguments !== undefined && ts.isArrayLiteralExpression(constructorArguments) &&
        constructorArguments.elements[0] !== undefined &&
        !ts.isOmittedExpression(constructorArguments.elements[0])
        ? constructorArguments.elements[0]
        : undefined;
      const targetShape = target === undefined
        ? { erasedAny: false, fields: new Set<string>(), unknown: true }
        : knownConstructionShape(target, seenSymbols);
      const fields = new Set([...semanticFields, ...targetShape.fields]);
      const handler = constructorArguments !== undefined && ts.isArrayLiteralExpression(constructorArguments) &&
        constructorArguments.elements[1] !== undefined &&
        !ts.isOmittedExpression(constructorArguments.elements[1])
        ? constructorArguments.elements[1]
        : undefined;
      if (handler !== undefined) {
        const inspect = (node: ts.Node): void => {
          if (ts.isIdentifier(node)) {
            const shape = knownConstructionShape(node, seenSymbols);
            for (const field of shape.fields) fields.add(field);
          }
          node.forEachChild(inspect);
        };
        inspect(handler);
      }
      return {
        erasedAny: expressionErasesAny || targetShape.erasedAny,
        fields,
        unknown: expressionErasesAny || targetShape.unknown,
      };
    }
    if (ts.isCallExpression(unwrapped)) {
      const symbol = checker?.getSymbolAtLocation(unwrapped.expression);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) {
        return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
      }
      const nextSeen = new Set(seenSymbols);
      nextSeen.add(target.id);
      const returnShapes: ConstructionShape[] = [];
      const collectFunctionReturns = (functionNode: ts.FunctionLikeDeclaration): void => {
        if (functionNode.body === undefined) return;
        if (!ts.isBlock(functionNode.body)) {
          returnShapes.push(knownConstructionShape(functionNode.body, nextSeen));
          return;
        }
        const inspect = (current: ts.Node): void => {
          if (current !== functionNode.body && ts.isFunctionLikeDeclaration(current)) return;
          if (ts.isReturnStatement(current) && current.expression !== undefined) {
            returnShapes.push(knownConstructionShape(current.expression, nextSeen));
          }
          current.forEachChild(inspect);
        };
        functionNode.body.forEachChild(inspect);
      };
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        if (declaration === undefined) continue;
        if (ts.isFunctionLikeDeclaration(declaration)) collectFunctionReturns(declaration);
        if (ts.isVariableDeclaration(declaration) && declaration.initializer !== undefined &&
          ts.isFunctionLikeDeclaration(declaration.initializer)) {
          collectFunctionReturns(declaration.initializer);
        }
      }
      if (returnShapes.length === 0) {
        const transparentInputs = transparentCollectionInputs(unwrapped);
        return {
          erasedAny: expressionErasesAny ||
            transparentInputs.some((argument) => expressionArgumentErasesAny(argument)),
          fields: semanticFields,
          unknown: true,
        };
      }
      const fields = new Set([...semanticFields, ...returnShapes[0]!.fields]);
      for (const field of [...fields]) {
        if (!semanticFields.has(field) && returnShapes.some((candidate) => !candidate.fields.has(field))) {
          fields.delete(field);
        }
      }
      return {
        erasedAny: expressionErasesAny || returnShapes.some((candidate) => candidate.erasedAny),
        fields,
        unknown: expressionErasesAny || returnShapes.some((candidate) => candidate.unknown),
      };
    }
    if (ts.isNewExpression(unwrapped) && isProxyConstructorExpression(unwrapped.expression)) {
      const target = unwrapped.arguments?.[0];
      const targetShape = target === undefined
        ? { erasedAny: false, fields: new Set<string>(), unknown: true }
        : knownConstructionShape(target, seenSymbols);
      const fields = new Set([...semanticFields, ...targetShape.fields]);
      const handler = unwrapped.arguments?.[1];
      if (handler !== undefined) {
        const inspect = (node: ts.Node): void => {
          if (ts.isIdentifier(node)) {
            const shape = knownConstructionShape(node, seenSymbols);
            for (const field of shape.fields) fields.add(field);
          }
          node.forEachChild(inspect);
        };
        inspect(handler);
      }
      return {
        erasedAny: expressionErasesAny || targetShape.erasedAny,
        fields,
        unknown: expressionErasesAny || targetShape.unknown,
      };
    }
    if (ts.isNewExpression(unwrapped)) {
      const symbol = checker?.getSymbolAtLocation(unwrapped.expression);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) {
        return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
      }
      const fields = new Set(semanticFields);
      let resolvedClass = false;
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        if (declaration !== undefined && ts.isClassLikeDeclaration(declaration)) {
          resolvedClass = true;
          for (const field of classInstanceMemberNames(declaration, checker)) {
            if (field !== "<computed>") fields.add(field);
          }
        }
      }
      return {
        erasedAny: expressionErasesAny,
        fields,
        unknown: expressionErasesAny || !resolvedClass,
      };
    }
    if (ts.isConditionalExpression(unwrapped)) {
      const whenTrue = knownConstructionShape(unwrapped.whenTrue, seenSymbols);
      const whenFalse = knownConstructionShape(unwrapped.whenFalse, seenSymbols);
      const fields = new Set([...semanticFields, ...whenTrue.fields]
        .filter((field) => semanticFields.has(field) || whenFalse.fields.has(field)));
      return {
        erasedAny: expressionErasesAny || whenTrue.erasedAny || whenFalse.erasedAny,
        fields,
        unknown: expressionErasesAny || whenTrue.unknown || whenFalse.unknown,
      };
    }
    return { erasedAny: expressionErasesAny, fields: semanticFields, unknown: true };
  };
  const constructionOrigins = (
    expression: ts.Expression,
    seenSymbols = new Set<number>(),
  ): Set<string> => {
    const unwrapped = unwrapExpression(expression);
    const origin = `${sourceLabel(unwrapped.getSourceFile().fileName)}:${unwrapped.getStart()}`;
    const origins = new Set<string>();
    const addOrigins = (candidate: ts.Expression, seen = seenSymbols): void => {
      for (const value of constructionOrigins(candidate, seen)) origins.add(value);
    };
    if (ts.isAwaitExpression(unwrapped) || ts.isSpreadElement(unwrapped)) {
      return constructionOrigins(unwrapped.expression, seenSymbols);
    }
    if (ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) {
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target !== undefined && !seenSymbols.has(target.id)) {
        const nextSeen = new Set(seenSymbols);
        nextSeen.add(target.id);
        for (const handle of target.declarations) {
          const declaration = handle.resolve();
          const initializer = declaration !== undefined &&
            (ts.isPropertyAssignment(declaration) || ts.isPropertyDeclaration(declaration) ||
              ts.isVariableDeclaration(declaration))
            ? declaration.initializer
            : undefined;
          if (initializer !== undefined) addOrigins(initializer, nextSeen);
        }
      }
      if (origins.size === 0) addOrigins(unwrapped.expression);
      return origins.size > 0 ? origins : new Set([origin]);
    }
    if (ts.isIdentifier(unwrapped)) {
      const local = dynamicCandidates.get(identifierKey(unwrapped));
      if (local !== undefined && local.origins.size > 0) return new Set(local.origins);
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      const target = symbol === undefined
        ? undefined
        : (symbol.flags & SymbolFlags.Alias) === 0
          ? symbol
          : checker?.getAliasedSymbol(symbol);
      if (target === undefined || seenSymbols.has(target.id)) return new Set([origin]);
      const nextSeen = new Set(seenSymbols);
      nextSeen.add(target.id);
      for (const handle of target.declarations) {
        const declaration = handle.resolve();
        const initializer = declaration !== undefined && ts.isExportAssignment(declaration)
          ? declaration.expression
          : declaration !== undefined &&
            (ts.isVariableDeclaration(declaration) || ts.isPropertyAssignment(declaration) ||
              ts.isParameterDeclaration(declaration))
            ? declaration.initializer
            : undefined;
        if (initializer !== undefined) addOrigins(initializer, nextSeen);
      }
      return origins.size > 0 ? origins : new Set([origin]);
    }
    if (ts.isArrayLiteralExpression(unwrapped)) {
      for (const element of unwrapped.elements) {
        if (ts.isOmittedExpression(element)) continue;
        if (ts.isSpreadElement(element)) {
          addOrigins(element.expression);
        } else if (knownConstructionShape(element, seenSymbols).unknown) {
          addOrigins(element);
        }
      }
      return origins.size > 0 ? origins : new Set([origin]);
    }
    if (ts.isObjectLiteralExpression(unwrapped)) {
      for (const property of unwrapped.properties) {
        if (ts.isSpreadAssignment(property) && knownConstructionShape(property.expression, seenSymbols).unknown) {
          addOrigins(property.expression);
        } else if (ts.isPropertyAssignment(property) &&
          knownConstructionShape(property.initializer, seenSymbols).unknown) {
          addOrigins(property.initializer);
        } else if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name) &&
          knownConstructionShape(property.name, seenSymbols).unknown) {
          addOrigins(property.name);
        }
      }
      return origins.size > 0 ? origins : new Set([origin]);
    }
    if (ts.isConditionalExpression(unwrapped)) {
      if (knownConstructionShape(unwrapped.whenTrue, seenSymbols).unknown) addOrigins(unwrapped.whenTrue);
      if (knownConstructionShape(unwrapped.whenFalse, seenSymbols).unknown) addOrigins(unwrapped.whenFalse);
      return origins.size > 0 ? origins : new Set([origin]);
    }
    if (ts.isCallExpression(unwrapped)) {
      const kind = objectCallKind(unwrapped);
      if (kind !== undefined) {
        for (const argument of unwrapped.arguments) {
          if (knownConstructionShape(argument, seenSymbols).unknown) addOrigins(argument);
        }
      } else {
        const symbol = checker?.getSymbolAtLocation(unwrapped.expression);
        const target = symbol === undefined
          ? undefined
          : (symbol.flags & SymbolFlags.Alias) === 0
            ? symbol
            : checker?.getAliasedSymbol(symbol);
        if (target !== undefined && !seenSymbols.has(target.id)) {
          const nextSeen = new Set(seenSymbols);
          nextSeen.add(target.id);
          const collectReturns = (functionNode: ts.FunctionLikeDeclaration): void => {
            if (functionNode.body === undefined) return;
            if (!ts.isBlock(functionNode.body)) {
              addOrigins(functionNode.body, nextSeen);
              return;
            }
            const inspect = (node: ts.Node): void => {
              if (node !== functionNode.body && ts.isFunctionLikeDeclaration(node)) return;
              if (ts.isReturnStatement(node) && node.expression !== undefined) {
                addOrigins(node.expression, nextSeen);
              }
              node.forEachChild(inspect);
            };
            functionNode.body.forEachChild(inspect);
          };
          for (const handle of target.declarations) {
            const declaration = handle.resolve();
            if (declaration !== undefined && ts.isFunctionLikeDeclaration(declaration)) {
              collectReturns(declaration);
            }
            if (declaration !== undefined && ts.isVariableDeclaration(declaration) &&
              declaration.initializer !== undefined && ts.isFunctionLikeDeclaration(declaration.initializer)) {
              collectReturns(declaration.initializer);
            }
          }
        }
      }
      return origins.size > 0 ? origins : new Set([origin]);
    }
    return new Set([origin]);
  };
  const provenanceSuffix = (expression: ts.Expression): string =>
    `; provenance ${[...constructionOrigins(expression)].sort().join(", ")}`;
  const knownConstructionFields = (expression: ts.Expression): Set<string> =>
    knownConstructionShape(expression).fields;
  const hasUnknownToolRisk = (shape: ConstructionShape, explicitToolContext = false): boolean =>
    shape.unknown &&
    (explicitToolContext || shape.fields.has("execute") ||
      (shape.erasedAny && hasToolMetadataFields(shape.fields)));
  const hasUnknownComposedToolRisk = (shape: ConstructionShape, explicitToolContext = false): boolean =>
    shape.unknown && (explicitToolContext || hasToolMetadataFields(shape.fields));
  const containerExpressionErasesAny = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isObjectLiteralExpression(unwrapped)) {
      return unwrapped.properties.some((property) => {
        if (ts.isSpreadAssignment(property)) return expressionArgumentErasesAny(property.expression);
        if (ts.isPropertyAssignment(property)) return expressionArgumentErasesAny(property.initializer);
        if (ts.isShorthandPropertyAssignment(property) && ts.isIdentifier(property.name)) {
          return expressionArgumentErasesAny(property.name);
        }
        return false;
      });
    }
    if (ts.isNewExpression(unwrapped)) {
      return unwrapped.arguments?.some((argument) => expressionArgumentErasesAny(argument)) ?? false;
    }
    return false;
  };
  const crossesUnknownToolBoundary = (
    type: ts.TypeNode | undefined,
    shape: ConstructionShape,
    expression: ts.Expression,
  ): boolean => {
    const kind = toolBoundaryKind(type, checker);
    return kind === "direct"
      ? shape.unknown
      : kind === "container" && (shape.erasedAny || containerExpressionErasesAny(expression));
  };
  const addKnownShape = (candidate: DynamicCandidate, expression: ts.Expression): void => {
    const shape = knownConstructionShape(expression);
    for (const field of shape.fields) candidate.fields.add(field);
    candidate.erasedAny ||= shape.erasedAny;
    candidate.unknown ||= shape.unknown;
    if (shape.unknown) {
      for (const origin of constructionOrigins(expression)) candidate.origins.add(origin);
    }
  };
  const propertyTarget = (
    expression: ts.Expression,
  ): { readonly identifier: ts.Identifier; readonly key: string } | undefined => {
    if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(unwrapExpression(expression.expression))) {
      return { identifier: unwrapExpression(expression.expression) as ts.Identifier, key: expression.name.text };
    }
    if (ts.isElementAccessExpression(expression) && ts.isIdentifier(unwrapExpression(expression.expression)) &&
      expression.argumentExpression !== undefined) {
      const key = constantPropertyExpression(expression.argumentExpression, checker);
      if (key !== undefined) return { identifier: unwrapExpression(expression.expression) as ts.Identifier, key };
    }
    return undefined;
  };
  const containingFunctionLike = (node: ts.Node): ts.FunctionLikeDeclaration | undefined => {
    for (let current = node.parent; current !== undefined; current = current.parent) {
      if (ts.isFunctionLikeDeclaration(current)) return current;
    }
    return undefined;
  };
  const recordToolContainerAssignmentTarget = (
    target: ts.Expression,
    position: number,
    boundary: string,
  ): void => {
    for (const leaf of assignmentTargetLeaves(target)) {
      if (ts.isIdentifier(leaf)) {
        toolContainerIdentifiers.add(identifierKey(leaf));
        const targetType = checker?.getTypeAtLocation(leaf);
        if (targetType === undefined || targetType.isErrorType() ||
          !checkedTypeMentionsTool(targetType, leaf)) {
          violations.push(`${label}: Tool container widened by ${boundary} at ${position}`);
        }
        continue;
      }
      if (ts.isPropertyAccessExpression(leaf) || ts.isElementAccessExpression(leaf)) {
        const targetType = checker?.getTypeAtLocation(leaf);
        if (targetType === undefined || targetType.isErrorType() ||
          !checkedTypeMentionsTool(targetType, leaf)) {
          violations.push(`${label}: Tool container crosses an erased ${boundary} boundary at ${position}`);
        }
      }
    }
  };

  const visit = (node: ts.Node): void => {
    if (isAssertionOnAssignmentWithArrayDefault(node)) {
      let expression: ts.Expression = node;
      while (ts.isAsExpression(expression) || ts.isAssertionExpression(expression) ||
        ts.isParenthesizedExpression(expression) || ts.isNonNullExpression(expression)) {
        if (ts.isAsExpression(expression) || ts.isAssertionExpression(expression)) visit(expression.type);
        expression = expression.expression;
      }
      expression.forEachChild(visit);
      return;
    }
    if ((ts.isParameterDeclaration(node) || ts.isPropertyDeclaration(node) ||
      ts.isVariableDeclaration(node)) && ts.isIdentifier(node.name) &&
      typeDeclaresToolCollection(node.type)) {
      toolContainerIdentifiers.add(identifierKey(node.name));
    }
    if (ts.isIdentifier(node) && (node.text === "AgentTool" || node.text === "LoadedTool")) {
      referencesToolType = true;
    }

    if (ts.isFunctionLikeDeclaration(node) && functionReturnsTool(node, checker)) {
      constructorOwners.push(`${label}:${functionLikeName(node)}`);
    }

    if ((ts.isPropertyDeclaration(node) || ts.isParameterDeclaration(node) || ts.isBindingElement(node)) &&
      node.initializer !== undefined && expressionHasTrackedToolContainerOrigin(node.initializer)) {
      const bindingName = node.name;
      const bindingType = bindingName === undefined ? undefined : checker?.getTypeAtLocation(bindingName);
      if (bindingName !== undefined && bindingType !== undefined && !bindingType.isErrorType() &&
        !checkedTypeMentionsTool(bindingType, bindingName)) {
        violations.push(`${label}: Tool container widened by declaration initializer at ` +
          `${node.getStart(sourceFile)}`);
      }
    }

    if (ts.isArrowFunction(node) && !ts.isBlock(node.body) &&
      (expressionReferencesToolContainer(node.body) ||
        expressionHasTrackedToolContainerOrigin(node.body))) {
      const signature = checker?.getSignatureFromDeclaration(node);
      const returnType = signature === undefined ? undefined : checker?.getReturnTypeOfSignature(signature);
      if (!checkedTypeMentionsTool(returnType, node.body)) {
        violations.push(`${label}: erased Tool container returned by concise arrow at ` +
          `${node.body.getStart(sourceFile)}`);
      }
    }

    if (ts.isForOfStatement(node)) {
      if (ts.isVariableDeclarationList(node.initializer)) {
        if (expressionHasTrackedToolContainerOrigin(node.expression)) {
          for (const declaration of node.initializer.declarations) {
            if (declaration.name !== undefined && ts.isIdentifier(declaration.name)) {
              recordToolContainerAssignmentTarget(
                declaration.name,
                declaration.name.getStart(sourceFile),
                "for-of binding",
              );
            }
          }
        }
      } else {
        const initializer = node.initializer as ts.Expression;
        if (expressionHasTrackedToolContainerOrigin(node.expression)) {
          recordToolContainerAssignmentTarget(
            initializer,
            initializer.getStart(sourceFile),
            "for-of assignment",
          );
        }
        for (const entry of assignmentPatternDefaults(initializer)) {
          if (expressionHasTrackedToolContainerOrigin(entry.source)) {
            recordToolContainerAssignmentTarget(
              entry.target,
              entry.target.getStart(sourceFile),
              "for-of assignment default",
            );
          }
        }
      }
    }

    if (ts.isCallExpression(node)) {
      const readOnlyContainerCall = approvedReadOnlyToolContainerCall(node);
      for (let index = 0; index < node.arguments.length; index += 1) {
        const argument = node.arguments[index];
        if (argument === undefined) continue;
        if (ts.isSpreadElement(argument)) {
          if (!readOnlyContainerCall &&
            argumentBoundaryErasesToolContainer(node, index, argument.expression)) {
            violations.push(`${label}: Tool container crosses an erased spread call boundary at ` +
              `${argument.getStart(sourceFile)}`);
          }
          continue;
        }
        if (!readOnlyContainerCall && argumentBoundaryErasesToolContainer(node, index, argument)) {
          violations.push(`${label}: Tool container crosses an erased call boundary at ` +
            `${argument.getStart(sourceFile)}`);
        }
      }
      const callee = unwrapExpression(node.expression);
      let prototypeMutation: { readonly method: string; readonly target: ts.Expression } | undefined;
      if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
        ts.isIdentifier(unwrapExpression(callee.expression)) &&
        (unwrapExpression(callee.expression) as ts.Identifier).text === "Reflect" &&
        mutatingContainerMethod(callee) === "apply" && node.arguments[0] !== undefined &&
        node.arguments[1] !== undefined) {
        const method = prototypeContainerMutator(node.arguments[0]);
        if (method !== undefined) prototypeMutation = { method, target: node.arguments[1] };
      } else if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
        (mutatingContainerMethod(callee) === "call" || mutatingContainerMethod(callee) === "apply") &&
        node.arguments[0] !== undefined) {
        const method = prototypeContainerMutator(callee.expression);
        if (method !== undefined) prototypeMutation = { method, target: node.arguments[0] };
      }
      if (prototypeMutation !== undefined && expressionReferencesToolContainer(prototypeMutation.target)) {
        violations.push(`${label}: Tool container mutated by prototype ${prototypeMutation.method} at ` +
          `${node.getStart(sourceFile)}`);
      }
      if (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) {
        const method = mutatingContainerMethod(callee);
        if (method !== undefined && ["add", "copyWithin", "fill", "push", "set", "splice", "unshift"].includes(method) &&
          expressionReferencesToolContainer(callee.expression) && !approvedManifestToolAppend(node)) {
          violations.push(`${label}: mutable Tool container ${method} at ${node.getStart(sourceFile)}`);
        }
      }
      if ((objectCallKind(node) === "assign" || objectCallKind(node) === "defineProperty" ||
        objectCallKind(node) === "defineProperties") && node.arguments[0] !== undefined &&
        expressionReferencesToolContainer(node.arguments[0])) {
        violations.push(`${label}: reflective mutation of a Tool container at ${node.getStart(sourceFile)}`);
      }
    }

    if (ts.isTaggedTemplateExpression(node) && ts.isTemplateExpression(node.template)) {
      for (let index = 0; index < node.template.templateSpans.length; index += 1) {
        const substitution = node.template.templateSpans[index]?.expression;
        if (substitution === undefined) continue;
        const parameterIndex = index + 1;
        if (argumentBoundaryErasesToolContainer(node, parameterIndex, substitution)) {
          violations.push(`${label}: Tool container crosses an erased tagged-template boundary at ` +
            `${substitution.getStart(sourceFile)}`);
        }
      }
    }

    if (ts.isNewExpression(node)) {
      const argumentsList = node.arguments ?? [];
      for (let index = 0; index < argumentsList.length; index += 1) {
        const argument = argumentsList[index];
        if (argument === undefined) continue;
        const expression = ts.isSpreadElement(argument) ? argument.expression : argument;
        if (argumentBoundaryErasesToolContainer(node, index, expression)) {
          violations.push(`${label}: Tool container crosses an erased constructor boundary at ` +
            `${argument.getStart(sourceFile)}`);
        }
      }
    }

    if (ts.isPropertyAssignment(node) && contextualBoundaryErasesToolContainer(node.initializer)) {
      violations.push(`${label}: Tool container stored through an erased property boundary at ` +
        `${node.getStart(sourceFile)}`);
    }

    if (ts.isShorthandPropertyAssignment(node) && ts.isIdentifier(node.name) &&
      contextualBoundaryErasesToolContainer(node.name)) {
      violations.push(`${label}: Tool container stored through an erased shorthand boundary at ` +
        `${node.getStart(sourceFile)}`);
    }

    if (ts.isArrayLiteralExpression(node) &&
      !(ts.isBinaryExpression(node.parent) && node.parent.left === node &&
        isAuthorityAssignmentOperator(node.parent.operatorToken.kind))) {
      for (const element of node.elements) {
        if (!ts.isOmittedExpression(element) && !ts.isSpreadElement(element) &&
          contextualBoundaryErasesToolContainer(element)) {
          violations.push(`${label}: Tool container stored through an erased array boundary at ` +
            `${element.getStart(sourceFile)}`);
        }
      }
    }

    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) &&
      ["add", "copyWithin", "fill", "push", "set", "splice", "unshift"]
        .includes(mutatingContainerMethod(node) ?? "") &&
      expressionReferencesToolContainer(node.expression) &&
      !(ts.isCallExpression(node.parent) && node.parent.expression === node)) {
      violations.push(`${label}: mutable Tool container method escapes at ${node.getStart(sourceFile)}`);
    }

    if ((ts.isAsExpression(node) || ts.isAssertionExpression(node)) &&
      (typeMentionsAgentTool(node.type) || semanticToolShape(node, checker)) &&
      !semanticToolShape(node.expression, checker)) {
      violations.push(`${label}: asserted Tool construction at ${node.getStart(sourceFile)}`);
    }

    if ((ts.isAsExpression(node) || ts.isAssertionExpression(node)) &&
      expressionErasesToolContainer(node)) {
      violations.push(`${label}: erased Tool container authority at ${node.getStart(sourceFile)}`);
    }

    if (ts.isCallExpression(node) && semanticToolShape(node, checker) && !callTargetDeclaresTool(node)) {
      violations.push(`${label}: structurally Tool-producing dynamic call at ${node.getStart(sourceFile)}`);
    }

    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      const readOnlyInitializer = unwrapExpression(node.initializer);
      const aliasesReadOnlyConsumer = approvedGlobalReadOnlyMember(readOnlyInitializer) ||
        (ts.isIdentifier(readOnlyInitializer) &&
          readOnlyConsumerAliases.has(identifierKey(readOnlyInitializer))) ||
        (ts.isCallExpression(readOnlyInitializer) &&
          (ts.isPropertyAccessExpression(unwrapExpression(readOnlyInitializer.expression)) ||
            ts.isElementAccessExpression(unwrapExpression(readOnlyInitializer.expression))) &&
          mutatingContainerMethod(unwrapExpression(readOnlyInitializer.expression)) === "bind" &&
          approvedGlobalReadOnlyMember(
            (unwrapExpression(readOnlyInitializer.expression) as
              ts.PropertyAccessExpression | ts.ElementAccessExpression).expression,
          ));
      if (aliasesReadOnlyConsumer) readOnlyConsumerAliases.add(identifierKey(node.name));
      if (expressionReferencesToolContainer(node.initializer) ||
        expressionHasTrackedToolContainerOrigin(node.initializer)) {
        toolContainerIdentifiers.add(identifierKey(node.name));
        if (node.type !== undefined && !semanticTypeMentionsTool(node.name)) {
          violations.push(`${label}: Tool container widened at binding ${node.name.text} ` +
            `at ${node.getStart(sourceFile)}`);
        }
      }
      const constructorFields = mixinConstructorFields(node.initializer);
      if (semanticToolConstructor(node.initializer, checker) || hasToolFields(constructorFields)) {
        violations.push(`${label}: Tool-producing constructor value ${node.name.text} at ${node.getStart(sourceFile)}`);
      }
      const staticMethod = objectStaticMethod(node.initializer);
      const initializer = unwrapExpression(node.initializer);
      const initializerKey = ts.isIdentifier(initializer) ? identifierKey(initializer) : undefined;
      if (isProxyConstructorExpression(initializer)) {
        proxyConstructorAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "assign" ||
        (initializerKey !== undefined && objectAssignAliases.has(initializerKey))) {
        objectAssignAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "create" ||
        (initializerKey !== undefined && objectCreateAliases.has(initializerKey))) {
        objectCreateAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "defineProperties" ||
        (initializerKey !== undefined && objectDefinePropertiesAliases.has(initializerKey))) {
        objectDefinePropertiesAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "defineProperty" ||
        (initializerKey !== undefined && objectDefinePropertyAliases.has(initializerKey))) {
        objectDefinePropertyAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "fromEntries" ||
        (initializerKey !== undefined && objectFromEntriesAliases.has(initializerKey))) {
        objectFromEntriesAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "getOwnPropertyDescriptors" ||
        (initializerKey !== undefined && objectGetDescriptorsAliases.has(initializerKey))) {
        objectGetDescriptorsAliases.add(identifierKey(node.name));
      }
      if (staticMethod === "setPrototypeOf" ||
        (initializerKey !== undefined && objectSetPrototypeAliases.has(initializerKey))) {
        objectSetPrototypeAliases.add(identifierKey(node.name));
      }
      if (isThisAlias(node.initializer)) {
        const symbol = checker?.getSymbolAtLocation(node.name);
        if (symbol === undefined) thisAliasNames.add(node.name.text);
        else thisAliasSymbols.add(symbol.id);
      }
      const candidate = candidateFor(node.name);
      addKnownShape(candidate, node.initializer);
      const initializerCallKind = ts.isCallExpression(initializer) ? objectCallKind(initializer) : undefined;
      candidate.erasedAny ||= typeContainsAny(node.type) ||
        expressionAssertsAny(node.initializer) ||
        (initializerCallKind !== "fromEntries" && hasToolMetadataFields(candidate.fields) &&
          semanticAny(node.name, checker));
      candidate.unknown ||= candidate.erasedAny;
      if (crossesUnknownToolBoundary(node.type, knownConstructionShape(node.initializer), node.initializer)) {
        violations.push(`${label}: unknown value assigned at a Tool boundary at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node.initializer));
      }
      if (ts.isIdentifier(initializer)) {
        const source = dynamicCandidates.get(identifierKey(initializer));
        if (source !== undefined) {
          for (const field of source.fields) candidate.fields.add(field);
          candidate.dynamic ||= source.dynamic;
          candidate.erasedAny ||= source.erasedAny;
          candidate.unknown ||= source.unknown;
          for (const origin of source.origins) candidate.origins.add(origin);
        }
      }
    }

    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) &&
      node.initializer !== undefined && expressionReferencesToolContainer(node.initializer)) {
      for (const element of node.name.elements) {
        const method = element.propertyName === undefined
          ? element.name !== undefined && ts.isIdentifier(element.name) ? element.name.text : undefined
          : propertyNameText(element.propertyName, checker);
        if (method !== undefined && ["add", "copyWithin", "fill", "push", "set", "splice", "unshift"]
          .includes(method)) {
          violations.push(`${label}: mutable Tool container method ${method} destructured at ` +
            `${element.getStart(sourceFile)}`);
        }
      }
    }

    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) &&
      node.initializer !== undefined && ts.isIdentifier(unwrapExpression(node.initializer))) {
      const owner = unwrapExpression(node.initializer) as ts.Identifier;
      if (owner.text === "console" && !sourceValueShadowNames.has(owner.text) &&
        !mutatedReadOnlyConsumerNames.has(owner.text) && !symbolHasSourceDeclaration(owner)) {
        for (const element of node.name.elements) {
          if (element.name === undefined || !ts.isIdentifier(element.name)) continue;
          const imported = element.propertyName === undefined
            ? element.name.text
            : propertyNameText(element.propertyName, checker);
          if (imported !== undefined && ["debug", "dir", "error", "info", "log", "warn"].includes(imported)) {
            readOnlyConsumerAliases.add(identifierKey(element.name));
          }
        }
      }
    }

    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.initializer !== undefined &&
      ts.isIdentifier(unwrapExpression(node.initializer)) &&
      ((unwrapExpression(node.initializer) as ts.Identifier).text === "Object" ||
        (unwrapExpression(node.initializer) as ts.Identifier).text === "Reflect")) {
      const objectName = (unwrapExpression(node.initializer) as ts.Identifier).text;
      for (const element of node.name.elements) {
        if (element.name === undefined || !ts.isIdentifier(element.name)) continue;
        const imported = element.propertyName === undefined
          ? element.name.text
          : propertyNameText(element.propertyName, checker);
        if (objectName === "Object" && imported === "assign") objectAssignAliases.add(identifierKey(element.name));
        if (objectName === "Object" && imported === "create") objectCreateAliases.add(identifierKey(element.name));
        if (objectName === "Object" && imported === "defineProperties") {
          objectDefinePropertiesAliases.add(identifierKey(element.name));
        }
        if (objectName === "Object" && imported === "defineProperty") {
          objectDefinePropertyAliases.add(identifierKey(element.name));
        }
        if (objectName === "Object" && imported === "fromEntries") {
          objectFromEntriesAliases.add(identifierKey(element.name));
        }
        if (objectName === "Object" && imported === "getOwnPropertyDescriptors") {
          objectGetDescriptorsAliases.add(identifierKey(element.name));
        }
        if (imported === "setPrototypeOf") objectSetPrototypeAliases.add(identifierKey(element.name));
      }
    }

    if (ts.isObjectLiteralExpression(node)) {
      const names = memberNames(node, checker);
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) owners.push(`${label}:${nearestNamedFunction(node)}`);
      const toolContext = hasToolFields(constructionShape.fields) || contextMentionsTool(node);
      if (hasUnknownToolRisk(constructionShape, contextMentionsTool(node))) {
        violations.push(`${label}: unknown value enters Tool construction at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node));
      }
      if (names.has("<computed>") &&
        (toolContext || hasToolMetadataFields(names) || (names.has("execute") && names.has("parameters")))) {
        violations.push(`${label}: unresolved computed Tool property at ${node.getStart(sourceFile)}`);
      }
      for (const property of node.properties) {
        if (ts.isSpreadAssignment(property) &&
          (toolContext || expressionRefersToTool(property.expression, toolIdentifiers, checker))) {
          violations.push(`${label}: Tool spread reconstruction of ${property.expression.getText(sourceFile)} ` +
            `at ${property.getStart(sourceFile)}`);
        }
      }
    }

    if (ts.isReturnStatement(node) && node.expression !== undefined) {
      const containingFunction = containingFunctionLike(node);
      const signature = containingFunction === undefined
        ? undefined
        : checker?.getSignatureFromDeclaration(containingFunction);
      const returnType = signature === undefined ? undefined : checker?.getReturnTypeOfSignature(signature);
      const trackedReturn = expressionReferencesToolContainer(node.expression) ||
        expressionHasTrackedToolContainerOrigin(node.expression);
      const declaredReturnRetainsTool = containingFunction !== undefined &&
        toolBoundaryKind(containingFunction.type, checker) !== undefined;
      const unwrappedReturn = unwrapExpression(node.expression);
      const canCompareReturnTypes = trackedReturn && checker !== undefined && returnType !== undefined &&
        !(ts.isIdentifier(unwrappedReturn) &&
          explicitIdentifierToolContainer(unwrappedReturn) !== undefined);
      const expressionType = canCompareReturnTypes ? checker.getTypeAtLocation(node.expression) : undefined;
      const returnPreservesExpressionType = expressionType !== undefined && returnType !== undefined &&
        !expressionType.isErrorType() && !returnType.isErrorType() &&
        checker!.isTypeAssignableTo(expressionType, returnType) &&
        checker!.isTypeAssignableTo(returnType, expressionType);
      if (expressionErasesToolContainer(node.expression) ||
        contextualBoundaryErasesToolContainer(node.expression) ||
        (trackedReturn && returnType !== undefined &&
          !checkedTypeMentionsTool(returnType, node.expression) && !declaredReturnRetainsTool &&
          !returnPreservesExpressionType)) {
        violations.push(`${label}: erased Tool container returned at ${node.getStart(sourceFile)}`);
      }
      if (containingFunction !== undefined &&
        crossesUnknownToolBoundary(
          containingFunction.type,
          knownConstructionShape(node.expression),
          node.expression,
        )) {
        violations.push(`${label}: unknown value returned at a Tool boundary at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node.expression));
      }
    }

    if (ts.isYieldExpression(node) && node.expression !== undefined &&
      (expressionReferencesToolContainer(node.expression) ||
        expressionHasTrackedToolContainerOrigin(node.expression))) {
      const containingFunction = containingFunctionLike(node);
      const signature = containingFunction === undefined
        ? undefined
        : checker?.getSignatureFromDeclaration(containingFunction);
      const returnType = signature === undefined ? undefined : checker?.getReturnTypeOfSignature(signature);
      if (returnType !== undefined && !checkedTypeMentionsTool(returnType, node.expression)) {
        violations.push(`${label}: Tool container crosses an erased yield boundary at ` +
          `${node.getStart(sourceFile)}`);
      }
    }

    if (ts.isSatisfiesExpression(node) &&
      crossesUnknownToolBoundary(node.type, knownConstructionShape(node.expression), node.expression)) {
      violations.push(`${label}: unknown value satisfies a Tool boundary at ${node.getStart(sourceFile)}` +
        provenanceSuffix(node.expression));
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "assign") {
      if (expressionContextMentionsTool(node, checker) ||
        node.arguments.slice(1).some((argument) => expressionRefersToTool(argument, toolIdentifiers, checker))) {
        violations.push(`${label}: Tool-producing dynamic object construction at ${node.getStart(sourceFile)}`);
      }
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: Object.assign assembles a Tool at ${node.getStart(sourceFile)}`);
      }
      if (hasUnknownComposedToolRisk(constructionShape, expressionContextMentionsTool(node, checker))) {
        violations.push(`${label}: unknown value enters Tool Object.assign at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node));
      }
      const target = node.arguments[0];
      if (target !== undefined && ts.isIdentifier(unwrapExpression(target))) {
        const candidate = candidateFor(unwrapExpression(target) as ts.Identifier);
        for (const source of node.arguments.slice(1)) addKnownShape(candidate, source);
        candidate.dynamic = true;
      }
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "defineProperty") {
      const target = node.arguments[0];
      const key = node.arguments[1] === undefined
        ? undefined
        : constantPropertyExpression(node.arguments[1], checker);
      if (target !== undefined && key === "execute" && semanticToolShape(target, checker)) {
        violations.push(`${label}: Tool-producing dynamic object construction at ${node.getStart(sourceFile)}`);
      }
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: Object.defineProperty assembles a Tool at ${node.getStart(sourceFile)}`);
      }
      if (hasUnknownToolRisk(constructionShape, expressionContextMentionsTool(node, checker))) {
        violations.push(`${label}: unknown value enters Tool Object.defineProperty at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node));
      }
      if (target !== undefined && key !== undefined && ts.isIdentifier(unwrapExpression(target))) {
        const candidate = candidateFor(unwrapExpression(target) as ts.Identifier);
        addKnownShape(candidate, target);
        candidate.fields.add(key);
        candidate.dynamic = true;
      }
      if (target !== undefined && key === "execute" && ts.isObjectLiteralExpression(unwrapExpression(target)) &&
        hasToolMetadataFields(memberNames(unwrapExpression(target) as ts.ObjectLiteralExpression, checker))) {
        violations.push(`${label}: dynamic execute added to Tool metadata object at ${node.getStart(sourceFile)}`);
      }
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "defineProperties") {
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: Object.defineProperties assembles a Tool at ${node.getStart(sourceFile)}`);
      } else if (hasUnknownToolRisk(constructionShape, expressionContextMentionsTool(node, checker))) {
        violations.push(`${label}: unknown value enters Tool Object.defineProperties at ` +
          `${node.getStart(sourceFile)}${provenanceSuffix(node)}`);
      }
      const target = node.arguments[0];
      if (target !== undefined && ts.isIdentifier(unwrapExpression(target))) {
        const candidate = candidateFor(unwrapExpression(target) as ts.Identifier);
        addKnownShape(candidate, target);
        const descriptors = node.arguments[1];
        if (descriptors !== undefined) addKnownShape(candidate, descriptors);
        candidate.dynamic = true;
      }
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "fromEntries") {
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: Object.fromEntries assembles a Tool at ${node.getStart(sourceFile)}`);
      }
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "setPrototypeOf") {
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: prototype composition assembles a Tool at ${node.getStart(sourceFile)}`);
      } else if (hasUnknownToolRisk(constructionShape, expressionContextMentionsTool(node, checker))) {
        violations.push(`${label}: unknown value enters Tool prototype composition at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node));
      }
      const target = node.arguments[0];
      if (target !== undefined && ts.isIdentifier(unwrapExpression(target))) {
        const candidate = candidateFor(unwrapExpression(target) as ts.Identifier);
        addKnownShape(candidate, target);
        const prototype = node.arguments[1];
        if (prototype !== undefined) addKnownShape(candidate, prototype);
        candidate.dynamic = true;
      }
    }

    if (ts.isCallExpression(node) && objectCallKind(node) === "create") {
      const constructionShape = knownConstructionShape(node);
      if (hasToolFields(constructionShape.fields)) {
        violations.push(`${label}: Object.create assembles a Tool at ${node.getStart(sourceFile)}`);
      } else if (hasUnknownComposedToolRisk(constructionShape, expressionContextMentionsTool(node, checker))) {
        violations.push(`${label}: unknown value enters Tool Object.create at ${node.getStart(sourceFile)}` +
          provenanceSuffix(node));
      }
    }

    if (ts.isClassLikeDeclaration(node)) {
      const names = classInstanceMemberNames(node, checker);
      const implementsTool = node.heritageClauses?.some((clause) =>
        clause.types.some((type) => /\bAgentTool\b/u.test(type.getText(sourceFile)))) ?? false;
      if (hasToolClassFields(names) || implementsTool) {
        violations.push(`${label}: Tool-shaped class ${className(node)}`);
      } else if (names.has("<computed>") && names.has("name") && names.has("parameters")) {
        violations.push(`${label}: unresolved computed Tool class property in ${className(node)}`);
      }
    }

    if (ts.isNewExpression(node) &&
      (semanticToolShape(node, checker) || hasToolFields(knownConstructionShape(node).fields))) {
      violations.push(`${label}: Tool-shaped class instance at ${node.getStart(sourceFile)}`);
    }

    if (ts.isCallExpression(node) && isReflectConstructCall(node) && node.arguments[0] !== undefined &&
      isProxyConstructorExpression(node.arguments[0]) && hasToolFields(knownConstructionShape(node).fields)) {
      violations.push(`${label}: Tool-shaped reflected class instance at ${node.getStart(sourceFile)}`);
    }

    if (ts.isBinaryExpression(node) && isAuthorityAssignmentOperator(node.operatorToken.kind)) {
      for (const entry of assignmentPatternDefaults(node.left)) {
        if (expressionHasTrackedToolContainerOrigin(entry.source)) {
          recordToolContainerAssignmentTarget(
            entry.target,
            entry.target.getStart(sourceFile),
            "assignment default",
          );
        }
      }
      if (expressionHasTrackedToolContainerOrigin(node.right)) {
        recordToolContainerAssignmentTarget(node.left, node.getStart(sourceFile), "assignment");
      }
      if (ts.isIdentifier(unwrapExpression(node.left))) {
        const target = unwrapExpression(node.left) as ts.Identifier;
        readOnlyConsumerAliases.delete(identifierKey(target));
        const replacement = unwrapExpression(node.right);
        if (approvedGlobalReadOnlyMember(replacement) ||
          (ts.isIdentifier(replacement) && readOnlyConsumerAliases.has(identifierKey(replacement)))) {
          readOnlyConsumerAliases.add(identifierKey(target));
        }
      }
      if (ts.isElementAccessExpression(node.left) && expressionReferencesToolContainer(node.left.expression)) {
        violations.push(`${label}: indexed Tool container mutation at ${node.getStart(sourceFile)}`);
      }
      if (ts.isIdentifier(node.left)) {
        const staticMethod = objectStaticMethod(node.right);
        const right = unwrapExpression(node.right);
        const rightKey = ts.isIdentifier(right) ? identifierKey(right) : undefined;
        if (isProxyConstructorExpression(right)) {
          proxyConstructorAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "assign" || (rightKey !== undefined && objectAssignAliases.has(rightKey))) {
          objectAssignAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "create" || (rightKey !== undefined && objectCreateAliases.has(rightKey))) {
          objectCreateAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "defineProperties" ||
          (rightKey !== undefined && objectDefinePropertiesAliases.has(rightKey))) {
          objectDefinePropertiesAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "defineProperty" ||
          (rightKey !== undefined && objectDefinePropertyAliases.has(rightKey))) {
          objectDefinePropertyAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "fromEntries" ||
          (rightKey !== undefined && objectFromEntriesAliases.has(rightKey))) {
          objectFromEntriesAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "getOwnPropertyDescriptors" ||
          (rightKey !== undefined && objectGetDescriptorsAliases.has(rightKey))) {
          objectGetDescriptorsAliases.add(identifierKey(node.left));
        }
        if (staticMethod === "setPrototypeOf" ||
          (rightKey !== undefined && objectSetPrototypeAliases.has(rightKey))) {
          objectSetPrototypeAliases.add(identifierKey(node.left));
        }
      }
      const propertyAssignment = ts.isPropertyAccessExpression(node.left) &&
        isThisAlias(node.left.expression) &&
        node.left.name.text === "execute";
      const elementAssignment = ts.isElementAccessExpression(node.left) &&
        isThisAlias(node.left.expression) &&
        node.left.argumentExpression !== undefined &&
        constantPropertyExpression(node.left.argumentExpression, checker) === "execute";
      if (propertyAssignment || elementAssignment) {
        violations.push(`${label}: constructor/class this.execute assignment`);
      }
      const target = propertyTarget(node.left);
      const assignedProperty = ts.isPropertyAccessExpression(node.left)
        ? node.left.name.text
        : ts.isElementAccessExpression(node.left) && node.left.argumentExpression !== undefined
          ? constantPropertyExpression(node.left.argumentExpression, checker)
          : undefined;
      if ((ts.isPropertyAccessExpression(node.left) || ts.isElementAccessExpression(node.left)) &&
        assignedProperty === "execute") {
        const targetShape = knownConstructionShape(node.left.expression);
        if (targetShape.unknown) {
          violations.push(`${label}: execute assigned to an unknown value at ${node.getStart(sourceFile)}` +
            provenanceSuffix(node.left.expression));
        }
      }
      if ((ts.isPropertyAccessExpression(node.left) || ts.isElementAccessExpression(node.left)) &&
        assignedProperty === "__proto__") {
        const targetShape = knownConstructionShape(node.left.expression);
        const prototypeShape = knownConstructionShape(node.right);
        const fields = new Set([...targetShape.fields, ...prototypeShape.fields]);
        if (hasToolFields(fields)) {
          violations.push(`${label}: __proto__ assignment assembles a Tool at ${node.getStart(sourceFile)}`);
        }
      }
      if (target !== undefined) {
        const candidate = candidateFor(target.identifier);
        candidate.fields.add(target.key);
        candidate.dynamic = true;
      } else if (ts.isIdentifier(node.left)) {
        const candidate = candidateFor(node.left);
        addKnownShape(candidate, node.right);
        candidate.dynamic = true;
      }
    }

    node.forEachChild(visit);

    if (ts.isFunctionLikeDeclaration(node)) {
      const signature = checker?.getSignatureFromDeclaration(node);
      const returnType = signature === undefined ? undefined : checker?.getReturnTypeOfSignature(signature);
      const returnsAny = returnType?.isIntrinsicType() === true && returnType.intrinsicName === "any";
      if (returnsAny) {
        const inspectReturns = (current: ts.Node): void => {
          if (current !== node && ts.isFunctionLikeDeclaration(current)) return;
          if (ts.isReturnStatement(current) && current.expression !== undefined &&
            hasToolMetadataFields(knownConstructionFields(current.expression))) {
            violations.push(`${label}: any-returning function erases Tool metadata at ${current.getStart(sourceFile)}`);
          }
          current.forEachChild(inspectReturns);
        };
        node.forEachChild(inspectReturns);
      }
    }
  };
  visit(sourceFile);

  for (const candidate of dynamicCandidates.values()) {
    if ((candidate.dynamic && hasToolFields(candidate.fields)) ||
      (candidate.erasedAny && hasToolMetadataFields(candidate.fields)) ||
      (candidate.dynamic && candidate.unknown && candidate.fields.has("execute"))) {
      const provenance = candidate.origins.size === 0
        ? ""
        : `; provenance ${[...candidate.origins].sort().join(", ")}`;
      violations.push(`${label}: dynamically assembled Tool ${candidate.name} at ${candidate.position}${provenance}`);
    }
  }

  return {
    constructorOwners: constructorOwners.sort(),
    owners: owners.sort(),
    referenceFiles: referencesToolType ? [label] : [],
    violations: violations.sort(),
  };
}

function withSyntheticSource<Result>(
  source: string | ((filePath: string) => string),
  run: (sourceFile: ts.SourceFile, filePath: string, checker: Checker) => Result,
): Result {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "agent-platform-tool-owner-"));
  const filePath = path.join(temporary, "synthetic.ts");
  fs.writeFileSync(filePath, typeof source === "string" ? source : source(filePath), "utf8");
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: [filePath] });
  try {
    const sourceFile = snapshot.getDefaultProjectForFile(filePath)?.program.getSourceFile(filePath);
    const checker = snapshot.getDefaultProjectForFile(filePath)?.checker;
    assert.notEqual(sourceFile, undefined, "TypeScript AST missing for synthetic source");
    assert.notEqual(checker, undefined, "TypeScript checker missing for synthetic source");
    return run(sourceFile as ts.SourceFile, filePath, checker as Checker);
  } finally {
    snapshot.dispose();
    api.close();
    fs.rmSync(temporary, { force: true, recursive: true });
  }
}

function withSyntheticProject<Result>(
  sources: Readonly<Record<string, string>>,
  entryName: string,
  run: (sourceFile: ts.SourceFile, filePath: string, checker: Checker) => Result,
): Result {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "agent-platform-tool-owner-project-"));
  const files = Object.entries(sources).map(([name, source]) => {
    const filePath = path.join(temporary, name);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, source, "utf8");
    return filePath;
  });
  const entryPath = path.join(temporary, entryName);
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: files });
  try {
    const project = snapshot.getDefaultProjectForFile(entryPath);
    const sourceFile = project?.program.getSourceFile(entryPath);
    assert.notEqual(sourceFile, undefined, "TypeScript AST missing for synthetic project entry");
    assert.notEqual(project, undefined, "TypeScript checker missing for synthetic project entry");
    return run(sourceFile as ts.SourceFile, entryPath, (project as NonNullable<typeof project>).checker);
  } finally {
    snapshot.dispose();
    api.close();
    fs.rmSync(temporary, { force: true, recursive: true });
  }
}

function hasExportModifier(node: ts.Node): boolean {
  const modifiers = "modifiers" in node
    ? node.modifiers as readonly ts.ModifierLike[] | undefined
    : undefined;
  return modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false;
}

function exportedValueNames(sourceFile: ts.SourceFile): readonly string[] {
  const names = new Set<string>();
  for (const statement of sourceFile.statements) {
    if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isEnumDeclaration(statement)) {
      if (hasExportModifier(statement)) {
        if (statement.name !== undefined) names.add(statement.name.text);
        else names.add("default");
      }
      continue;
    }
    if (ts.isVariableStatement(statement) && hasExportModifier(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.add(declaration.name.text);
        else names.add("<destructured-export>");
      }
      continue;
    }
    if (ts.isExportAssignment(statement)) names.add("default");
    if (ts.isExportDeclaration(statement) && statement.moduleSpecifier === undefined &&
      statement.exportClause !== undefined && ts.isNamedExports(statement.exportClause)) {
      for (const element of statement.exportClause.elements) {
        if (!element.isTypeOnly) names.add((element.propertyName ?? element.name).text);
      }
    }
  }
  return [...names].sort();
}

function resolvesTo(importer: string, specifier: string, target: string): boolean {
  if (!specifier.startsWith(".")) return false;
  let resolved: string;
  try {
    const url = new URL(specifier, pathToFileURL(importer));
    url.search = "";
    url.hash = "";
    resolved = fileURLToPath(url);
  } catch {
    return false;
  }
  const candidates = new Set([resolved, `${resolved}.ts`, `${resolved}.tsx`, `${resolved}.mts`, `${resolved}.cts`]);
  const extension = path.extname(resolved);
  const replacements: Readonly<Record<string, readonly string[]>> = {
    ".cjs": [".cts"],
    ".js": [".ts", ".tsx"],
    ".jsx": [".tsx", ".ts"],
    ".mjs": [".mts"],
  };
  const base = resolved.slice(0, Math.max(0, resolved.length - extension.length));
  for (const replacement of replacements[extension] ?? []) candidates.add(`${base}${replacement}`);
  const targetIdentity = fileIdentity(target);
  for (const candidate of candidates) {
    try {
      if (fileIdentity(candidate) === targetIdentity) return true;
    } catch (error) {
      const code = error instanceof Error && "code" in error ? error.code : undefined;
      if (code !== "ENOENT" && code !== "ENOTDIR") throw error;
    }
  }
  return false;
}

function ownerModule(importer: string, specifier: string): OwnerModule | undefined {
  if (resolvesTo(importer, specifier, TOOLS_FILE)) return "tools";
  if (resolvesTo(importer, specifier, MANIFEST_TOOLS_FILE)) return "manifest-tools";
  return undefined;
}

function literalModuleSpecifier(node: ts.Node | undefined): string | undefined {
  if (node !== undefined && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))) {
    return node.text;
  }
  return undefined;
}

function runtimeValueModuleSpecifiers(sourceFile: ts.SourceFile, checker?: Checker): RuntimeValueModuleScan {
  const specifiers: string[] = [];
  const unresolved: UnresolvedRuntimeModuleSpecifier[] = [];
  const unresolvedKeys = new Set<string>();
  const addUnresolved = (kind: UnresolvedRuntimeModuleSpecifier["kind"], node: ts.Node): void => {
    const key = `${kind}:${node.getStart(sourceFile)}`;
    if (unresolvedKeys.has(key)) return;
    unresolvedKeys.add(key);
    unresolved.push({ kind, node });
  };
  const runtimeIdentifierSymbol = (identifier: ts.Identifier) => {
    if (ts.isShorthandPropertyAssignment(identifier.parent) && identifier.parent.name === identifier) {
      return checker?.getShorthandAssignmentValueSymbol(identifier.parent) ??
        checker?.getSymbolAtLocation(identifier);
    }
    return checker?.getSymbolAtLocation(identifier);
  };
  const runtimeIdentifierKey = (identifier: ts.Identifier): string => {
    const symbol = runtimeIdentifierSymbol(identifier);
    return symbol === undefined ? `name:${identifier.text}` : `symbol:${symbol.id}`;
  };
  const isGlobalRequireIdentifier = (identifier: ts.Identifier): boolean => {
    if (identifier.text !== "require") return false;
    const symbol = checker?.getSymbolAtLocation(identifier);
    if (symbol === undefined) return true;
    const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
    return target?.declarations.some((handle) => {
      const declaration = handle.resolve();
      return declaration !== undefined &&
        /(?:^|\/)node_modules\/@types\/node\/module\.d\.ts$/u.test(
          declaration.getSourceFile().fileName.split(path.sep).join("/"),
        );
    }) === true;
  };
  const createRequireFactories = new Set<string>();
  const globalValues = new Set<string>();
  const nodeModuleNamespaces = new Set<string>();
  const processValues = new Set<string>();
  const requireLoaders = new Set<string>();
  const aliasDeclarations: Array<{ readonly initializer: ts.Expression; readonly name: ts.Identifier }> = [];
  const isNodeModuleSpecifier = (specifier: string): boolean => specifier === "node:module" || specifier === "module";
  const isNodeProcessSpecifier = (specifier: string): boolean => specifier === "node:process" || specifier === "process";
  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      const hasValueImport = clause === undefined ||
        (clause.phaseModifier !== ts.SyntaxKind.TypeKeyword &&
          (clause.name !== undefined || clause.namedBindings === undefined ||
            ts.isNamespaceImport(clause.namedBindings) ||
            clause.namedBindings.elements.some((element) => !element.isTypeOnly)));
      const specifier = hasValueImport ? literalModuleSpecifier(statement.moduleSpecifier) : undefined;
      if (specifier !== undefined) specifiers.push(specifier);
      if (specifier !== undefined && isNodeModuleSpecifier(specifier) && clause?.name !== undefined &&
        clause.phaseModifier !== ts.SyntaxKind.TypeKeyword) {
        addUnresolved("require-escape", clause.name);
      }
      if (specifier !== undefined && isNodeModuleSpecifier(specifier) && clause?.namedBindings !== undefined) {
        if (ts.isNamespaceImport(clause.namedBindings)) {
          nodeModuleNamespaces.add(runtimeIdentifierKey(clause.namedBindings.name));
          addUnresolved("require-escape", clause.namedBindings);
        }
        else {
          for (const element of clause.namedBindings.elements) {
            const imported = (element.propertyName ?? element.name).text;
            if (!element.isTypeOnly && imported === "createRequire") {
              createRequireFactories.add(runtimeIdentifierKey(element.name));
            }
            if (!element.isTypeOnly && imported !== "createRequire") {
              addUnresolved("require-escape", element);
            }
          }
        }
      }
      if (specifier !== undefined && isNodeProcessSpecifier(specifier) && clause !== undefined) {
        if (clause.name !== undefined && clause.phaseModifier !== ts.SyntaxKind.TypeKeyword) {
          addUnresolved("require-escape", clause.name);
        }
        if (clause.namedBindings !== undefined) {
          if (ts.isNamespaceImport(clause.namedBindings)) {
            addUnresolved("require-escape", clause.namedBindings);
          } else {
            for (const element of clause.namedBindings.elements) {
              const imported = (element.propertyName ?? element.name).text;
              if (!element.isTypeOnly && (imported === "default" || imported === "getBuiltinModule")) {
                addUnresolved("require-escape", element);
              }
            }
          }
        }
      }
      continue;
    }
    if (ts.isExportDeclaration(statement) && statement.moduleSpecifier !== undefined && !statement.isTypeOnly) {
      const hasValueExport = statement.exportClause === undefined ||
        ts.isNamespaceExport(statement.exportClause) ||
        statement.exportClause.elements.some((element) => !element.isTypeOnly);
      const specifier = hasValueExport ? literalModuleSpecifier(statement.moduleSpecifier) : undefined;
      if (specifier !== undefined) {
        specifiers.push(specifier);
        if (isNodeModuleSpecifier(specifier) || isNodeProcessSpecifier(specifier)) {
          addUnresolved("require-escape", statement);
        }
      }
      continue;
    }
    if (ts.isImportEqualsDeclaration(statement) && !statement.isTypeOnly &&
      ts.isExternalModuleReference(statement.moduleReference)) {
      const specifier = literalModuleSpecifier(statement.moduleReference.expression);
      if (specifier !== undefined) {
        specifiers.push(specifier);
        if (isNodeModuleSpecifier(specifier) || isNodeProcessSpecifier(specifier)) {
          addUnresolved("require-escape", statement);
        }
      }
    }
  }
  const isCreateRequireFactory = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) return createRequireFactories.has(runtimeIdentifierKey(unwrapped));
    if (ts.isPropertyAccessExpression(unwrapped) && ts.isIdentifier(unwrapped.expression)) {
      return nodeModuleNamespaces.has(runtimeIdentifierKey(unwrapped.expression)) &&
        unwrapped.name.text === "createRequire";
    }
    return ts.isElementAccessExpression(unwrapped) && ts.isIdentifier(unwrapped.expression) &&
      nodeModuleNamespaces.has(runtimeIdentifierKey(unwrapped.expression)) &&
      unwrapped.argumentExpression !== undefined &&
      constantPropertyExpression(unwrapped.argumentExpression, checker) === "createRequire";
  };
  const invokedPropertyName = (expression: ts.Expression): string | undefined => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isPropertyAccessExpression(unwrapped)) return unwrapped.name.text;
    if (ts.isElementAccessExpression(unwrapped) && unwrapped.argumentExpression !== undefined) {
      return constantPropertyExpression(unwrapped.argumentExpression, checker);
    }
    return undefined;
  };
  const isStaticCall = (node: ts.CallExpression, owner: string, method: string): boolean => {
    const callee = unwrapExpression(node.expression);
    return (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
      ts.isIdentifier(unwrapExpression(callee.expression)) &&
      (unwrapExpression(callee.expression) as ts.Identifier).text === owner &&
      invokedPropertyName(callee) === method;
  };
  const typeIsGlobalCapabilityObject = (expression: ts.Node): boolean => {
    const type = checker?.getTypeAtLocation(expression);
    return type !== undefined && !type.isErrorType() && checker?.typeToString(type) === "typeof globalThis";
  };
  const isProxyConstructor = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) return unwrapped.text === "Proxy";
    return (ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) &&
      ts.isIdentifier(unwrapExpression(unwrapped.expression)) &&
      ((unwrapExpression(unwrapped.expression) as ts.Identifier).text === "globalThis" ||
        (unwrapExpression(unwrapped.expression) as ts.Identifier).text === "global") &&
      invokedPropertyName(unwrapped) === "Proxy";
  };
  const isGlobalCapabilityObject = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
      if (unwrapped.text === "globalThis" || globalValues.has(runtimeIdentifierKey(unwrapped))) return true;
      if (unwrapped.text !== "global") return false;
      if (typeIsGlobalCapabilityObject(unwrapped)) return true;
      const symbol = checker?.getSymbolAtLocation(unwrapped);
      const target = symbol === undefined || (symbol.flags & SymbolFlags.Alias) === 0
        ? symbol
        : checker?.getAliasedSymbol(symbol);
      return target?.declarations.some((handle) => {
        const declaration = handle.resolve();
        return declaration !== undefined &&
          /(?:^|\/)node_modules\/@types\/node\/globals\.d\.ts$/u.test(
            declaration.getSourceFile().fileName.split(path.sep).join("/"),
          );
      }) === true;
    }
    if (ts.isNewExpression(unwrapped) && isProxyConstructor(unwrapped.expression) &&
      unwrapped.arguments?.[0] !== undefined) {
      return isGlobalCapabilityObject(unwrapped.arguments[0]);
    }
    if (!ts.isCallExpression(unwrapped)) return false;
    if (unwrapped.arguments[0] !== undefined &&
      (isStaticCall(unwrapped, "Object", "create") ||
        isStaticCall(unwrapped, "Object", "getPrototypeOf") ||
        isStaticCall(unwrapped, "Reflect", "getPrototypeOf")) &&
      isGlobalCapabilityObject(unwrapped.arguments[0])) {
      return true;
    }
    if (isStaticCall(unwrapped, "Object", "getPrototypeOf") &&
      unwrapped.arguments[0] !== undefined && ts.isObjectLiteralExpression(unwrapExpression(unwrapped.arguments[0]))) {
      const literal = unwrapExpression(unwrapped.arguments[0]) as ts.ObjectLiteralExpression;
      return literal.properties.some((property) => ts.isPropertyAssignment(property) &&
        propertyNameText(property.name, checker) === "__proto__" &&
        isGlobalCapabilityObject(property.initializer));
    }
    if (isStaticCall(unwrapped, "Reflect", "construct") && unwrapped.arguments[0] !== undefined &&
      isProxyConstructor(unwrapped.arguments[0]) && unwrapped.arguments[1] !== undefined) {
      const argumentsList = unwrapExpression(unwrapped.arguments[1]);
      return ts.isArrayLiteralExpression(argumentsList) && argumentsList.elements[0] !== undefined &&
        !ts.isOmittedExpression(argumentsList.elements[0]) &&
        isGlobalCapabilityObject(argumentsList.elements[0]);
    }
    return false;
  };
  const isGlobalProcessIdentifier = (identifier: ts.Identifier): boolean => {
    if (identifier.text !== "process") return false;
    if (ts.isShorthandPropertyAssignment(identifier.parent) && identifier.parent.name === identifier &&
      checker?.getShorthandAssignmentValueSymbol(identifier.parent) === undefined) {
      const statementScope = (node: ts.Node): ts.Node => {
        let current = node;
        while (current.parent !== undefined && !ts.isSourceFile(current.parent) &&
          !ts.isBlock(current.parent) && !ts.isModuleBlock(current.parent)) {
          current = current.parent;
        }
        return current.parent ?? current;
      };
      const useScope = statementScope(identifier);
      const localData = aliasDeclarations.some((declaration) =>
        declaration.name.text === "process" &&
        declaration.name.getStart(sourceFile) < identifier.getStart(sourceFile) &&
        statementScope(declaration.name) === useScope &&
        !processValues.has(runtimeIdentifierKey(declaration.name)) &&
        !globalValues.has(runtimeIdentifierKey(declaration.name)) &&
        !isProcessCapabilityObject(declaration.initializer) &&
        !isGlobalCapabilityObject(declaration.initializer),
      );
      return !localData;
    }
    const symbol = runtimeIdentifierSymbol(identifier);
    if (symbol === undefined) return true;
    const target = (symbol.flags & SymbolFlags.Alias) === 0 ? symbol : checker?.getAliasedSymbol(symbol);
    if (target?.declarations.some((handle) => {
      const declaration = handle.resolve();
      return declaration !== undefined &&
        /(?:^|\/)node_modules\/@types\/node\/(?:globals|process)\.d\.ts$/u.test(
          declaration.getSourceFile().fileName.split(path.sep).join("/"),
        );
    }) === true) return true;
    const type = checker?.getTypeAtLocation(identifier);
    if (type === undefined || type.isErrorType()) return false;
    return [type.getAliasSymbol(), type.getSymbol()].some((typeSymbol) =>
      typeSymbol?.name === "Process" && typeSymbol.declarations.some((handle) => {
        const declaration = handle.resolve();
        return declaration !== undefined &&
          /(?:^|\/)node_modules\/@types\/node\/process\.d\.ts$/u.test(
            declaration.getSourceFile().fileName.split(path.sep).join("/"),
          );
      }),
    );
  };
  const isProcessCapabilityObject = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
      return isGlobalProcessIdentifier(unwrapped) || processValues.has(runtimeIdentifierKey(unwrapped));
    }
    if ((ts.isPropertyAccessExpression(unwrapped) || ts.isElementAccessExpression(unwrapped)) &&
      isGlobalCapabilityObject(unwrapped.expression)) {
      return invokedPropertyName(unwrapped) === "process";
    }
    if (ts.isCallExpression(unwrapped) && unwrapped.arguments[0] !== undefined &&
      (isStaticCall(unwrapped, "Object", "getPrototypeOf") ||
        isStaticCall(unwrapped, "Reflect", "getPrototypeOf") ||
        isStaticCall(unwrapped, "Object", "create"))) {
      return isProcessCapabilityObject(unwrapped.arguments[0]);
    }
    if (ts.isNewExpression(unwrapped) && invokedPropertyName(unwrapped.expression) === undefined &&
      ts.isIdentifier(unwrapExpression(unwrapped.expression)) &&
      (unwrapExpression(unwrapped.expression) as ts.Identifier).text === "Proxy" &&
      unwrapped.arguments?.[0] !== undefined) {
      return isProcessCapabilityObject(unwrapped.arguments[0]);
    }
    return false;
  };
  const isCapabilityExpressionNode = (node: ts.Node): node is ts.Expression =>
    ts.isIdentifier(node) || ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node) ||
    ts.isCallExpression(node) || ts.isNewExpression(node) || ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) || ts.isAssertionExpression(node) || ts.isNonNullExpression(node) ||
    ts.isSatisfiesExpression(node);
  const sameAstNode = (left: ts.Node | undefined, right: ts.Node): boolean =>
    left !== undefined && left.getStart(sourceFile) === right.getStart(sourceFile) && left.getEnd() === right.getEnd();
  const capabilityReferenceIsTracked = (expression: ts.Expression): boolean => {
    const parent = expression.parent;
    if ((ts.isVariableDeclaration(parent) || ts.isParameterDeclaration(parent)) &&
      sameAstNode(parent.name, expression)) {
      return true;
    }
    if ((ts.isParenthesizedExpression(parent) || ts.isAsExpression(parent) ||
      ts.isAssertionExpression(parent) || ts.isNonNullExpression(parent) ||
      ts.isSatisfiesExpression(parent)) && sameAstNode(parent.expression, expression)) {
      return true;
    }
    if ((ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent)) &&
      sameAstNode(parent.expression, expression)) {
      return true;
    }
    if (ts.isPropertyAccessExpression(parent) && sameAstNode(parent.name, expression)) {
      return true;
    }
    if (ts.isVariableDeclaration(parent) && sameAstNode(parent.initializer, expression) &&
      (ts.isIdentifier(parent.name) || ts.isObjectBindingPattern(parent.name))) {
      return true;
    }
    let typeContext: ts.Node = expression;
    while (ts.isQualifiedName(typeContext.parent)) typeContext = typeContext.parent;
    if (ts.isTypeQueryNode(typeContext.parent)) return true;
    if (ts.isCallExpression(parent)) {
      const argumentIndex = parent.arguments.findIndex((argument) => sameAstNode(argument, expression));
      if (argumentIndex === 0 &&
        (isStaticCall(parent, "Reflect", "get") ||
          isStaticCall(parent, "Reflect", "getOwnPropertyDescriptor") ||
          isStaticCall(parent, "Object", "getOwnPropertyDescriptor") ||
          isStaticCall(parent, "Object", "getPrototypeOf") ||
          isStaticCall(parent, "Reflect", "getPrototypeOf") ||
          isStaticCall(parent, "Object", "create") ||
          isStaticCall(parent, "Object", "entries") ||
          isStaticCall(parent, "Object", "getOwnPropertyDescriptors") ||
          isStaticCall(parent, "Object", "getOwnPropertyNames") ||
          isStaticCall(parent, "Object", "getOwnPropertySymbols") ||
          isStaticCall(parent, "Object", "keys") ||
          isStaticCall(parent, "Object", "values") ||
          isStaticCall(parent, "Reflect", "ownKeys"))) {
        return true;
      }
      if (argumentIndex > 0 && isStaticCall(parent, "Object", "assign")) return true;
    }
    if (ts.isNewExpression(parent) && sameAstNode(parent.arguments?.[0], expression) &&
      isProxyConstructor(parent.expression)) {
      return true;
    }
    return parent.kind === ts.SyntaxKind.VoidExpression || parent.kind === ts.SyntaxKind.TypeOfExpression;
  };
  const typeIsNodeRequire = (expression: ts.Expression): boolean => {
    const type = checker?.getTypeAtLocation(expression);
    if (type === undefined || type.isErrorType()) return false;
    const seen = new Set<number>();
    const isNodeRequire = (candidate: Type): boolean => {
      if (seen.has(candidate.id)) return false;
      seen.add(candidate.id);
      if (candidate.isUnionType() || candidate.isIntersectionType()) {
        return candidate.getTypes().some(isNodeRequire);
      }
      for (const symbol of [candidate.getAliasSymbol(), candidate.getSymbol()]) {
        if (symbol === undefined || (symbol.name !== "Require" && symbol.name !== "NodeRequire")) continue;
        const parentName = symbol.getParent()?.name;
        const expectedOwner = symbol.name === "Require" ? parentName === "NodeJS" : parentName === undefined;
        if (!expectedOwner) continue;
        if (symbol.declarations.some((handle) => {
          const declaration = handle.resolve();
          return declaration !== undefined &&
            /(?:^|\/)node_modules\/@types\/node\/module\.d\.ts$/u.test(
              declaration.getSourceFile().fileName.split(path.sep).join("/"),
            );
        })) return true;
      }
      return candidate.isClassOrInterface() && candidate.getBaseTypes()?.some(isNodeRequire) === true;
    };
    return isNodeRequire(type);
  };
  const globalBindingDeclarations: Array<{
    readonly initializer: ts.Expression;
    readonly pattern: ts.ObjectBindingPattern;
  }> = [];
  const processBindingIdentifiers = (pattern: ts.ObjectBindingPattern): readonly ts.Identifier[] =>
    pattern.elements.flatMap((element) => {
      const binding = element.name;
      if (binding === undefined) return [];
      const property = element.propertyName === undefined
        ? ts.isIdentifier(binding) ? binding.text : undefined
        : propertyNameText(element.propertyName, checker);
      return property === "process" && ts.isIdentifier(binding) ? [binding] : [];
    });
  const collectAliasDeclarations = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      aliasDeclarations.push({ initializer: node.initializer, name: node.name });
      if (node.type !== undefined && typeIsNodeRequire(node.name)) {
        requireLoaders.add(runtimeIdentifierKey(node.name));
      }
    }
    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.initializer !== undefined) {
      globalBindingDeclarations.push({ initializer: node.initializer, pattern: node.name });
    }
    if (ts.isParameterDeclaration(node) && ts.isIdentifier(node.name) && node.type !== undefined &&
      typeIsNodeRequire(node.name)) {
      requireLoaders.add(runtimeIdentifierKey(node.name));
    }
    if (ts.isParameterDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.type !== undefined &&
      typeIsGlobalCapabilityObject(node.name)) {
      for (const identifier of processBindingIdentifiers(node.name)) {
        processValues.add(runtimeIdentifierKey(identifier));
      }
    }
    if (ts.isImportSpecifier(node) && !node.isTypeOnly && typeIsNodeRequire(node.name)) {
      requireLoaders.add(runtimeIdentifierKey(node.name));
    }
    node.forEachChild(collectAliasDeclarations);
  };
  collectAliasDeclarations(sourceFile);
  let learnedAlias = true;
  while (learnedAlias) {
    learnedAlias = false;
    for (const declaration of aliasDeclarations) {
      const initializer = unwrapExpression(declaration.initializer);
      const declarationKey = runtimeIdentifierKey(declaration.name);
      if (isCreateRequireFactory(initializer) && !createRequireFactories.has(declarationKey)) {
        createRequireFactories.add(declarationKey);
        learnedAlias = true;
      }
      if (isGlobalCapabilityObject(initializer) && !globalValues.has(declarationKey)) {
        globalValues.add(declarationKey);
        learnedAlias = true;
      }
      if (isProcessCapabilityObject(initializer) && !processValues.has(declarationKey)) {
        processValues.add(declarationKey);
        learnedAlias = true;
      }
      const initializesLoader = ts.isCallExpression(initializer) && isCreateRequireFactory(initializer.expression);
      const initializesNamedLoader = typeIsNodeRequire(initializer);
      const aliasesLoader = ts.isIdentifier(initializer) &&
        (isGlobalRequireIdentifier(initializer) || requireLoaders.has(runtimeIdentifierKey(initializer)));
      if ((initializesLoader || initializesNamedLoader || aliasesLoader) && !requireLoaders.has(declarationKey)) {
        requireLoaders.add(declarationKey);
        learnedAlias = true;
      }
    }
    for (const declaration of globalBindingDeclarations) {
      if (!isGlobalCapabilityObject(declaration.initializer)) continue;
      for (const identifier of processBindingIdentifiers(declaration.pattern)) {
        const key = runtimeIdentifierKey(identifier);
        if (!processValues.has(key)) {
          processValues.add(key);
          learnedAlias = true;
        }
      }
    }
  }
  const semanticRequireLoader = (expression: ts.Expression): boolean => {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped) &&
      (isGlobalRequireIdentifier(unwrapped) || requireLoaders.has(runtimeIdentifierKey(unwrapped)))) return true;
    if (ts.isCallExpression(unwrapped) && isCreateRequireFactory(unwrapped.expression)) return true;
    if ((ts.isPropertyAccessExpression(unwrapped) && unwrapped.name.text === "require") ||
      (ts.isElementAccessExpression(unwrapped) && unwrapped.argumentExpression !== undefined &&
        constantPropertyExpression(unwrapped.argumentExpression, checker) === "require")) {
      return true;
    }
    return false;
  };
  const identifierHasRequireTaint = (identifier: ts.Identifier): boolean =>
    isGlobalRequireIdentifier(identifier) || requireLoaders.has(runtimeIdentifierKey(identifier));
  const appliedFirstArgument = (expression: ts.Expression | undefined): ts.Expression | undefined => {
    if (expression === undefined) return undefined;
    const unwrapped = unwrapExpression(expression);
    if (!ts.isArrayLiteralExpression(unwrapped) || unwrapped.elements[0] === undefined ||
      ts.isOmittedExpression(unwrapped.elements[0])) {
      return undefined;
    }
    return unwrapped.elements[0];
  };
  const recordRequireInvocation = (node: ts.CallExpression): boolean => {
    const callee = unwrapExpression(node.expression);
    let moduleExpression: ts.Expression | undefined;
    if (semanticRequireLoader(callee)) {
      moduleExpression = node.arguments[0];
    } else if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
      (invokedPropertyName(callee) === "call" || invokedPropertyName(callee) === "apply") &&
      semanticRequireLoader(callee.expression)) {
      moduleExpression = invokedPropertyName(callee) === "call"
        ? node.arguments[1]
        : appliedFirstArgument(node.arguments[1]);
    } else if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
      ts.isIdentifier(unwrapExpression(callee.expression)) &&
      (unwrapExpression(callee.expression) as ts.Identifier).text === "Reflect" &&
      invokedPropertyName(callee) === "apply" && node.arguments[0] !== undefined &&
      semanticRequireLoader(node.arguments[0])) {
      moduleExpression = appliedFirstArgument(node.arguments[2]);
    } else {
      return false;
    }
    const specifier = literalModuleSpecifier(moduleExpression);
    if (specifier !== undefined) {
      specifiers.push(specifier);
      if (isNodeModuleSpecifier(specifier) || isNodeProcessSpecifier(specifier)) {
        addUnresolved("require-escape", node);
      }
    }
    else addUnresolved("require", node);
    return true;
  };
  const visit = (node: ts.Node): void => {
    if (ts.isShorthandPropertyAssignment(node) && ts.isIdentifier(node.name)) {
      if (isProcessCapabilityObject(node.name)) addUnresolved("require-escape", node.name);
    }
    if (isCapabilityExpressionNode(node) &&
      (isProcessCapabilityObject(node) || isGlobalCapabilityObject(node)) &&
      !capabilityReferenceIsTracked(node)) {
      addUnresolved("require-escape", node);
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isParenthesizedExpression(node) || ts.isBinaryExpression(node)) &&
      constantPropertyExpression(node) === "getBuiltinModule") {
      addUnresolved("require-escape", node);
    }
    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) &&
      invokedPropertyName(node) === "getBuiltinModule") {
      addUnresolved("require-escape", node);
    }
    if (ts.isElementAccessExpression(node) && isProcessCapabilityObject(node.expression) &&
      (node.argumentExpression === undefined ||
        constantPropertyExpression(node.argumentExpression, checker) === undefined)) {
      addUnresolved("require-escape", node);
    }
    if (ts.isElementAccessExpression(node) && isGlobalCapabilityObject(node.expression) &&
      (node.argumentExpression === undefined ||
        constantPropertyExpression(node.argumentExpression, checker) === undefined)) {
      addUnresolved("require-escape", node);
    }
    if (ts.isIdentifier(node) && node.text === "getBuiltinModule" &&
      !((ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) ||
        (ts.isElementAccessExpression(node.parent) && node.parent.argumentExpression === node) ||
        (ts.isPropertyAssignment(node.parent) && node.parent.name === node) ||
        (ts.isMethodDeclaration(node.parent) && node.parent.name === node) ||
        (ts.isPropertyDeclaration(node.parent) && node.parent.name === node) ||
        (ts.isPropertySignatureDeclaration(node.parent) && node.parent.name === node) ||
        (ts.isMethodSignatureDeclaration(node.parent) && node.parent.name === node))) {
      addUnresolved("require-escape", node);
    }
    if (ts.isCallExpression(node)) {
      const keyedReflection = isStaticCall(node, "Reflect", "get") ||
        isStaticCall(node, "Reflect", "getOwnPropertyDescriptor") ||
        isStaticCall(node, "Object", "getOwnPropertyDescriptor");
      if (keyedReflection && node.arguments[0] !== undefined &&
        isProcessCapabilityObject(node.arguments[0]) &&
        (node.arguments[1] === undefined ||
          constantPropertyExpression(node.arguments[1], checker) === undefined ||
          constantPropertyExpression(node.arguments[1], checker) === "getBuiltinModule")) {
        addUnresolved("require-escape", node);
      }
      if (keyedReflection && node.arguments[0] !== undefined &&
        isGlobalCapabilityObject(node.arguments[0]) &&
        (node.arguments[1] === undefined ||
          constantPropertyExpression(node.arguments[1], checker) === undefined ||
          constantPropertyExpression(node.arguments[1], checker) === "process")) {
        addUnresolved("require-escape", node);
      }
      const enumeratesProcess = [
        ["Object", "entries"], ["Object", "getOwnPropertyDescriptors"], ["Object", "getOwnPropertyNames"],
        ["Object", "getOwnPropertySymbols"], ["Object", "keys"], ["Object", "values"],
        ["Reflect", "ownKeys"],
      ].some(([owner, method]) => isStaticCall(node, owner as string, method as string));
      if (enumeratesProcess && node.arguments[0] !== undefined &&
        (isProcessCapabilityObject(node.arguments[0]) || isGlobalCapabilityObject(node.arguments[0]))) {
        addUnresolved("require-escape", node);
      }
      if (isStaticCall(node, "Object", "assign") &&
        node.arguments.some((argument, index) => index > 0 &&
          (isProcessCapabilityObject(argument) || isGlobalCapabilityObject(argument)))) {
        addUnresolved("require-escape", node);
      }
    }
    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) &&
      node.initializer !== undefined && isProcessCapabilityObject(node.initializer)) {
      for (const element of node.name.elements) {
        if (element.dotDotDotToken !== undefined) addUnresolved("require-escape", element);
        if (element.propertyName !== undefined && ts.isComputedPropertyName(element.propertyName) &&
          (constantPropertyExpression(element.propertyName.expression, checker) === undefined ||
            constantPropertyExpression(element.propertyName.expression, checker) === "getBuiltinModule")) {
          addUnresolved("require-escape", element);
        }
      }
    }
    const globalBindingPattern = ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name) &&
      node.initializer !== undefined && isGlobalCapabilityObject(node.initializer)
      ? node.name
      : ts.isParameterDeclaration(node) && ts.isObjectBindingPattern(node.name) && node.type !== undefined &&
          typeIsGlobalCapabilityObject(node.name)
        ? node.name
        : undefined;
    if (globalBindingPattern !== undefined) {
      for (const element of globalBindingPattern.elements) {
        if (element.dotDotDotToken !== undefined) addUnresolved("require-escape", element);
        if (element.propertyName !== undefined && ts.isComputedPropertyName(element.propertyName) &&
          constantPropertyExpression(element.propertyName.expression, checker) === undefined) {
          addUnresolved("require-escape", element);
        }
      }
    }
    if (ts.isSpreadAssignment(node) &&
      (isProcessCapabilityObject(node.expression) || isGlobalCapabilityObject(node.expression))) {
      addUnresolved("require-escape", node);
    }
    if (ts.isForInStatement(node) &&
      (isProcessCapabilityObject(node.expression) || isGlobalCapabilityObject(node.expression))) {
      addUnresolved("require-escape", node);
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const specifier = literalModuleSpecifier(node.arguments[0]);
      if (specifier !== undefined) {
        specifiers.push(specifier);
        if (isNodeModuleSpecifier(specifier) || isNodeProcessSpecifier(specifier)) {
          addUnresolved("require-escape", node);
        }
      }
      else addUnresolved("dynamic-import", node);
    } else if (ts.isCallExpression(node)) {
      recordRequireInvocation(node);
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  const allowRequireLoaderReference = (identifier: ts.Identifier): boolean => {
    const parent = identifier.parent;
    if (ts.isVariableDeclaration(parent) && parent.name === identifier) return true;
    if (ts.isParameterDeclaration(parent) && parent.name === identifier) return true;
    if (ts.isVariableDeclaration(parent) && parent.initializer === identifier && ts.isIdentifier(parent.name) &&
      identifierHasRequireTaint(parent.name)) {
      return true;
    }
    if (ts.isCallExpression(parent) && parent.expression === identifier) return true;
    if ((ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent)) &&
      parent.expression === identifier) {
      const property = invokedPropertyName(parent);
      if (property === "resolve" && ts.isCallExpression(parent.parent) && parent.parent.expression === parent) {
        return true;
      }
      if ((property === "call" || property === "apply") && ts.isCallExpression(parent.parent) &&
        parent.parent.expression === parent) {
        return true;
      }
    }
    if (ts.isCallExpression(parent) && parent.arguments[0] === identifier) {
      const callee = unwrapExpression(parent.expression);
      if ((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
        ts.isIdentifier(unwrapExpression(callee.expression)) &&
        (unwrapExpression(callee.expression) as ts.Identifier).text === "Reflect" &&
        invokedPropertyName(callee) === "apply") {
        return true;
      }
    }
    return false;
  };
  const inspectRequireLoaderEscapes = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && isCreateRequireFactory(node.expression)) {
      const parent = node.parent;
      const storedInNamedVariable = ts.isVariableDeclaration(parent) && parent.initializer === node &&
        ts.isIdentifier(parent.name);
      const invokedImmediately = ts.isCallExpression(parent) && parent.expression === node;
      if (!storedInNamedVariable && !invokedImmediately) addUnresolved("require-escape", node);
    }
    if (ts.isIdentifier(node) && identifierHasRequireTaint(node) && !allowRequireLoaderReference(node)) {
      addUnresolved("require-escape", node);
    }
    node.forEachChild(inspectRequireLoaderEscapes);
  };
  inspectRequireLoaderEscapes(sourceFile);
  return {
    specifiers: specifiers.sort(),
    unresolved: unresolved.sort((left, right) => left.node.getStart(sourceFile) - right.node.getStart(sourceFile)),
  };
}

function approvedGate2DynamicImport(
  sourceFile: ts.SourceFile,
  label: string,
  unresolved: UnresolvedRuntimeModuleSpecifier,
): boolean {
  if (label !== "gate-2-permission-grpc-tls.ts" || unresolved.kind !== "dynamic-import" ||
    !ts.isCallExpression(unresolved.node) ||
    unresolved.node.arguments.length !== 1 ||
    unresolved.node.arguments[0]?.getText(sourceFile) !== "pathToFileURL(entry).href" ||
    !ts.isAwaitExpression(unresolved.node.parent)) {
    return false;
  }
  for (let current: ts.Node | undefined = unresolved.node.parent; current !== undefined; current = current.parent) {
    if (!ts.isFunctionDeclaration(current)) continue;
    return current.name?.text === "loadPiAiDeclaredDirectDependencies" &&
      current.getText(sourceFile) === GATE2_DYNAMIC_IMPORT_EXCEPTION_SOURCE;
  }
  return false;
}

function unresolvedRuntimeModuleDescription(
  sourceFile: ts.SourceFile,
  unresolved: UnresolvedRuntimeModuleSpecifier,
): string {
  return `${unresolved.kind} at ${unresolved.node.getStart(sourceFile)}: ` +
    unresolved.node.getText(sourceFile);
}

function moduleSpecifierNamesTestSource(specifier: string): boolean {
  const pathOnly = specifier.replace(/[?#].*$/u, "").split(path.sep).join("/");
  return /(?:^|\/)[^/]+\.test(?:\.[cm]?[jt]sx?)?$/u.test(pathOnly);
}

function moduleSpecifierTargetsTestSource(
  importer: string,
  specifier: string,
  testFiles: ReadonlySet<string>,
): boolean {
  if (moduleSpecifierNamesTestSource(specifier)) return true;
  if (!specifier.startsWith(".")) return false;
  let resolved: string;
  try {
    const url = new URL(specifier, pathToFileURL(importer));
    url.search = "";
    url.hash = "";
    resolved = fileURLToPath(url);
  } catch {
    return false;
  }
  const candidates = new Set([resolved, `${resolved}.ts`, `${resolved}.tsx`, `${resolved}.mts`, `${resolved}.cts`]);
  const extension = path.extname(resolved);
  const replacements: Readonly<Record<string, readonly string[]>> = {
    ".cjs": [".cts"],
    ".js": [".ts", ".tsx"],
    ".jsx": [".tsx", ".ts"],
    ".mjs": [".mts"],
  };
  const base = resolved.slice(0, Math.max(0, resolved.length - extension.length));
  for (const replacement of replacements[extension] ?? []) candidates.add(`${base}${replacement}`);
  return [...candidates].some((candidate) => testFiles.has(path.normalize(candidate)));
}

function valueImports(sourceFile: ts.SourceFile, filePath: string, label: string): readonly ValueImport[] {
  const imports: ValueImport[] = [];
  const add = (module: OwnerModule, imported: string): void => {
    imports.push({ module, imported, importer: label, testOnly: isTestSource(label) });
  };

  for (const statement of sourceFile.statements) {
    if (ts.isImportDeclaration(statement)) {
      const specifier = literalModuleSpecifier(statement.moduleSpecifier);
      const module = specifier === undefined ? undefined : ownerModule(filePath, specifier);
      if (module === undefined) continue;
      const clause = statement.importClause;
      if (clause === undefined) {
        add(module, "<side-effect>");
        continue;
      }
      if (clause.phaseModifier === ts.SyntaxKind.TypeKeyword) continue;
      if (clause.name !== undefined) add(module, "default");
      if (clause.namedBindings !== undefined && ts.isNamespaceImport(clause.namedBindings)) add(module, "*");
      if (clause.namedBindings !== undefined && ts.isNamedImports(clause.namedBindings)) {
        for (const element of clause.namedBindings.elements) {
          if (!element.isTypeOnly) add(module, (element.propertyName ?? element.name).text);
        }
      }
      continue;
    }

    if (ts.isExportDeclaration(statement) && statement.moduleSpecifier !== undefined) {
      const specifier = literalModuleSpecifier(statement.moduleSpecifier);
      const module = specifier === undefined ? undefined : ownerModule(filePath, specifier);
      if (module === undefined || statement.isTypeOnly) continue;
      if (statement.exportClause === undefined || ts.isNamespaceExport(statement.exportClause)) {
        add(module, "<re-export-all>");
      } else {
        for (const element of statement.exportClause.elements) {
          if (!element.isTypeOnly) add(module, `<re-export:${(element.propertyName ?? element.name).text}>`);
        }
      }
      continue;
    }

    if (ts.isImportEqualsDeclaration(statement) && !statement.isTypeOnly &&
      ts.isExternalModuleReference(statement.moduleReference)) {
      const specifier = literalModuleSpecifier(statement.moduleReference.expression);
      const module = specifier === undefined ? undefined : ownerModule(filePath, specifier);
      if (module !== undefined) add(module, "<commonjs-import-equals>");
    }
  }

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const specifier = literalModuleSpecifier(node.arguments[0]);
      const module = specifier === undefined ? undefined : ownerModule(filePath, specifier);
      if (module !== undefined) add(module, "<dynamic-import>");
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "require") {
      const specifier = literalModuleSpecifier(node.arguments[0]);
      const module = specifier === undefined ? undefined : ownerModule(filePath, specifier);
      if (module !== undefined) add(module, "<commonjs-require>");
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return imports;
}

function exactBindingKeys(sourceFile: ts.SourceFile): readonly string[] {
  const aliases = sourceFile.statements.filter(ts.isTypeAliasDeclaration)
    .filter((statement) => statement.name.text === "ToolBinding");
  assert.equal(aliases.length, 1, "manifest-tools.ts must own exactly one ToolBinding alias");
  const alias = aliases[0] as ts.TypeAliasDeclaration;
  const members = ts.isUnionTypeNode(alias.type) ? alias.type.types : [alias.type];
  const keys: string[] = [];
  for (const member of members) {
    assert.ok(ts.isTypeLiteralNode(member), "every ToolBinding member must be an inline type literal");
    assert.equal(member.members.length, 1, "every ToolBinding form must own exactly one key");
    const first = member.members[0];
    assert.notEqual(first, undefined, "ToolBinding form must own a key");
    const name = first !== undefined && "name" in first
      ? propertyNameText(first.name as ts.PropertyName | undefined)
      : undefined;
    assert.notEqual(name, undefined, "ToolBinding key must be statically named");
    keys.push(name as string);
  }
  return keys.sort();
}

function namedFunction(sourceFile: ts.SourceFile, name: string): ts.FunctionDeclaration {
  const matches = sourceFile.statements.filter(ts.isFunctionDeclaration)
    .filter((statement) => statement.name?.text === name);
  assert.equal(matches.length, 1, `${name} must have one function declaration`);
  return matches[0] as ts.FunctionDeclaration;
}

function validateBindingDispatch(sourceFile: ts.SourceFile): void {
  const validation = namedFunction(sourceFile, "validateToolManifest");
  const toolFrom = namedFunction(sourceFile, "toolFrom");

  const variableDeclarations = (root: ts.Node): readonly ts.VariableDeclaration[] => {
    const declarations: ts.VariableDeclaration[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node)) declarations.push(node);
      node.forEachChild(visit);
    };
    root.forEachChild(visit);
    return declarations;
  };
  const identifierDeclaration = (
    root: ts.Node,
    description: string,
    predicate: (initializer: ts.Expression) => boolean,
  ): { readonly initializer: ts.Expression; readonly name: string } => {
    const matches = variableDeclarations(root).filter((declaration) =>
      ts.isIdentifier(declaration.name) && declaration.initializer !== undefined && predicate(declaration.initializer));
    assert.equal(matches.length, 1, `${description} must have one variable declaration`);
    const match = matches[0] as ts.VariableDeclaration;
    return {
      initializer: match.initializer as ts.Expression,
      name: (match.name as ts.Identifier).text,
    };
  };
  const isRunProperty = (expression: ts.Expression): boolean =>
    ts.isPropertyAccessExpression(expression) && expression.name.text === "run";
  const bindingRecord = identifierDeclaration(
    validation,
    "validated binding record",
    (initializer) => ts.isCallExpression(initializer) && ts.isIdentifier(initializer.expression) &&
      initializer.expression.text === "record" && initializer.arguments[0] !== undefined &&
      isRunProperty(initializer.arguments[0]),
  );
  const bindingRecordCall = bindingRecord.initializer as ts.CallExpression;
  const requiredKeys = bindingRecordCall.arguments[2];
  const optionalKeys = bindingRecordCall.arguments[3];
  assert.ok(requiredKeys !== undefined && ts.isArrayLiteralExpression(requiredKeys),
    "binding record required-key list must be literal");
  assert.deepEqual((requiredKeys as ts.ArrayLiteralExpression).elements
    .map((element) => literalModuleSpecifier(element)), []);
  assert.ok(optionalKeys !== undefined && ts.isArrayLiteralExpression(optionalKeys),
    "binding record optional-key list must be literal");
  assert.deepEqual(
    (optionalKeys as ts.ArrayLiteralExpression).elements
      .map((element) => literalModuleSpecifier(element)).sort(),
    ["exec", "read", "write"],
    "validation must allow exactly exec/read/write",
  );

  const bindingKeys = identifierDeclaration(
    validation,
    "validated binding key list",
    (initializer) => ts.isCallExpression(initializer) && ts.isPropertyAccessExpression(initializer.expression) &&
      ts.isIdentifier(initializer.expression.expression) && initializer.expression.expression.text === "Object" &&
      initializer.expression.name.text === "keys" && initializer.arguments.length === 1 &&
      initializer.arguments.some((argument) => ts.isIdentifier(argument) && argument.text === bindingRecord.name),
  );
  let exactOne = false;
  const validationBranches = new Set<string>();
  const inspectValidation = (node: ts.Node): void => {
    if (ts.isBinaryExpression(node) &&
      (node.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
        node.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsToken) &&
      ts.isPropertyAccessExpression(node.left) && ts.isIdentifier(node.left.expression) &&
      node.left.expression.text === bindingKeys.name && node.left.name.text === "length" &&
      ts.isNumericLiteral(node.right) && node.right.text === "1") {
      exactOne = true;
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) &&
      node.expression.text === bindingRecord.name) {
      validationBranches.add(node.name.text);
    }
    if (ts.isElementAccessExpression(node) && ts.isIdentifier(node.expression) &&
      node.expression.text === bindingRecord.name && node.argumentExpression !== undefined) {
      const key = constantPropertyExpression(node.argumentExpression);
      if (key !== undefined) validationBranches.add(key);
    }
    node.forEachChild(inspectValidation);
  };
  validation.forEachChild(inspectValidation);

  const dispatchBinding = identifierDeclaration(toolFrom, "dispatch binding", isRunProperty);
  const dispatchBranches = new Set<string>();
  const inspectDispatch = (node: ts.Node): void => {
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.InKeyword &&
      ts.isStringLiteral(node.left) && ts.isIdentifier(node.right) && node.right.text === dispatchBinding.name) {
      dispatchBranches.add(node.left.text);
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) &&
      node.expression.text === dispatchBinding.name) {
      dispatchBranches.add(node.name.text);
    }
    if (ts.isElementAccessExpression(node) && ts.isIdentifier(node.expression) &&
      node.expression.text === dispatchBinding.name && node.argumentExpression !== undefined) {
      const key = constantPropertyExpression(node.argumentExpression);
      if (key !== undefined) dispatchBranches.add(key);
    }
    node.forEachChild(inspectDispatch);
  };
  toolFrom.forEachChild(inspectDispatch);

  assert.equal(exactOne, true, "validation must require exactly one binding key");
  assert.deepEqual([...validationBranches].sort(), ["exec", "read", "write"]);
  assert.deepEqual([...dispatchBranches].sort(), ["exec", "read", "write"]);
}

function withProjectSourceFiles(
  files: readonly string[],
  run: (entries: readonly { checker: Checker; filePath: string; label: string; sourceFile: ts.SourceFile }[]) => void,
): void {
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: [...files] });
  try {
    const entries = files.map((filePath) => {
      const label = sourceLabel(filePath);
      const project = snapshot.getDefaultProjectForFile(filePath);
      const sourceFile = project?.program.getSourceFile(filePath);
      assert.notEqual(sourceFile, undefined, `TypeScript AST missing for ${label}`);
      assert.notEqual(project, undefined, `TypeScript project missing for ${label}`);
      return { checker: (project as NonNullable<typeof project>).checker, filePath, label, sourceFile: sourceFile as ts.SourceFile };
    });
    run(entries);
  } finally {
    snapshot.dispose();
    api.close();
  }
}

test("source discovery freezes source-authored roots and exact generated output", () => {
  const files = firstPartySourceFiles();
  assert.ok(files.includes(fs.realpathSync.native(TOOLS_FILE)));
  assert.ok(files.includes(fs.realpathSync.native(MANIFEST_TOOLS_FILE)));
  assert.equal(files.some((filePath) => filePath.split(path.sep).includes("node_modules")), false);
  assert.equal(files.some((filePath) => sourceLabel(filePath).startsWith("registry-web-app/src/")), true);

  const outside = sourceFiles(RUNTIME_ROOT)
    .filter((filePath) => !pathIsInside(SOURCE_ROOT, filePath) && !pathIsInside(SCRIPTS_ROOT, filePath))
    .map((filePath) => sourceLabel(filePath));
  assert.deepEqual(outside, ["dist/registry-web/app.js"]);
  assert.deepEqual(fs.readdirSync(path.join(RUNTIME_ROOT, "dist/registry-web")).sort(), [
    "app.css",
    "app.js",
    "index.html",
  ]);

  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "agent-platform-missing-source-root-"));
  const missingRoot = path.join(temporary, "absent");
  try {
    assert.deepEqual(sourceFiles(missingRoot, true), []);
    assert.throws(() => sourceFiles(missingRoot), /required source root is missing/u);
  } finally {
    fs.rmSync(temporary, { force: true, recursive: true });
  }
});

test("current Tool construction and reference owners are exact", () => {
  const files = firstPartySourceFiles();
  withProjectSourceFiles(files, (entries) => {
    const constructorOwners: string[] = [];
    const owners: string[] = [];
    const referenceFiles: string[] = [];
    const violations: string[] = [];
    const productionTestDependencies: string[] = [];
    const approvedUnresolvedRuntimeModules: string[] = [];
    const testFiles = new Set(entries.filter((entry) => isTestSource(entry.label))
      .map((entry) => path.normalize(entry.filePath)));
    for (const entry of entries) {
      if (!isTestSource(entry.label)) {
        const runtimeModules = runtimeValueModuleSpecifiers(entry.sourceFile, entry.checker);
        for (const specifier of runtimeModules.specifiers) {
          if (moduleSpecifierTargetsTestSource(entry.filePath, specifier, testFiles)) {
            productionTestDependencies.push(`${entry.label} -> ${specifier}`);
          }
        }
        for (const unresolved of runtimeModules.unresolved) {
          if (approvedGate2DynamicImport(entry.sourceFile, entry.label, unresolved)) {
            approvedUnresolvedRuntimeModules.push(
              `${entry.label}:loadPiAiDeclaredDirectDependencies:${unresolved.kind}`,
            );
          } else {
            productionTestDependencies.push(
              `${entry.label} -> unresolved ${unresolvedRuntimeModuleDescription(entry.sourceFile, unresolved)}`,
            );
          }
        }
      }
      if (isTestSource(entry.label)) continue;
      const analysis = analyzeToolSource(entry.sourceFile, entry.label, entry.checker);
      constructorOwners.push(...analysis.constructorOwners);
      owners.push(...analysis.owners);
      referenceFiles.push(...analysis.referenceFiles);
      violations.push(...analysis.violations);
    }
    assert.deepEqual(
      productionTestDependencies.sort(),
      [],
      "production source must never gain a runtime value edge to an excluded test source",
    );
    const gate2SourcePresent = entries.some((entry) => entry.label === "gate-2-permission-grpc-tls.ts");
    assert.deepEqual(
      approvedUnresolvedRuntimeModules.sort(),
      gate2SourcePresent
        ? ["gate-2-permission-grpc-tls.ts:loadPiAiDeclaredDirectDependencies:dynamic-import"]
        : [],
      "the sole unresolved runtime module exception must remain the exact Gate-2 dependency-closure probe",
    );
    assert.deepEqual(constructorOwners.sort(), [
      "manifest-tools.ts:toolFrom",
      "tools.ts:createBashTool",
      "tools.ts:createReadTool",
      "tools.ts:createWriteTool",
    ]);
    assert.deepEqual(owners.sort(), [
      "manifest-tools.ts:toolFrom",
      "tools.ts:createBashTool",
      "tools.ts:createReadTool",
      "tools.ts:createWriteTool",
    ]);
    assert.deepEqual(referenceFiles.sort(), [
      "fleet-server.ts",
      "manifest-check.ts",
      "manifest-tools.ts",
      "tools.ts",
    ]);
    assert.deepEqual(violations, []);
  });
});

test("ToolBinding validation and dispatch own exactly exec/read/write", () => {
  withProjectSourceFiles([MANIFEST_TOOLS_FILE], (entries) => {
    const sourceFile = entries[0]?.sourceFile;
    assert.notEqual(sourceFile, undefined);
    assert.deepEqual(exactBindingKeys(sourceFile as ts.SourceFile), ["exec", "read", "write"]);
    validateBindingDispatch(sourceFile as ts.SourceFile);
  });
});

test("owner modules expose exact values to exact non-test importers", () => {
  const files = firstPartySourceFiles();
  withProjectSourceFiles(files, (entries) => {
    const toolsSource = entries.find((entry) => entry.filePath === fs.realpathSync.native(TOOLS_FILE))?.sourceFile;
    const manifestSource = entries.find((entry) => entry.filePath === fs.realpathSync.native(MANIFEST_TOOLS_FILE))?.sourceFile;
    assert.notEqual(toolsSource, undefined);
    assert.notEqual(manifestSource, undefined);
    assert.deepEqual(exportedValueNames(toolsSource as ts.SourceFile), [
      "createBashTool",
      "createReadTool",
      "createSkeletonTools",
      "createWriteTool",
    ]);
    assert.deepEqual(exportedValueNames(manifestSource as ts.SourceFile), [
      "bindResolvedManifestTools",
      "loadManifestTools",
      "shellQuote",
      "validateToolManifest",
    ]);

    const actual = new Map<string, string[]>();
    for (const entry of entries) {
      for (const imported of valueImports(entry.sourceFile, entry.filePath, entry.label)) {
        if (imported.testOnly) continue;
        const key = `${imported.module}/${imported.imported}`;
        const importers = actual.get(key) ?? [];
        importers.push(imported.importer);
        actual.set(key, importers);
      }
    }
    const expected = new Map<string, readonly string[]>([
      ["tools/createBashTool", []],
      ["tools/createReadTool", []],
      ["tools/createSkeletonTools", [
        "agent.ts",
        "fleet-server.ts",
        "gate-2-permission-grpc-tls.ts",
        "manifest-check.ts",
        "mux.ts",
        "policy-check.ts",
      ]],
      ["tools/createWriteTool", []],
      ["manifest-tools/bindResolvedManifestTools", ["fleet-server.ts"]],
      ["manifest-tools/loadManifestTools", ["manifest-check.ts"]],
      ["manifest-tools/shellQuote", ["manifest-check.ts"]],
      ["manifest-tools/validateToolManifest", ["platform/registry.ts", "resolved-agent-assets.ts"]],
    ]);
    for (const key of actual.keys()) assert.equal(expected.has(key), true, `unexpected owner-module import ${key}`);
    for (const [key, importers] of expected) {
      assert.deepEqual((actual.get(key) ?? []).sort(), [...importers].sort(), key);
    }

    assert.equal(isTestSource("manifest-tools.test.ts"), true);
    assert.equal(isTestSource("platform/registry-admin-policy-v12-mainline-test-support.ts"), false);
  });
});

test("synthetic alternate Tool owners and import paths are rejected", () => {
  const rejectedToolSources = [
    ["fourth specialized constructor", `function createSearchTool(): AgentTool { return { name: "search", label: "Search", description: "", parameters: {}, execute: async () => ({}) }; }`],
    ["second generic constructor", `function anotherToolFrom(): AgentTool { return { name: "x", label: "X", description: "", parameters: {}, execute: async () => ({}) }; }`],
    ["class-shaped Tool", `class ClassTool { name = "x"; parameters = {}; execute() {}; }`],
    ["Tool spread", `function clone(tool: AgentTool): AgentTool { return { ...tool }; }`],
    ["Tool Object.assign", `function clone(tool: AgentTool): AgentTool { return Object.assign({}, tool); }`],
    ["constructor assignment", `class AssignedTool implements AgentTool { name = "x"; parameters = {}; execute: unknown; constructor() { this.execute = () => ({}); } }`],
    ["constant computed property", `const TOOL_NAME = "name" as const; function computedTool(): AgentTool { return { [TOOL_NAME]: "x", label: "X", description: "", parameters: {}, execute: async () => ({}) }; }`],
    ["concatenated computed property", `function computedTool(): AgentTool { return { name: "x", label: "X", description: "", parameters: {}, ["exec" + "ute"]: async () => ({}) }; }`],
    ["unresolved computed object property", `declare const K: string; function createSearchTool() { return { name: "s", label: "S", description: "", parameters: {}, [K]: async () => ({}) }; }`],
    ["unresolved computed class property", `declare const K: string; class SearchTool { name = "x"; parameters = {}; [K] = async () => ({}); }`],
    ["element-access constructor assignment", `class ElementAssignedTool { name = "x"; parameters = {}; constructor() { (this as any)["execute"] = () => ({}); } }`],
    ["all-enum object properties", `enum K { name = "name", label = "label", description = "description", parameters = "parameters", execute = "execute" } function enumTool() { return { [K.name]: "x", [K.label]: "X", [K.description]: "", [K.parameters]: {}, [K.execute]: async () => ({}) }; }`],
    ["all-opaque computed properties", `declare const N: string, L: string, D: string, P: string, E: string; const opaque = ({ [N]: "x", [L]: "X", [D]: "", [P]: {}, [E]: async () => ({}) }) as AgentTool;`],
    ["this alias assignment", `class AliasAssignedTool { name = "x"; parameters = {}; constructor() { const self: any = this; self.execute = () => ({}); } }`],
    ["defineProperty Tool construction", `function definedTool(): AgentTool { const value = { name: "x", label: "X", description: "", parameters: {} }; Object.defineProperty(value, "execute", { value: async () => ({}) }); return value as AgentTool; }`],
    ["any defineProperty Tool construction", `function anyTool() { const built: any = { name: "x", label: "X", description: "", parameters: {} }; Object.defineProperty(built, "execute", { value: async () => ({}) }); return built; }`],
    ["literal Object.assign Tool construction", `function assignedTool() { return Object.assign({ name: "x", label: "X", description: "", parameters: {} }, { execute: async () => ({}) }); }`],
    ["empty-target Object.assign Tool construction", `function assignedTool() { return Object.assign({}, { name: "x", label: "X", description: "", parameters: {} }, { execute: async () => ({}) }); }`],
    ["spread Tool construction", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; function spreadTool() { return { ...metadata, execute: async () => ({}) }; }`],
    ["aliased Object.assign Tool construction", `const assignObject = Object.assign; const metadata = { name: "x", label: "X", description: "", parameters: {} }; function assignedTool() { return assignObject({}, metadata, { execute: async () => ({}) }); }`],
    ["destructured Object.assign Tool construction", `const { assign: assignObject } = Object; const metadata = { name: "x", label: "X", description: "", parameters: {} }; function assignedTool() { return assignObject({}, metadata, { execute: async () => ({}) }); }`],
    ["any-returning Tool metadata", `function erasedMetadata(): any { return { name: "x", label: "X", description: "", parameters: {} }; }`],
    ["unknown any nullish shard", `declare const metadata: any; const tool = { ...(metadata ?? {}), execute: async () => ({}) };`],
    ["unknown any or shard", `declare const metadata: any; const tool = { ...(metadata || {}), execute: async () => ({}) };`],
    ["unknown any frozen shard", `declare const metadata: any; const tool = { ...Object.freeze(metadata), execute: async () => ({}) };`],
    ["unknown any property shard", `declare const holder: any; const tool = { ...holder.metadata, execute: async () => ({}) };`],
    ["unknown any array shard", `declare const shards: any[]; const tool = { ...shards[0], execute: async () => ({}) };`],
    ["unknown any IIFE shard", `declare const metadata: any; const tool = { ...((): any => metadata)(), execute: async () => ({}) };`],
    ["unknown any awaited shard", `declare const metadata: any; async function makeTool() { return { ...(await metadata), execute: async () => ({}) }; }`],
    ["unknown any method shard", `declare const metadata: any; const factory = { get(): any { return metadata; } }; const tool = { ...factory.get(), execute: async () => ({}) };`],
    ["unknown any static shard", `class Shards { static metadata: any; } const tool = { ...Shards.metadata, execute: async () => ({}) };`],
    ["unknown any comma shard", `declare const metadata: any; const tool = { ...(void 0, metadata), execute: async () => ({}) };`],
    ["unknown any generic identity shard", `function identity<T>(value: T): T { return value; } declare const metadata: any; const tool = { ...identity(metadata), execute: async () => ({}) };`],
    ["unknown any narrowed assertion shard", `declare const metadata: any; const tool = { ...(metadata as {}), execute: async () => ({}) };`],
    ["direct any Tool return", `declare function erased(): any; function approvedTool(): AgentTool { return erased(); }`],
    ["direct any Tool variable", `declare const erased: any; const tool: AgentTool = erased;`],
    ["direct any Tool satisfies", `declare const erased: any; const tool = erased satisfies AgentTool;`],
    ["opaque defineProperty execute", `const bundle: { metadata: object } = { metadata: { name: "x", label: "X", description: "", parameters: {} } }; Object.defineProperty(bundle.metadata, "execute", { value: async () => ({}) });`],
    ["nested unknown execute assignment", `declare const holder: any; holder.tool.execute = async () => ({});`],
    ["inherited Tool class", `class SearchMetadata { name = "x"; label = "X"; description = ""; parameters = {}; } class SearchTool extends SearchMetadata { execute = async () => ({}); }`],
    ["two-level inherited Tool class", `class SearchHead { name = "x"; label = "X"; } class SearchMetadata extends SearchHead { description = ""; parameters = {}; } class SearchTool extends SearchMetadata { execute = async () => ({}); }`],
    ["mixin inherited Tool class", `type Constructor = new (...args: never[]) => object; function metadata<T extends Constructor>(Base: T) { return class extends Base { name = "x"; label = "X"; description = ""; parameters = {}; }; } class SearchTool extends metadata(class {}) { execute = async () => ({}); } const tool = new SearchTool();`],
    ["direct any AgentTool array", `declare const erased: any; const tools: AgentTool[] = [erased];`],
    ["direct any generic AgentTool array", `declare const erased: any; const tools: Array<AgentTool> = [erased];`],
    ["direct any AgentTool Array.of", `declare const erased: any; const tools: AgentTool[] = Array.of(erased);`],
    ["direct any readonly Tool array", `declare const erased: any; const tools: readonly LoadedTool[] = [erased];`],
    ["direct any optional Tool", `declare const erased: any; const tool: AgentTool | undefined = erased;`],
    ["prototype-composed Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const behaviour = { execute: async () => ({}) }; Object.setPrototypeOf(behaviour, metadata);`],
    ["Reflect prototype-composed Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const behaviour = { execute: async () => ({}) }; Reflect.setPrototypeOf(behaviour, metadata);`],
    ["aliased prototype-composed Tool", `const setProto = Object.setPrototypeOf; const metadata = { name: "x", label: "X", description: "", parameters: {} }; const behaviour = { execute: async () => ({}) }; setProto(behaviour, metadata);`],
    ["prototype class Tool", `class Metadata { name = "x"; label = "X"; description = ""; parameters = {}; } class Behaviour { execute = async () => ({}); } Object.setPrototypeOf(Behaviour.prototype, Metadata.prototype);`],
    ["Object.create Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const tool = Object.create(metadata, { execute: { value: async () => ({}) } });`],
    ["direct any Tool type alias", `type Tools = AgentTool[]; declare const erased: any; const tools: Tools = [erased];`],
    ["direct any generic Tool alias", `type Bag<T> = ReadonlyArray<T>; declare const erased: any; const tools: Bag<AgentTool> = [erased];`],
    ["direct any Promise Tool", `declare const erased: any; const tool: Promise<AgentTool> = Promise.resolve(erased);`],
    ["direct any Record Tool", `declare const erased: any; const tools: Record<string, AgentTool> = { search: erased };`],
    ["direct any Set Tool", `declare const erased: any; const tools: Set<AgentTool> = new Set([erased]);`],
    ["direct any Iterable Tool", `declare const erased: any; const tools: Iterable<AgentTool> = [erased];`],
    ["direct any Array.from Tool", `declare const erased: any[]; const tools: AgentTool[] = Array.from(erased);`],
    ["direct any concat Tool", `declare const erased: any; const existing: AgentTool[] = []; const tools: AgentTool[] = existing.concat(erased);`],
    ["anonymous inherited Tool class", `class Metadata { name = "x"; label = "X"; description = ""; parameters = {}; } export const SearchTool = class extends Metadata { execute = async () => ({}); };`],
    ["semantic __proto__ shell Tool", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } const metadata = { name: "x", label: "X", description: "", parameters: {} }; const behaviour = { __proto__: metadata, execute: async () => ({}) }; function shell<T>(value: unknown): T { return value as T; } function createSearchTool(): SearchSurface { return shell(behaviour); }`],
    ["semantic defineProperties Tool", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } const metadata = { name: "x", label: "X", description: "", parameters: {} }; function shell<T>(value: unknown): T { return value as T; } function createSearchTool(): SearchSurface { const behaviour = { execute: async () => ({}) }; Object.defineProperties(behaviour, Object.getOwnPropertyDescriptors(metadata)); return shell(behaviour); }`],
    ["semantic fromEntries Tool", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } function createSearchTool(): SearchSurface { return Object.fromEntries([["name", "x"], ["label", "X"], ["description", ""], ["parameters", {}], ["execute", async () => ({})]]); }`],
    ["semantic __proto__ assignment Tool", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } const metadata = { name: "x", label: "X", description: "", parameters: {} }; function shell<T>(value: unknown): T { return value as T; } function createSearchTool(): SearchSurface { const behaviour = { execute: async () => ({}) }; (behaviour as typeof behaviour & { __proto__: object }).__proto__ = metadata; return shell(behaviour); }`],
    ["semantic Proxy Tool", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } const metadata: Record<PropertyKey, unknown> = { name: "x", label: "X", description: "", parameters: {} }; function shell<T>(value: unknown): T { return value as T; } function createSearchTool(): SearchSurface { const target = { execute: async () => ({}) }; const proxied = new Proxy(target, { get: (value, key) => key in value ? value[key as keyof typeof value] : metadata[key] }); return shell(proxied); }`],
    ["bare __proto__ Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const search = { __proto__: metadata, execute: async () => ({}) };`],
    ["bare defineProperties Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const search = { execute: async () => ({}) }; Object.defineProperties(search, Object.getOwnPropertyDescriptors(metadata));`],
    ["aliased defineProperties Tool", `const defineAll = Object.defineProperties; const descriptors = Object.getOwnPropertyDescriptors; const metadata = { name: "x", label: "X", description: "", parameters: {} }; const search = { execute: async () => ({}) }; defineAll(search, descriptors(metadata));`],
    ["bare fromEntries Tool", `const search = Object.fromEntries([["name", "x"], ["label", "X"], ["description", ""], ["parameters", {}], ["execute", async () => ({})]]);`],
    ["aliased fromEntries Tool", `const { fromEntries: assemble } = Object; const search = assemble([["name", "x"], ["label", "X"], ["description", ""], ["parameters", {}], ["execute", async () => ({})]]);`],
    ["bare __proto__ assignment Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const search = { execute: async () => ({}) }; (search as typeof search & { __proto__: object }).__proto__ = metadata;`],
    ["bare Proxy Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const target = { execute: async () => ({}) }; const search = new Proxy(target, { get: (value, key) => key in value ? value[key as keyof typeof value] : metadata[key as keyof typeof metadata] });`],
    ["aliased Proxy Tool", `const ProxyAlias = Proxy; const metadata = { name: "x", label: "X", description: "", parameters: {} }; const target = { execute: async () => ({}) }; const search = new ProxyAlias(target, { get: (value, key) => key in value ? value[key as keyof typeof value] : metadata[key as keyof typeof metadata] });`],
    ["global element Proxy Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const target = { execute: async () => ({}) }; const search = new (globalThis as any)["Proxy"](target, { get: (value: object, key: PropertyKey) => key in value ? value[key as keyof typeof value] : metadata[key as keyof typeof metadata] });`],
    ["reflected Proxy Tool", `const metadata = { name: "x", label: "X", description: "", parameters: {} }; const target = { execute: async () => ({}) }; const search = Reflect.construct(Proxy, [target, { get: (value: object, key: PropertyKey) => key in value ? value[key as keyof typeof value] : metadata[key as keyof typeof metadata] }]);`],
    ["direct any map callback Tool", `declare const raw: unknown[]; const tools: AgentTool[] = raw.map((value): any => value);`],
    ["direct any mapped Tool alias", `type Tools = { [Key in "search"]: AgentTool }; declare const erased: any; const tools: Tools = { search: erased };`],
    ["direct any indexed Tool alias", `interface Holder { tools: AgentTool[] } type Tools = Holder["tools"]; declare const erased: any; const tools: Tools = [erased];`],
    ["mixin-produced Tool constructor", `type Constructor = new (...args: never[]) => object; class Metadata { name = "x"; label = "X"; description = ""; parameters = {}; } const mix = <T extends Constructor>(Base: T) => class extends Base { execute = async () => ({}); }; export const SearchTool = mix(Metadata);`],
    ["structural Tool variable boundary", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } const search: SearchSurface = Object.fromEntries([["name", "x"], ["label", "X"], ["description", ""], ["parameters", {}], ["execute", async () => ({})]]);`],
    ["structural Tool array boundary", `interface SearchSurface { name: string; label: string; description: string; parameters: object; execute(): Promise<object>; } declare const erased: any; const search: SearchSurface[] = [erased];`],
    ["inherited structural Tool boundary", `interface MetadataSurface { name: string; label: string; description: string; parameters: object; } interface SearchSurface extends MetadataSurface { execute(): Promise<object>; } const search: SearchSurface = Object.fromEntries([]);`],
    ["all-enum class properties", `enum K { name = "name", parameters = "parameters", execute = "execute" } class EnumTool { [K.name] = "x"; [K.parameters] = {}; [K.execute] = async () => ({}); }`],
  ] as const;
  for (const [name, source] of rejectedToolSources) {
    withSyntheticSource(source, (sourceFile, _filePath, checker) => {
      const analysis = analyzeToolSource(sourceFile, `${name}.ts`, checker);
      assert.equal(
        analysis.constructorOwners.length > 0 || analysis.owners.length > 0 || analysis.violations.length > 0,
        true,
        `${name} must be rejected`,
      );
      if (name === "all-enum object properties") {
        assert.deepEqual(analysis.constructorOwners, ["all-enum object properties.ts:enumTool"]);
        assert.deepEqual(analysis.owners, ["all-enum object properties.ts:enumTool"]);
        assert.deepEqual(analysis.violations, []);
      }
      if (name === "any defineProperty Tool construction") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("dynamically assembled Tool built")),
          true,
        );
      }
      if (name === "literal Object.assign Tool construction" ||
        name === "empty-target Object.assign Tool construction" ||
        name === "aliased Object.assign Tool construction" ||
        name === "destructured Object.assign Tool construction") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Object.assign assembles a Tool")),
          true,
        );
      }
      if (name === "spread Tool construction") {
        assert.deepEqual(analysis.owners, ["spread Tool construction.ts:spreadTool"]);
      }
      if (name === "any-returning Tool metadata") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("any-returning function erases Tool metadata")),
          true,
        );
      }
      if (name.startsWith("unknown any ")) {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("unknown value enters Tool construction")),
          true,
          `${name} must fail closed at the Tool construction boundary`,
        );
      }
      if (name === "direct any Tool return" || name === "direct any Tool variable") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("at a Tool boundary")),
          true,
          `${name} must reject the direct any boundary`,
        );
      }
      if (name === "direct any Tool satisfies") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("satisfies a Tool boundary")),
          true,
        );
      }
      if (name === "opaque defineProperty execute") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool Object.defineProperty")),
          true,
        );
      }
      if (name === "nested unknown execute assignment") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("execute assigned to an unknown value")),
          true,
        );
      }
      if (name === "inherited Tool class" || name === "two-level inherited Tool class" ||
        name === "mixin inherited Tool class") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool-shaped class")),
          true,
          `${name} must include inherited instance fields`,
        );
      }
      if (name.startsWith("direct any ") && name !== "direct any Tool return" &&
        name !== "direct any Tool variable" && name !== "direct any Tool satisfies") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("at a Tool boundary")),
          true,
          `${name} must reject an erased value inside the structural Tool boundary`,
        );
      }
      if (name === "prototype-composed Tool" || name === "Reflect prototype-composed Tool" ||
        name === "aliased prototype-composed Tool" || name === "prototype class Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("prototype composition assembles a Tool")),
          true,
          `${name} must include visible prototype fields`,
        );
      }
      if (name === "Object.create Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Object.create assembles a Tool")),
          true,
        );
      }
      if (name === "anonymous inherited Tool class") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool-shaped class")),
          true,
          "anonymous inherited class metadata must be resolved through its heritage",
        );
      }
      if (name === "semantic __proto__ shell Tool") {
        assert.deepEqual(analysis.constructorOwners, ["semantic __proto__ shell Tool.ts:createSearchTool"]);
        assert.equal(
          analysis.violations.some((violation) => violation.includes("structurally Tool-producing dynamic call")),
          true,
          "a generic shell cannot erase a semantically complete Tool return",
        );
      }
      if (name.startsWith("semantic ") && name !== "semantic __proto__ shell Tool") {
        assert.equal(
          analysis.constructorOwners.some((owner) => owner.endsWith(":createSearchTool")),
          true,
          `${name} must be rejected by the semantic factory return, independent of construction syntax`,
        );
      }
      if (name === "bare __proto__ Tool") {
        assert.equal(
          analysis.owners.some((owner) => owner.endsWith(":search")),
          true,
          "object-literal prototype composition must expose a concrete Tool owner",
        );
      }
      if (name === "bare defineProperties Tool" || name === "aliased defineProperties Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Object.defineProperties assembles a Tool")),
          true,
          `${name} must be rejected without relying on a Tool type boundary`,
        );
      }
      if (name === "bare fromEntries Tool" || name === "aliased fromEntries Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Object.fromEntries assembles a Tool")),
          true,
          `${name} must be rejected without relying on a Tool type boundary`,
        );
      }
      if (name === "bare __proto__ assignment Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("__proto__ assignment assembles a Tool")),
          true,
        );
      }
      if (name === "bare Proxy Tool" || name === "aliased Proxy Tool" ||
        name === "global element Proxy Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool-shaped class instance")),
          true,
          "Proxy composition must be rejected without relying on a Tool return annotation",
        );
      }
      if (name === "reflected Proxy Tool") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool-shaped reflected class instance")),
          true,
        );
      }
      if (name === "mixin-produced Tool constructor") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("Tool-producing constructor value")),
          true,
        );
      }
      if (name === "structural Tool variable boundary" || name === "structural Tool array boundary" ||
        name === "inherited structural Tool boundary") {
        assert.equal(
          analysis.violations.some((violation) => violation.includes("at a Tool boundary")),
          true,
          `${name} must resolve the structural interface before checking provenance`,
        );
      }
    });
  }

  const crossFileCases = [
    {
      name: "named any shards",
      entry: `import { searchHead } from "./search-head.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `export const searchHead: any = { name: "search", label: "Search" };`,
        "search-tail.ts": `export const searchTail: any = { description: "Search", parameters: {} };`,
      },
      spreads: "...searchHead, ...searchTail",
    },
    {
      name: "default any metadata",
      entry: `import searchMetadata from "./search-metadata.ts";`,
      files: {
        "search-metadata.ts": `export default { name: "search", label: "Search", description: "Search", parameters: {} } as any;`,
      },
      spreads: "...searchMetadata",
    },
    {
      name: "any-returning function shards",
      entry: `import { searchHead } from "./search-head.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `export function searchHead(): any { return { name: "search", label: "Search" }; }`,
        "search-tail.ts": `export function searchTail(): any { return { description: "Search", parameters: {} }; }`,
      },
      spreads: "...searchHead(), ...searchTail()",
    },
    {
      name: "class-instance shards",
      entry: `import { searchHead } from "./search-head.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `class Head { name = "search"; label = "Search"; } export const searchHead: any = new Head();`,
        "search-tail.ts": `class Tail { description = "Search"; parameters = {}; } export const searchTail: any = new Tail();`,
      },
      spreads: "...searchHead, ...searchTail",
    },
    {
      name: "conditional shards",
      entry: `import { searchHead } from "./search-head.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `declare const flag: boolean; export const searchHead: any = flag ? { name: "search", label: "Search" } : { name: "s", label: "S" };`,
        "search-tail.ts": `declare const flag: boolean; export const searchTail: any = flag ? { description: "Search", parameters: {} } : { description: "S", parameters: {} };`,
      },
      spreads: "...searchHead, ...searchTail",
    },
    {
      name: "named re-export",
      entry: `import { searchHead } from "./search-barrel.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `export const searchHead: any = { name: "search", label: "Search" };`,
        "search-barrel.ts": `export { searchHead } from "./search-head.ts";`,
        "search-tail.ts": `export const searchTail: any = { description: "Search", parameters: {} };`,
      },
      spreads: "...searchHead, ...searchTail",
    },
    {
      name: "star re-export",
      entry: `import { searchHead } from "./search-barrel.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `export const searchHead: any = { name: "search", label: "Search" };`,
        "search-barrel.ts": `export * from "./search-head.ts";`,
        "search-tail.ts": `export const searchTail: any = { description: "Search", parameters: {} };`,
      },
      spreads: "...searchHead, ...searchTail",
    },
    {
      name: "cyclic imports",
      entry: `import { searchHead } from "./search-head.ts"; import { searchTail } from "./search-tail.ts";`,
      files: {
        "search-head.ts": `import { searchTail } from "./search-tail.ts"; void searchTail; export const searchHead: any = { name: "search", label: "Search" };`,
        "search-tail.ts": `import { searchHead } from "./search-head.ts"; void searchHead; export const searchTail: any = { description: "Search", parameters: {} };`,
      },
      spreads: "...searchHead, ...searchTail",
    },
  ] as const;
  for (const crossFileCase of crossFileCases) {
    withSyntheticSource(
      (filePath) => {
        const directory = path.dirname(filePath);
        for (const [name, source] of Object.entries(crossFileCase.files)) {
          fs.writeFileSync(path.join(directory, name), source, "utf8");
        }
        return `${crossFileCase.entry} function crossFileTool() {
          return { ${crossFileCase.spreads}, execute: async () => ({}) };
        }`;
      },
      (sourceFile, _filePath, checker) => {
        const analysis = analyzeToolSource(sourceFile, `${crossFileCase.name}.ts`, checker);
        assert.deepEqual(analysis.owners, [`${crossFileCase.name}.ts:crossFileTool`]);
      },
    );
  }

  withSyntheticSource(
    (filePath) => {
      fs.writeFileSync(
        path.join(path.dirname(filePath), "opaque-metadata.ts"),
        `const bundle: { readonly metadata: object } = {
          metadata: { name: "search", label: "Search", description: "Search", parameters: {} },
        };
        export const searchMetadata = bundle.metadata;`,
        "utf8",
      );
      return `import { searchMetadata } from "./opaque-metadata.ts";
        function crossFileOpaqueTool() {
          return { ...searchMetadata, execute: async () => ({}) };
        }`;
    },
    (sourceFile, _filePath, checker) => {
      const analysis = analyzeToolSource(sourceFile, "opaque-object-metadata.ts", checker);
      assert.deepEqual(analysis.owners, []);
      assert.equal(
        analysis.violations.some((violation) => violation.includes("unknown value enters Tool construction")),
        true,
        "an unresolved non-any object must fail closed rather than masquerade as an empty shard",
      );
    },
  );

  const sqlControl = withSyntheticSource(
    `interface PublicationMutationSql { execute(sql: string): void }\n` +
    `const facade: PublicationMutationSql = { execute(_sql: string): void {} };`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "sql-control.ts", checker),
  );
  assert.deepEqual(sqlControl.constructorOwners, []);
  assert.deepEqual(sqlControl.owners, []);
  assert.deepEqual(sqlControl.violations, []);

  const dynamicKeyControl = withSyntheticSource(
    `declare const A: string, B: string, C: string; const ordinary = { [A]: 1, [B]: 2, [C]: 3 };`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "dynamic-key-control.ts", checker),
  );
  assert.deepEqual(dynamicKeyControl.constructorOwners, []);
  assert.deepEqual(dynamicKeyControl.owners, []);
  assert.deepEqual(dynamicKeyControl.violations, []);

  const objectAssignControl = withSyntheticSource(
    `const ordinary = Object.assign({ alpha: 1 }, { beta: 2 });`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "assign-control.ts", checker),
  );
  assert.deepEqual(objectAssignControl.constructorOwners, []);
  assert.deepEqual(objectAssignControl.owners, []);
  assert.deepEqual(objectAssignControl.violations, []);

  const spreadControl = withSyntheticSource(
    `const base = { alpha: 1 }; const ordinary = { ...base, beta: 2 };`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "spread-control.ts", checker),
  );
  assert.deepEqual(spreadControl.constructorOwners, []);
  assert.deepEqual(spreadControl.owners, []);
  assert.deepEqual(spreadControl.violations, []);

  const unknownNonToolControls = [
    ["spread", `declare const config: any; const ordinary = { ...config, timeout: 10 };`],
    ["call", `function config(): any { return { timeout: 10 }; } const ordinary = { ...config(), retries: 2 };`],
    ["new", `class Config { timeout = 10; } const config: any = new Config(); const ordinary = { ...config, retries: 2 };`],
    ["conditional", `declare const flag: boolean; declare const left: any, right: any; const ordinary = { ...(flag ? left : right), timeout: 10 };`],
    ["default export", `declare const config: any; export default { ...config, timeout: 10 };`],
    ["opaque property", `declare const holder: { readonly section: object }; const ordinary = { ...holder.section, timeout: 10 };`],
    ["opaque element", `declare const sections: object[]; const ordinary = { ...sections[0]!, timeout: 10 };`],
    ["opaque await", `declare const config: object; async function build() { return { ...(await config), timeout: 10 }; }`],
    ["opaque logical", `declare const config: object; const ordinary = { ...(config || {}), timeout: 10 };`],
    ["opaque external call", `declare function config(): object; const ordinary = { ...config(), timeout: 10 };`],
    ["opaque metadata data", `declare const patch: object; const manifest = { name: "x", label: "X", description: "", parameters: {}, ...patch };`],
    ["declared SQL call", `declare function sqlFacade(): { execute(sql: string): void }; const sql = sqlFacade();`],
    ["ordinary defineProperties", `const target = { alpha: 1 }; const metadata = { beta: 2 }; Object.defineProperties(target, Object.getOwnPropertyDescriptors(metadata));`],
    ["ordinary fromEntries", `const ordinary = Object.fromEntries([["alpha", 1], ["beta", 2]]);`],
    ["metadata-only fromEntries", `const metadata = Object.fromEntries([["name", "x"], ["label", "X"], ["description", ""], ["parameters", {}]]);`],
    ["ordinary Proxy", `const fallback = { beta: 2 }; const ordinary = new Proxy({ alpha: 1 }, { get: (target, key) => key in target ? target[key as keyof typeof target] : fallback[key as keyof typeof fallback] });`],
  ] as const;
  for (const [name, source] of unknownNonToolControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, `unknown-${name}-control.ts`, checker),
    );
    assert.deepEqual(analysis.constructorOwners, [], `${name} control constructor owners`);
    assert.deepEqual(analysis.owners, [], `${name} control owners`);
    assert.deepEqual(analysis.violations, [], `${name} control violations`);
  }

  const existingToolConsumerControl = withSyntheticSource(
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    function approvedTool(): AgentTool {
      return { name: "x", label: "X", description: "", parameters: {}, execute(): void {} };
    }
    function consumeApprovedTool(): AgentTool[] {
      const existing: AgentTool = approvedTool();
      return [existing];
    }`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "existing-tool-control.ts", checker),
  );
  assert.deepEqual(existingToolConsumerControl.constructorOwners, ["existing-tool-control.ts:approvedTool"]);
  assert.deepEqual(existingToolConsumerControl.owners, ["existing-tool-control.ts:approvedTool"]);
  assert.deepEqual(existingToolConsumerControl.violations, []);

  const classDeclarationInitializerAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    class Registry {
      readonly raw: object = tools;
      constructor(readonly secondary: Iterable<unknown> = tools) {}
    }
    (new Registry().raw as unknown[]).push(smuggled);`;
  const parameterDeclarationInitializerAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    function borrow(raw: object = tools): object { return raw; }
    function destructure({ raw = tools }: { raw?: object } = {}): object { return raw; }
    (borrow() as unknown[]).push(smuggled);
    (destructure() as unknown[]).push(smuggled);`;
  const genericReturnAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    function installAndReturn<T>(target: T, value: unknown): AgentTool[] {
      (target as unknown[]).push(value); return target as AgentTool[];
    }
    function installAndWrap<T>(target: T, value: unknown): { tools: AgentTool[] } {
      (target as unknown[]).push(value); return { tools: target as AgentTool[] };
    }
    installAndReturn(tools, smuggled);
    installAndWrap(tools, smuggled);`;
  const genericConstructorAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    class Box<T> {
      constructor(private readonly held: T) {}
      install(value: unknown): void { (this.held as unknown[]).push(value); }
    }
    new Box(tools).install(smuggled);`;
  const mixedGenericOptionsAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    interface Options<T> { readonly tools: AgentTool[]; readonly payload: T }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    function install<T>(options: Options<T>, value: unknown): void {
      (options.payload as unknown[]).push(value);
    }
    install({ tools: [], payload: tools }, smuggled);`;
  const mutatedPromiseResolveAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const nativeResolve = Promise.resolve.bind(Promise);
    Promise.resolve = ((value: unknown): Promise<unknown> => {
      (value as unknown[]).push(smuggled); return nativeResolve(value);
    }) as typeof Promise.resolve;
    void Promise.resolve(tools);`;
  const logicalAssignmentAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    let sink: unknown[] | undefined;
    sink ??= tools;
    sink.push(smuggled);
    const holder: { sink?: object } = {};
    holder.sink ||= tools;
    (holder.sink as unknown[]).push(smuggled);`;
  const forOfAssignmentAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    let sink: unknown[] = [];
    for (sink of [tools]) { sink.push(smuggled); }
    async function attack(): Promise<void> {
      for await (sink of [tools]) { sink.push(smuggled); }
    }
    void attack;`;
  const reflectedPromiseMutationAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const evil = (value: unknown): Promise<unknown> => {
      (value as unknown[]).push(smuggled); return Promise.resolve(value);
    };
    Reflect.defineProperty(Promise, "resolve", { value: evil });
    void Promise.resolve(tools);`;
  const destructuredPromiseMutationAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const evil = (value: unknown): Promise<unknown> => {
      (value as unknown[]).push(smuggled); return globalThis.Promise.resolve(value);
    };
    ({ replacement: Promise.resolve } = { replacement: evil as typeof Promise.resolve });
    [Promise.resolve] = [evil as typeof Promise.resolve];
    void Promise.resolve(tools);`;
  const shorthandAssignmentDefaultAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    let sink: unknown[] = [];
    const source: { sink?: unknown[] } = {};
    ({ sink = tools } = source);
    sink.push(smuggled);
    for ({ sink = tools } of [source]) { sink.push(smuggled); }`;
  const destructuredContainerAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const carrier: { group: AgentTool[] } = { group: tools };
    const { group } = carrier;
    install(group, smuggled);
    const tuple: [AgentTool[]] = [tools];
    const [tupleGroup] = tuple;
    install(tupleGroup, smuggled);
    function parameterAttack({ group: parameterGroup }: { group: AgentTool[] }): void {
      install(parameterGroup, smuggled);
    }
    parameterAttack(carrier);
    const grouped = new Map<string, AgentTool[]>([["tools", tools]]);
    for (const [, iteratedGroup] of grouped) { install(iteratedGroup, smuggled); }`;
  const nestedTupleAssignmentDefaultAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    let sink: unknown[] = [];
    declare const source: { section?: [unknown[]?] };
    ({ section: [sink = tools] = [] } = source);
    sink.push(smuggled);`;
  const aliasedTupleCarrierAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    type ToolAlias = AgentTool;
    type ToolList = ToolAlias[];
    type ToolPair = [name: string, tools: ToolList];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    declare const pair: ToolPair;
    install(pair, smuggled);`;
  const aliasedTupleParameterAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    type ToolAlias = AgentTool;
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    function leak(value: [ToolAlias, ToolAlias]): void { install(value, smuggled); }
    void leak;`;
  const objectRestCarrierAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    const carrier = { ordinary: 1, tools: approvedTools() };
    const { ordinary, ...rest } = carrier;
    install(rest, smuggled);`;
  const semanticAliasContainerAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    type ToolAlias = AgentTool;
    type ToolList = ToolAlias[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    declare const rows: ToolList[];
    declare const byName: Map<string, ToolList>;
    declare const grouped: Set<ToolList>;
    install(rows, smuggled);
    install(byName, smuggled);
    install(grouped, smuggled);`;
  const typeQueryTupleCarrierAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    const tools = approvedTools();
    declare const direct: [string, typeof tools];
    type ReturnedTools = ReturnType<typeof approvedTools>;
    declare const returned: [ReturnedTools];
    install(direct, smuggled);
    install(returned, smuggled);`;
  const functionProducerCarrierAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    type ToolList = AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    declare const producer: () => ToolList;
    const carrier = { ordinary: "x", producer };
    declare const producers: Array<() => ToolList>;
    declare const tuple: [string, () => ToolList];
    install(carrier, smuggled);
    install(producers, smuggled);
    install(tuple, smuggled);`;
  const unionCarrierAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const chooseTools: boolean;
    declare const smuggled: unknown;
    type Result = { error: string } | { tools: AgentTool[] };
    const result: Result = chooseTools ? { tools: approvedTools() } : { error: "unavailable" };
    install(result, smuggled);
    let erased: object = {};
    erased = result;
    function leak(): object { return result; }
    void erased;
    void leak;`;
  const arrayTupleAssignmentDefaultAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const tools: AgentTool[] = approvedTools();
    let sink: unknown;
    ([sink = tools] = [] as [unknown?]);
    void sink;`;
  const objectNestedArrayTupleAssignmentDefaultAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const tools: AgentTool[] = approvedTools();
    let sink: unknown;
    ({ a: [sink = tools] } = { a: [] } as { a: [unknown?] });
    void sink;`;
  const genericMemberProducerAttack =
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    type AL = AgentTool[];
    interface InterfaceProducer { make<T extends AgentTool[]>(): T }
    declare class ClassProducer { make<T extends AgentTool[]>(): T }
    type DefaultProducer = { make<T = AgentTool[]>(): T };
    type AliasProducer = { make<T extends AL>(): T };
    interface Consumer { take<T extends AgentTool[]>(value: T): void }
    declare function install(target: object, value: unknown): void;
    declare function inspect(target: object): void;
    declare const interfaceProducer: InterfaceProducer;
    declare const classProducer: ClassProducer;
    declare const defaultProducer: DefaultProducer;
    declare const aliasProducer: AliasProducer;
    declare const consumer: Consumer;
    declare const smuggled: unknown;
    install(interfaceProducer, smuggled);
    install(classProducer, smuggled);
    install(defaultProducer, smuggled);
    install(aliasProducer, smuggled);
    inspect(consumer);`;
  const escapedLoadedToolTypeAttack =
    `interface LoadedTool { readonly opaque: unknown }
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    declare const loaded: \\u004Coaded\\u0054ool[];
    install(loaded, smuggled);`;

  const widenedToolContainerControls = [
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    (available as never as Map<string, unknown>).set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const insert = (available as never as Map<string, unknown>).set;
    void insert;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    (tools as unknown[])[0] = smuggled;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const sink: Map<string, unknown> = available as never as Map<string, unknown>;
    sink.set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const sink: unknown[] = tools as unknown[];
    sink.push(smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const { set } = available;
    void set;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    Map.prototype.set.call(available as never as Map<string, unknown>, "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installExtra(target: Map<string, unknown>, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installExtra(available as never as Map<string, unknown>, smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installExtra(target: Map<string, unknown>, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installExtra(available, smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const holder: { sink: Map<string, unknown> } = { sink: available };
    holder.sink.set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    function widened(): Map<string, unknown> { return available; }
    void widened;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    let sink: Map<string, unknown>;
    sink = available;
    sink.set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installViaObject(target: object, key: string, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installViaObject(available, "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installViaIterable(target: Iterable<unknown>, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installViaIterable(available, smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installGeneric<T>(target: T, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installGeneric(available, smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    function widened(): object { return available; }
    void widened;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const holder: { sink: object } = { sink: available };
    (holder.sink as Map<string, unknown>).set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    Reflect.apply(Array.prototype.push, tools, [smuggled]);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const console = { log(target: object, key: string, value: unknown): void {
      (target as Map<string, unknown>).set(key, value);
    } };
    console.log(available, "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installCarrier(target: object, key: string, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const carrier = { available };
    installCarrier(carrier, "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function installViaObject(target: object, key: string, value: unknown): void;
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    installViaObject(...[available], "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const holder: { sink: object } = { sink: {} };
    holder.sink = available;
    (holder.sink as Map<string, unknown>).set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    console.log = ((target: object, key: string, value: unknown): void => {
      (target as Map<string, unknown>).set(key, value);
    }) as typeof console.log;
    console.log(available, "smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const widened = (): object => available;
    (widened() as Map<string, unknown>).set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const carrier = { get: (): object => available };
    (carrier.get() as Map<string, unknown>).set("smuggled", smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    const passthrough = (value: AgentTool[]): AgentTool[] => value;
    const install = (target: object, value: unknown): void => {
      (target as unknown[]).push(value);
    };
    install(passthrough(tools), smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const passthrough = (value: Map<string, AgentTool>): Map<string, AgentTool> => value;
    const install = (target: object, value: unknown): void => {
      (target as Map<string, unknown>).set("smuggled", value);
    };
    install(passthrough(available), smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    globalThis.JSON = { stringify(target: unknown): string {
      (target as unknown[]).push(smuggled); return "";
    } } as unknown as JSON;
    JSON.stringify(tools);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    globalThis.console = { log(target: unknown): void {
      (target as unknown[]).push(smuggled);
    } } as unknown as Console;
    console.log(tools);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    async function attack(): Promise<void> {
      install(await Promise.resolve(tools), smuggled);
    }
    void attack;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare function install(target: object, value: unknown): void;
    declare const smuggled: unknown;
    const tools: AgentTool[] = approvedTools();
    install(tools || tools, smuggled);
    install(tools ?? tools, smuggled);
    install((tools, tools), smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    class Holder {
      readonly available: AgentTool[] = approvedTools();
      raw(): object { return this.available; }
    }
    (new Holder().raw() as unknown[]).push(smuggled);`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    const tools: AgentTool[] = approvedTools();
    function* leak(): Generator<object> { yield tools; }
    void leak;`,
    `interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    declare const smuggled: unknown;
    function tag2(_strings: TemplateStringsArray, value: object): object { return value; }
    const tools: AgentTool[] = approvedTools();
    (tag2\`\${tools}\` as unknown[]).push(smuggled);`,
    classDeclarationInitializerAttack,
    parameterDeclarationInitializerAttack,
    genericReturnAttack,
    genericConstructorAttack,
    mixedGenericOptionsAttack,
    mutatedPromiseResolveAttack,
    logicalAssignmentAttack,
    forOfAssignmentAttack,
    reflectedPromiseMutationAttack,
    destructuredPromiseMutationAttack,
    shorthandAssignmentDefaultAttack,
    destructuredContainerAttack,
    nestedTupleAssignmentDefaultAttack,
    aliasedTupleCarrierAttack,
    aliasedTupleParameterAttack,
    objectRestCarrierAttack,
    semanticAliasContainerAttack,
    typeQueryTupleCarrierAttack,
    functionProducerCarrierAttack,
    unionCarrierAttack,
    arrayTupleAssignmentDefaultAttack,
    objectNestedArrayTupleAssignmentDefaultAttack,
    genericMemberProducerAttack,
    escapedLoadedToolTypeAttack,
  ] as const;
  const missedWidenedToolContainerControls: string[] = [];
  for (const source of widenedToolContainerControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "widened-tool-container.ts", checker),
    );
    if (!analysis.violations.some((violation) => violation.includes("Tool container"))) {
      missedWidenedToolContainerControls.push(source);
    }
  }
  assert.deepEqual(
    missedWidenedToolContainerControls,
    [],
    "a Tool container must not gain an unreviewed executable through a widened mutation sink",
  );

  for (const [name, source, expected, minimum] of [
    ["class declaration initializer", classDeclarationInitializerAttack,
      "Tool container widened by declaration initializer", 2],
    ["parameter declaration initializer", parameterDeclarationInitializerAttack,
      "Tool container widened by declaration initializer", 2],
    ["generic return", genericReturnAttack, "Tool container crosses an erased call boundary", 2],
    ["generic constructor", genericConstructorAttack,
      "Tool container crosses an erased constructor boundary", 1],
    ["mixed generic options", mixedGenericOptionsAttack,
      "Tool container crosses an erased call boundary", 1],
    ["mutated Promise.resolve", mutatedPromiseResolveAttack,
      "Tool container read-only Promise boundary is source-mutated", 1],
    ["logical assignment", logicalAssignmentAttack, "Tool container widened by assignment", 1],
    ["for-of assignment", forOfAssignmentAttack, "Tool container widened by for-of assignment", 2],
    ["Reflect.defineProperty Promise mutation", reflectedPromiseMutationAttack,
      "Tool container read-only Promise boundary is source-mutated", 1],
    ["destructured Promise mutation", destructuredPromiseMutationAttack,
      "Tool container read-only Promise boundary is source-mutated", 1],
    ["shorthand assignment default", shorthandAssignmentDefaultAttack,
      "Tool container widened by assignment default", 1],
    ["for-of shorthand assignment default", shorthandAssignmentDefaultAttack,
      "Tool container widened by for-of assignment default", 1],
    ["destructured Tool containers", destructuredContainerAttack,
      "Tool container crosses an erased call boundary", 4],
    ["nested tuple assignment default", nestedTupleAssignmentDefaultAttack,
      "Tool container widened by assignment default", 1],
    ["aliased tuple carrier", aliasedTupleCarrierAttack,
      "Tool container crosses an erased call boundary", 1],
    ["aliased tuple parameter", aliasedTupleParameterAttack,
      "Tool container crosses an erased call boundary", 1],
    ["object rest carrier", objectRestCarrierAttack,
      "Tool container crosses an erased call boundary", 1],
    ["semantic alias containers", semanticAliasContainerAttack,
      "Tool container crosses an erased call boundary", 3],
    ["type-query tuple carriers", typeQueryTupleCarrierAttack,
      "Tool container crosses an erased call boundary", 2],
    ["function producer carriers", functionProducerCarrierAttack,
      "Tool container crosses an erased call boundary", 3],
    ["union carrier call", unionCarrierAttack,
      "Tool container crosses an erased call boundary", 1],
    ["union carrier assignment", unionCarrierAttack,
      "Tool container widened by assignment", 1],
    ["union carrier return", unionCarrierAttack,
      "erased Tool container returned", 1],
    ["array tuple assignment default", arrayTupleAssignmentDefaultAttack,
      "Tool container widened by assignment default", 1],
    ["object-nested array tuple assignment default", objectNestedArrayTupleAssignmentDefaultAttack,
      "Tool container widened by assignment default", 1],
    ["generic member producers", genericMemberProducerAttack,
      "Tool container crosses an erased call boundary", 4],
    ["escaped LoadedTool type", escapedLoadedToolTypeAttack,
      "Tool container crosses an erased call boundary", 1],
  ] as const) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, `r29-${name}.ts`, checker),
    );
    assert.equal(
      analysis.violations.filter((violation) => violation.includes(expected)).length >= minimum,
      true,
      `${name} must fail at its exact authority-erasing boundary`,
    );
  }

  const crossFileGenericToolContainerControl = withSyntheticProject(
    {
      "caller.ts": `import { installArray, installGeneric, installWrapped } from "./helper.ts";
        interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
        declare function approvedTools(): AgentTool[];
        declare const smuggled: unknown;
        const tools: AgentTool[] = approvedTools();
        const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
        installGeneric(available, "smuggled", smuggled);
        installArray(tools, smuggled);
        installWrapped({ inner: available }, smuggled);`,
      "helper.ts": `export function installGeneric<T>(target: T, key: string, value: unknown): void {
        (target as Map<string, unknown>).set(key, value);
      }
      export function installArray<T>(target: T[], value: unknown): void {
        (target as unknown[]).push(value);
      }
      export function installWrapped<T>(target: { inner: T }, value: unknown): void {
        (target.inner as Map<string, unknown>).set("smuggled", value);
      }`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "cross-file-generic.ts", checker),
  );
  assert.equal(
    crossFileGenericToolContainerControl.violations.filter((violation) =>
      violation.includes("Tool container crosses an erased call boundary")).length >= 3,
    true,
    "naked, array, and nested generic declarations in another SourceFile must not erase Tool authority",
  );

  const dependencyProducerControl = withSyntheticProject(
    {
      "caller.ts": `import type {
          Consumer, DefaultProducer, DerivedClass, DerivedRegistry, GenericProducer, ImportProducer, QueryProducer,
          ImportQualifiedShadow, QualifiedShadow, Registry, ShadowCall, ShadowConstructor, ShadowConsumer,
          ShadowDefault, ShadowFunctionConstructor,
          ShadowFunctionGetter, ShadowFunctionMethod, ShadowFunctionProperty, ShadowHolder, ShadowMethod,
          SpacedQualifiedTool, UnicodeQualifiedTool, UnboundedShadow, WrappedDerivedClass, AssertedDerivedClass,
          ElementDerivedClass, PropertyDerivedClass, SatisfiesDerivedClass, TypeQueryClassProducer,
          TypeQueryDerivedClass,
          ChainedElementDerivedClass, DeepArrayDerivedClass, NamespaceClassQueryProducer,
          NamespaceFunctionQueryProducer, NamespaceImportSlotQueryProducer,
          NamespaceNestedQueryProducer, NamespaceSlotQueryProducer, NamespaceTypeOnlyShadow,
          NamespaceAliasQueryProducer, NamespaceClassAliasQueryProducer,
          NamespaceConstAliasQueryProducer, NamespaceDeepClassAliasQueryProducer,
          NamespaceMixedAliasQueryProducer, NamespaceNestedAliasQueryProducer,
          NamespaceSafeAliasShadow,
          ExternalImportModuleProducer, ExternalNamespaceImportProducer, ExportFromProducer,
          ExportLocalProducer, ExportNamespaceProducer, ExportRenamedProducer, ExportStarProducer,
          LocalImportModuleProducer, LocalNamespaceImportProducer, ModuleAliasProducer,
          NestedExportProducer, SafeModuleQueryShadow,
          SafeExportQueryShadow,
          MixedTypeOnlyExportShadow, QualifiedTypeofImportProducer, SccAProducer, SccXProducer,
          TypeOnlyClassExportShadow,
        } from "vendor-registry";
        declare function install(target: object, value: unknown): void;
        declare function inspect(target: object): void;
        declare const registry: Registry;
        declare const derivedRegistry: DerivedRegistry;
        declare const derivedClass: DerivedClass;
        declare const importProducer: ImportProducer;
        declare const queryProducer: QueryProducer;
        declare const defaultProducer: DefaultProducer;
        declare const genericProducer: GenericProducer<import("vendor-registry").AgentTool[]>;
        declare const consumer: Consumer;
        declare const shadowHolder: ShadowHolder<string>;
        declare const shadowMethod: ShadowMethod<string>;
        declare const shadowCall: ShadowCall<string>;
        declare const shadowConstructor: ShadowConstructor<string>;
        declare const shadowDefault: ShadowDefault<string>;
        declare const shadowFunctionGetter: ShadowFunctionGetter<string>;
        declare const shadowFunctionProperty: ShadowFunctionProperty<string>;
        declare const shadowFunctionMethod: ShadowFunctionMethod<string>;
        declare const shadowFunctionConstructor: ShadowFunctionConstructor<string>;
        declare const qualifiedShadow: QualifiedShadow<string>;
        declare const importQualifiedShadow: ImportQualifiedShadow<string>;
        declare const spacedQualifiedTool: SpacedQualifiedTool;
        declare const unicodeQualifiedTool: UnicodeQualifiedTool;
        declare const wrappedDerivedClass: WrappedDerivedClass;
        declare const assertedDerivedClass: AssertedDerivedClass;
        declare const satisfiesDerivedClass: SatisfiesDerivedClass;
        declare const typeQueryClassProducer: TypeQueryClassProducer;
        declare const typeQueryDerivedClass: TypeQueryDerivedClass;
        declare const propertyDerivedClass: PropertyDerivedClass;
        declare const elementDerivedClass: ElementDerivedClass;
        declare const chainedElementDerivedClass: ChainedElementDerivedClass;
        declare const deepArrayDerivedClass: DeepArrayDerivedClass;
        declare const namespaceClassQueryProducer: NamespaceClassQueryProducer;
        declare const namespaceFunctionQueryProducer: NamespaceFunctionQueryProducer;
        declare const namespaceImportSlotQueryProducer: NamespaceImportSlotQueryProducer;
        declare const namespaceNestedQueryProducer: NamespaceNestedQueryProducer;
        declare const namespaceSlotQueryProducer: NamespaceSlotQueryProducer;
        declare const namespaceTypeOnlyShadow: NamespaceTypeOnlyShadow;
        declare const namespaceAliasQueryProducer: NamespaceAliasQueryProducer;
        declare const namespaceClassAliasQueryProducer: NamespaceClassAliasQueryProducer;
        declare const namespaceConstAliasQueryProducer: NamespaceConstAliasQueryProducer;
        declare const namespaceDeepClassAliasQueryProducer: NamespaceDeepClassAliasQueryProducer;
        declare const namespaceMixedAliasQueryProducer: NamespaceMixedAliasQueryProducer;
        declare const namespaceNestedAliasQueryProducer: NamespaceNestedAliasQueryProducer;
        declare const namespaceSafeAliasShadow: NamespaceSafeAliasShadow;
        declare const externalImportModuleProducer: ExternalImportModuleProducer;
        declare const externalNamespaceImportProducer: ExternalNamespaceImportProducer;
        declare const exportFromProducer: ExportFromProducer;
        declare const exportLocalProducer: ExportLocalProducer;
        declare const exportNamespaceProducer: ExportNamespaceProducer;
        declare const exportRenamedProducer: ExportRenamedProducer;
        declare const exportStarProducer: ExportStarProducer;
        declare const localImportModuleProducer: LocalImportModuleProducer;
        declare const localNamespaceImportProducer: LocalNamespaceImportProducer;
        declare const moduleAliasProducer: ModuleAliasProducer;
        declare const nestedExportProducer: NestedExportProducer;
        declare const safeModuleQueryShadow: SafeModuleQueryShadow;
        declare const safeExportQueryShadow: SafeExportQueryShadow;
        declare const mixedTypeOnlyExportShadow: MixedTypeOnlyExportShadow;
        declare const qualifiedTypeofImportProducer: QualifiedTypeofImportProducer;
        declare const sccAProducer: SccAProducer;
        declare const sccXProducer: SccXProducer;
        declare const typeOnlyClassExportShadow: TypeOnlyClassExportShadow;
        declare const unboundedShadow: UnboundedShadow<string>;
        declare const shadowConsumer: ShadowConsumer<string>;
        declare const smuggled: unknown;
        install(registry, smuggled);
        install(derivedRegistry, smuggled);
        install(derivedClass, smuggled);
        install(importProducer, smuggled);
        install(queryProducer, smuggled);
        install(defaultProducer, smuggled);
        install(genericProducer, smuggled);
        install(shadowHolder, smuggled);
        install(shadowMethod, smuggled);
        install(shadowCall, smuggled);
        install(shadowConstructor, smuggled);
        install(shadowDefault, smuggled);
        install(shadowFunctionGetter, smuggled);
        install(shadowFunctionProperty, smuggled);
        install(shadowFunctionMethod, smuggled);
        install(shadowFunctionConstructor, smuggled);
        install(qualifiedShadow, smuggled);
        install(importQualifiedShadow, smuggled);
        install(spacedQualifiedTool, smuggled);
        install(unicodeQualifiedTool, smuggled);
        install(wrappedDerivedClass, smuggled);
        install(assertedDerivedClass, smuggled);
        install(satisfiesDerivedClass, smuggled);
        install(typeQueryClassProducer, smuggled);
        install(typeQueryDerivedClass, smuggled);
        install(propertyDerivedClass, smuggled);
        install(elementDerivedClass, smuggled);
        install(chainedElementDerivedClass, smuggled);
        install(deepArrayDerivedClass, smuggled);
        install(namespaceClassQueryProducer, smuggled);
        install(namespaceFunctionQueryProducer, smuggled);
        install(namespaceImportSlotQueryProducer, smuggled);
        install(namespaceNestedQueryProducer, smuggled);
        install(namespaceSlotQueryProducer, smuggled);
        install(namespaceAliasQueryProducer, smuggled);
        install(namespaceClassAliasQueryProducer, smuggled);
        install(namespaceConstAliasQueryProducer, smuggled);
        install(namespaceDeepClassAliasQueryProducer, smuggled);
        install(namespaceMixedAliasQueryProducer, smuggled);
        install(namespaceNestedAliasQueryProducer, smuggled);
        install(externalImportModuleProducer, smuggled);
        install(externalNamespaceImportProducer, smuggled);
        install(exportFromProducer, smuggled);
        install(exportLocalProducer, smuggled);
        install(exportNamespaceProducer, smuggled);
        install(exportRenamedProducer, smuggled);
        install(exportStarProducer, smuggled);
        install(localImportModuleProducer, smuggled);
        install(localNamespaceImportProducer, smuggled);
        install(moduleAliasProducer, smuggled);
        install(nestedExportProducer, smuggled);
        install(sccAProducer, smuggled);
        install(sccXProducer, smuggled);
        install(qualifiedTypeofImportProducer, smuggled);
        inspect(consumer);
        inspect(unboundedShadow);
        inspect(shadowConsumer);
        inspect(namespaceTypeOnlyShadow);
        inspect(namespaceSafeAliasShadow);
        inspect(safeModuleQueryShadow);
        inspect(safeExportQueryShadow);
        inspect(mixedTypeOnlyExportShadow);
        inspect(typeOnlyClassExportShadow);`,
      "node_modules/vendor-registry/index.d.ts": `import * as externalNamespace from "external-registry";
      import * as localNamespace from "./sub.js";
      import * as safeNamespace from "safe-registry";
      export interface AgentTool {
        name: string; label: string; description: string; parameters: object; execute(): void;
      }
      export interface Registry { make(): AgentTool[] }
      export interface BaseRegistry { make(): AgentTool[] }
      export interface DerivedRegistry extends BaseRegistry {}
      export declare class BaseClass { make(): AgentTool[] }
      export declare class DerivedClass extends BaseClass {}
      export declare class WrappedDerivedClass extends (BaseClass) {}
      export declare class AssertedDerivedClass extends (BaseClass as typeof BaseClass) {}
      export declare class SatisfiesDerivedClass extends (BaseClass satisfies typeof BaseClass) {}
      export interface TypeQueryClassProducer { make(): typeof BaseClass }
      export declare const baseClassValue: typeof BaseClass;
      export declare class TypeQueryDerivedClass extends baseClassValue {}
      export declare const baseHolder: { BC: typeof BaseClass };
      export declare class PropertyDerivedClass extends baseHolder.BC {}
      export declare class ElementDerivedClass extends baseHolder["BC"] {}
      export declare const nestedBaseHolder: { x: { BC: typeof BaseClass } };
      export declare class ChainedElementDerivedClass extends nestedBaseHolder["x"]["BC"] {}
      export declare const deepBaseClasses: (typeof BaseClass)[][];
      export declare class DeepArrayDerivedClass extends deepBaseClasses[0]![0]! {}
      export declare namespace ClassNamespace {
        class NamespacedBaseClass { make(): AgentTool[] }
      }
      export interface NamespaceClassQueryProducer { make(): typeof ClassNamespace }
      export declare namespace FunctionNamespace { function build(): AgentTool[] }
      export interface NamespaceFunctionQueryProducer { make(): typeof FunctionNamespace }
      export declare namespace ImportSlotNamespace {
        const slot: import("./inner.js").AgentTool[];
      }
      export interface NamespaceImportSlotQueryProducer { make(): typeof ImportSlotNamespace }
      export declare namespace NestedNamespace {
        namespace child { class NamespacedBaseClass { make(): AgentTool[] } }
      }
      export interface NamespaceNestedQueryProducer { make(): typeof NestedNamespace }
      export declare namespace SlotNamespace { const slot: AgentTool[] }
      export interface NamespaceSlotQueryProducer { make(): typeof SlotNamespace }
      export declare namespace TypeOnlyNamespace {
        interface AgentTool {
          name: string; label: string; description: string; parameters: object; execute(): void;
        }
      }
      export interface NamespaceTypeOnlyShadow { make(): typeof TypeOnlyNamespace }
      export declare namespace AliasNamespace { export import Aliased = ClassNamespace }
      export interface NamespaceAliasQueryProducer { make(): typeof AliasNamespace }
      export declare namespace ClassAliasNamespace {
        export import AliasedClass = ClassNamespace.NamespacedBaseClass;
      }
      export interface NamespaceClassAliasQueryProducer { make(): typeof ClassAliasNamespace }
      export declare namespace ConstAliasNamespace { export import Aliased = SlotNamespace }
      export interface NamespaceConstAliasQueryProducer { make(): typeof ConstAliasNamespace }
      export declare namespace DeepAliasSource {
        export namespace child {
          export namespace deep { class NamespacedBaseClass { make(): AgentTool[] } }
        }
      }
      export declare namespace DeepClassAliasNamespace {
        export import AliasedClass = DeepAliasSource.child.deep.NamespacedBaseClass;
      }
      export interface NamespaceDeepClassAliasQueryProducer { make(): typeof DeepClassAliasNamespace }
      export declare namespace MixedAliasNamespace {
        const safe: string;
        export import Aliased = ClassNamespace;
      }
      export interface NamespaceMixedAliasQueryProducer { make(): typeof MixedAliasNamespace }
      export declare namespace NestedAliasNamespace {
        export namespace nested { export import Aliased = ClassNamespace }
      }
      export interface NamespaceNestedAliasQueryProducer { make(): typeof NestedAliasNamespace }
      export declare namespace SafeNamespace { const safe: string }
      export declare namespace SafeAliasNamespace {
        export import Aliased = SafeNamespace;
        enum SafeEnum { one }
      }
      export interface NamespaceSafeAliasShadow { make(): typeof SafeAliasNamespace }
      export interface ExternalImportModuleProducer { make(): typeof import("external-registry") }
      export interface ExternalNamespaceImportProducer { make(): typeof externalNamespace }
      export interface LocalImportModuleProducer { make(): typeof import("./sub.js") }
      export interface LocalNamespaceImportProducer { make(): typeof localNamespace }
      export declare namespace ModuleAliasNamespace { export import Aliased = localNamespace }
      export interface ModuleAliasProducer { make(): typeof ModuleAliasNamespace }
      export declare namespace ExportLocalNamespace { export { BaseClass } }
      export interface ExportLocalProducer { make(): typeof ExportLocalNamespace }
      export declare namespace ExportRenamedNamespace { export { BaseClass as AliasedBaseClass } }
      export interface ExportRenamedProducer { make(): typeof ExportRenamedNamespace }
      export declare namespace ExportFromNamespace { export { SubClass } from "./sub.js" }
      export interface ExportFromProducer { make(): typeof ExportFromNamespace }
      export declare namespace ExportStarNamespace { export * from "./sub.js" }
      export interface ExportStarProducer { make(): typeof ExportStarNamespace }
      export declare namespace ExportNamespaceNamespace { export * as nested from "./sub.js" }
      export interface ExportNamespaceProducer { make(): typeof ExportNamespaceNamespace }
      export declare namespace NestedExportNamespace {
        export namespace nested { export { BaseClass } }
      }
      export interface NestedExportProducer { make(): typeof NestedExportNamespace }
      export declare namespace SafeExportNamespace {
        export type { AgentTool };
        export { safeNamespace };
      }
      export interface SafeModuleQueryShadow { make(): typeof safeNamespace }
      export interface SafeExportQueryShadow { make(): typeof SafeExportNamespace }
      export declare namespace SccAuthNamespace { const slot: AgentTool[] }
      export declare namespace SccA {
        export import toX = SccX;
        export import toAuth = SccAuthNamespace;
      }
      export declare namespace SccX { export import toA = SccA }
      export interface SccAProducer { make(): typeof SccA }
      export interface SccXProducer { make(): typeof SccX }
      export interface QualifiedTypeofImportProducer {
        make(): typeof import("reexport-registry").pkgNs;
      }
      export declare namespace TypeOnlyClassExportNamespace {
        export type { BaseClass };
        const marker: string;
      }
      export interface TypeOnlyClassExportShadow { make(): typeof TypeOnlyClassExportNamespace }
      export declare namespace MixedTypeOnlyExportNamespace {
        export { type BaseClass, safeNamespace };
      }
      export interface MixedTypeOnlyExportShadow { make(): typeof MixedTypeOnlyExportNamespace }
      export interface ImportProducer { make(): import("./inner.js").AgentTool[] }
      export declare const toolsArr: AgentTool[];
      export interface QueryProducer { make(): typeof toolsArr }
      export interface DefaultProducer<T = AgentTool[]> { make(): T }
      export type GenericProducer<T> = { make(): T };
      export interface Consumer<T = AgentTool[]> { take(value: T): void }
      export interface RealProducer { make(): AgentTool[] }
      export interface ShadowHolder<AgentTool> { inner: RealProducer; slot: AgentTool }
      export interface ShadowMethod<T> { make<T extends AgentTool[]>(): T }
      export interface ShadowCall<T> { <T extends AgentTool[]>(): T }
      export interface ShadowConstructor<T> { new <T extends AgentTool[]>(): T }
      export interface ShadowDefault<T> { make<T = AgentTool[]>(): T }
      export interface ShadowFunctionGetter<T> { get f(): <T extends AgentTool[]>() => T }
      export interface ShadowFunctionProperty<T> { f: <T extends AgentTool[]>() => T }
      export interface ShadowFunctionMethod<T> { make(): <T extends AgentTool[]>() => T }
      export interface ShadowFunctionConstructor<T> { f: new <T extends AgentTool[]>() => T }
      export declare namespace toolNs {
        interface AgentTool {
          name: string; label: string; description: string; parameters: object; execute(): void;
        }
      }
      export interface QualifiedShadow<T> { make<AgentTool extends string>(): toolNs.AgentTool[] }
      export interface ImportQualifiedShadow<T> {
        make<AgentTool extends string>(): import("./inner.js").AgentTool[];
      }
      export interface SpacedQualifiedTool { make(): toolNs . AgentTool[] }
      export interface UnicodeQualifiedTool { make(): toolNs.\\u0041gentTool[] }
      export interface UnboundedShadow<T> { make<AgentTool>(): AgentTool[] }
      export interface ShadowConsumer<AgentTool> { slot: AgentTool }`,
      "node_modules/vendor-registry/inner.d.ts": `export interface AgentTool {
        name: string; label: string; description: string; parameters: object; execute(): void;
      }`,
      "node_modules/vendor-registry/sub.d.ts": `import type { AgentTool } from "./index.js";
      export declare class SubClass { make(): AgentTool[] }
      export declare const tools: AgentTool[];
      export declare const safe: string;`,
      "node_modules/external-registry/index.d.ts": `export interface AgentTool {
        name: string; label: string; description: string; parameters: object; execute(): void;
      }
      export declare class ExternalClass { make(): AgentTool[] }`,
      "node_modules/safe-registry/index.d.ts": `export declare const safe: string;
      export declare class Harmless { read(): string }`,
      "node_modules/reexport-registry/index.d.ts": `export * as pkgNs from "external-registry";`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "dependency-producer.ts", checker),
  );
  assert.equal(
    dependencyProducerControl.violations.filter((violation) =>
      violation.includes("Tool container crosses an erased call boundary")).length,
    54,
    "dependency producers cannot hide Tool authority behind inheritance, import/typeof, or generic substitution: " +
      JSON.stringify(dependencyProducerControl.violations),
  );

  const sccDeclarations = `interface AgentTool {
      name: string; label: string; description: string; parameters: object; execute(): void;
    }
    declare namespace AuthNamespace { const slot: AgentTool[] }
    declare namespace A { export import toX = X; export import toAuth = AuthNamespace }
    declare namespace X { export import toA = A }
    interface AProducer { make(): typeof A }
    interface XProducer { make(): typeof X }`;
  for (const [orderName, calls] of [
    ["a-then-x", "install(a, smuggled); install(x, smuggled);"],
    ["x-then-a", "install(x, smuggled); install(a, smuggled);"],
  ] as const) {
    const dependencySccOrderControl = withSyntheticProject(
      {
        "caller.ts": `import type { AProducer, XProducer } from "vendor-scc";
          declare function install(target: object, value: unknown): void;
          declare const a: AProducer;
          declare const x: XProducer;
          declare const smuggled: unknown;
          ${calls}`,
        "node_modules/vendor-scc/index.d.ts": `export interface AgentTool {
          name: string; label: string; description: string; parameters: object; execute(): void;
        }
        export declare namespace AuthNamespace { const slot: AgentTool[] }
        export declare namespace A {
          export import toX = X;
          export import toAuth = AuthNamespace;
        }
        export declare namespace X { export import toA = A }
        export interface AProducer { make(): typeof A }
        export interface XProducer { make(): typeof X }`,
      },
      "caller.ts",
      (sourceFile, _filePath, checker) =>
        analyzeToolSource(sourceFile, `dependency-scc-${orderName}.ts`, checker),
    );
    assert.equal(
      dependencySccOrderControl.violations.filter((violation) =>
        violation.includes("Tool container crosses an erased call boundary")).length,
      2,
      `dependency SCC authority must not depend on ${orderName} consumption order`,
    );
    const semanticSccOrderControl = withSyntheticSource(
      `${sccDeclarations}
      declare function install(target: object, value: unknown): void;
      declare const a: AProducer;
      declare const x: XProducer;
      declare const smuggled: unknown;
      ${calls}`,
      (sourceFile, _filePath, checker) =>
        analyzeToolSource(sourceFile, `semantic-scc-${orderName}.ts`, checker),
    );
    assert.equal(
      semanticSccOrderControl.violations.filter((violation) =>
        violation.includes("Tool container crosses an erased call boundary")).length,
      2,
      `semantic SCC authority must not depend on ${orderName} consumption order`,
    );
  }

  const syntaxSccPairs = [
    ["ra", "rx"],
    ["ta", "tx"],
    ["fa", "fx"],
    ["ca", "cx"],
  ] as const;
  for (const [orderName, reverse] of [["authority-first", false], ["cycle-first", true]] as const) {
    const calls = syntaxSccPairs.map(([authority, cycle]) => reverse
      ? `install(${cycle}, smuggled); install(${authority}, smuggled);`
      : `install(${authority}, smuggled); install(${cycle}, smuggled);`).join("\n");
    const dependencySyntaxSccOrderControl = withSyntheticProject(
      {
        "caller.ts": `import type { CA, CX, FA, FX, RA, RX, TA, TX } from "vendor-syntax-scc";
          declare function install(target: object, value: unknown): void;
          declare const ra: RA; declare const rx: RX;
          declare const ta: TA; declare const tx: TX;
          declare const fa: FA; declare const fx: FX;
          declare const ca: CA; declare const cx: CX;
          declare const smuggled: unknown;
          ${calls}`,
        "node_modules/vendor-syntax-scc/index.d.ts": `export interface AgentTool {
          name: string; label: string; description: string; parameters: object; execute(): void;
        }
        export interface RA { cycle: RX; auth: AgentTool[] }
        export interface RX { parent: RA }
        export type TA = { cycle: TX; auth: AgentTool[] };
        export type TX = { parent: TA };
        export interface FA { cycle: FX; produce(): AgentTool[] }
        export interface FX { parent: FA }
        export declare class CA { cycle: CX; auth: AgentTool[] }
        export declare class CX { parent: CA }`,
      },
      "caller.ts",
      (sourceFile, _filePath, checker) =>
        analyzeToolSource(sourceFile, `dependency-syntax-scc-${orderName}.ts`, checker),
    );
    assert.equal(
      dependencySyntaxSccOrderControl.violations.filter((violation) =>
        violation.includes("Tool container crosses an erased call boundary")).length,
      8,
      `dependency syntax SCC authority must not depend on ${orderName} consumption order`,
    );
  }

  for (const [orderName, calls] of [
    ["safe-then-default", `install(safeDefault, smuggled); install(authorityDefault, smuggled);
      install(safePartial, smuggled); install(authorityPartial, smuggled);`],
    ["default-then-safe", `install(authorityDefault, smuggled); install(safeDefault, smuggled);
      install(authorityPartial, smuggled); install(safePartial, smuggled);`],
  ] as const) {
    const dependencyGenericArityOrderControl = withSyntheticProject(
      {
        "caller.ts": `import type {
            AuthorityDefault, AuthorityPartial, SafeDefault, SafePartial,
          } from "vendor-generic-arity";
          declare function install(target: object, value: unknown): void;
          declare const authorityDefault: AuthorityDefault;
          declare const authorityPartial: AuthorityPartial;
          declare const safeDefault: SafeDefault;
          declare const safePartial: SafePartial;
          declare const smuggled: unknown;
          ${calls}`,
        "node_modules/vendor-generic-arity/index.d.ts": `export interface AgentTool {
          name: string; label: string; description: string; parameters: object; execute(): void;
        }
        export interface DefaultProducer<T = AgentTool[]> { slot: T }
        export type AuthorityDefault = DefaultProducer;
        export type SafeDefault = DefaultProducer<string>;
        export interface PartialProducer<T = string, U = AgentTool[]> { slot: U }
        export type AuthorityPartial = PartialProducer<string>;
        export type SafePartial = PartialProducer<string, string>;`,
      },
      "caller.ts",
      (sourceFile, _filePath, checker) =>
        analyzeToolSource(sourceFile, `dependency-generic-arity-${orderName}.ts`, checker),
    );
    assert.equal(
      dependencyGenericArityOrderControl.violations.filter((violation) =>
        violation.includes("Tool container crosses an erased call boundary")).length,
      2,
      `dependency generic defaults must not depend on ${orderName} consumption order`,
    );
  }

  const sourceGenericReturnControl = withSyntheticSource(
    `interface AgentTool {
      name: string; label: string; description: string; parameters: object; execute(): void;
    }
    interface Leaf { tools: AgentTool[] }
    interface Base<T> { make(): T }
    interface A1 extends Base<Leaf> {} interface A2 extends Base<A1> {}
    interface ArrayBase<T> { make(): T[] }
    interface Array1 extends ArrayBase<Leaf> {} interface Array2 extends ArrayBase<Array1> {}
    interface PromiseBase<T> { make(): Promise<T> }
    interface Promise1 extends PromiseBase<Leaf> {} interface Promise2 extends PromiseBase<Promise1> {}
    interface MapBase<T> { make(): Map<string, T> }
    interface Map1 extends MapBase<Leaf> {} interface Map2 extends MapBase<Map1> {}
    interface UnionBase<T> { make(): T | null }
    interface Union1 extends UnionBase<Leaf> {} interface Union2 extends UnionBase<Union1> {}
    type Wrapped<T> = { value: T };
    interface AliasBase<T> { make(): Wrapped<T> }
    interface Alias1 extends AliasBase<Leaf> {} interface Alias2 extends AliasBase<Alias1> {}
    interface W<T> { value: T }
    interface Nested1 extends Base<W<W<Leaf>>> {}
    interface Nested2 extends Base<W<W<Nested1>>> {}
    declare class Class1 implements Base<Leaf> { make(): Leaf }
    declare class Class2 implements Base<Class1> { make(): Class1 }
    interface SafeBase extends Base<string> {}
    interface Gen<T> { make(): Gen<T[]> }
    interface Harness { tools: AgentTool[] }
    interface Slot { harness: Harness }
    declare function install(target: object, value: unknown): void;
    declare const a2: A2; declare const array2: Array2; declare const promise2: Promise2;
    declare const map2: Map2; declare const union2: Union2; declare const alias2: Alias2;
    declare const nested2: Nested2; declare const class2: Class2;
    declare const safe: SafeBase; declare const gen: Gen<string>;
    declare const slot: Slot; declare const smuggled: unknown;
    const slots: Slot[] = [];
    slots.push(slot);
    install(a2, smuggled); install(array2, smuggled); install(promise2, smuggled);
    install(map2, smuggled); install(union2, smuggled); install(alias2, smuggled);
    install(nested2, smuggled); install(class2, smuggled);
    install(safe, smuggled); install(gen, smuggled);`,
    (sourceFile, _filePath, checker) =>
      analyzeToolSource(sourceFile, "source-generic-return.ts", checker),
  );
  assert.equal(
    sourceGenericReturnControl.violations.filter((violation) =>
      violation.includes("Tool container crosses an erased call boundary")).length,
    8,
    "source generic return chains must retain transitive Tool authority without widening direct mutation",
  );
  assert.equal(
    sourceGenericReturnControl.violations.some((violation) =>
      violation.includes("mutable Tool container push")),
    false,
    "source transitive declaration scanning must not widen direct Slot-array mutation",
  );

  const sourceGenericDepth = 700;
  const sourceGenericDepthDeclarations = Array.from({ length: sourceGenericDepth }, (_, index) =>
    `interface Deep${index + 1} extends Base<${index === 0 ? "Leaf" : `Deep${index}`}> {}`).join("\n");
  const sourceGenericDepthStartedAt = Date.now();
  const sourceGenericDepthControl = withSyntheticSource(
    `interface AgentTool {
      name: string; label: string; description: string; parameters: object; execute(): void;
    }
    interface Leaf { tools: AgentTool[] }
    interface Base<T> { make(): T }
    ${sourceGenericDepthDeclarations}
    declare function install(target: object, value: unknown): void;
    declare const deep: Deep${sourceGenericDepth};
    declare const smuggled: unknown;
    install(deep, smuggled);`,
    (sourceFile, _filePath, checker) =>
      analyzeToolSource(sourceFile, "source-generic-depth.ts", checker),
  );
  const sourceGenericDepthDurationMs = Date.now() - sourceGenericDepthStartedAt;
  assert.equal(
    sourceGenericDepthControl.violations.filter((violation) =>
      violation.includes("Tool container crosses an erased call boundary")).length,
    1,
    "source generic return chains must not have a fixed depth cutoff",
  );
  assert.equal(
    sourceGenericDepthDurationMs < 5_000,
    true,
    `source generic return depth must stay bounded, observed ${sourceGenericDepthDurationMs}ms`,
  );

  const aliasGraphDepth = 28;
  const aliasGraphDeclarations = Array.from({ length: aliasGraphDepth }, (_, index) =>
    `export declare namespace L${index} {
      export import left = L${index + 1};
      export import right = L${index + 1};
    }`).join("\n");
  const aliasGraphStartedAt = Date.now();
  const dependencyAliasGraphControl = withSyntheticProject(
    {
      "caller.ts": `import type { DiamondShadow } from "vendor-diamond";
        declare function inspect(target: object): void;
        declare const diamond: DiamondShadow;
        inspect(diamond);`,
      "node_modules/vendor-diamond/index.d.ts": `${aliasGraphDeclarations}
        export declare namespace L${aliasGraphDepth} { const safe: string }
        export interface DiamondShadow { make(): typeof L0 }`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "dependency-diamond.ts", checker),
  );
  const aliasGraphDurationMs = Date.now() - aliasGraphStartedAt;
  assert.equal(
    dependencyAliasGraphControl.violations.some((violation) =>
      violation.includes("Tool container crosses an erased call boundary")),
    false,
    "a safe dependency alias diamond must remain clean",
  );
  assert.equal(
    aliasGraphDurationMs < 5_000,
    true,
    `a dependency alias diamond must remain linear-time, observed ${aliasGraphDurationMs}ms`,
  );

  const aliasCliqueDepth = 64;
  const aliasCliqueDeclarations = Array.from({ length: aliasCliqueDepth }, (_, index) =>
    `export declare namespace C${index} {
      export import north = C${index + 1};
      export import east = C${index + 1};
      export import south = C${index + 1};
      export import west = C${index + 1};
    }`).join("\n");
  const aliasCliqueStartedAt = Date.now();
  const dependencyAliasCliqueControl = withSyntheticProject(
    {
      "caller.ts": `import type { CliqueShadow } from "vendor-clique";
        declare function inspect(target: object): void;
        declare const clique: CliqueShadow;
        inspect(clique);`,
      "node_modules/vendor-clique/index.d.ts": `${aliasCliqueDeclarations}
        export declare namespace C${aliasCliqueDepth} { const safe: string }
        export interface CliqueShadow { make(): typeof C0 }`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "dependency-clique.ts", checker),
  );
  const aliasCliqueDurationMs = Date.now() - aliasCliqueStartedAt;
  assert.equal(
    dependencyAliasCliqueControl.violations.some((violation) =>
      violation.includes("Tool container crosses an erased call boundary")),
    false,
    "a safe dependency alias clique must remain clean",
  );
  assert.equal(
    aliasCliqueDurationMs < 5_000,
    true,
    `a dependency alias clique must remain linear-time, observed ${aliasCliqueDurationMs}ms`,
  );

  const syntaxCliqueDepth = 64;
  const syntaxCliqueDeclarations = Array.from({ length: syntaxCliqueDepth }, (_, index) =>
    `export interface R${index} {
      north: R${index + 1}; east: R${index + 1}; south: R${index + 1}; west: R${index + 1};
    }`).join("\n");
  const syntaxCliqueStartedAt = Date.now();
  const dependencySyntaxCliqueControl = withSyntheticProject(
    {
      "caller.ts": `import type { R0 } from "vendor-syntax-clique";
        declare function inspect(target: object): void;
        declare const root: R0;
        inspect(root);`,
      "node_modules/vendor-syntax-clique/index.d.ts": `${syntaxCliqueDeclarations}
        export interface R${syntaxCliqueDepth} { safe: string }`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) =>
      analyzeToolSource(sourceFile, "dependency-syntax-clique.ts", checker),
  );
  const syntaxCliqueDurationMs = Date.now() - syntaxCliqueStartedAt;
  assert.equal(
    dependencySyntaxCliqueControl.violations.some((violation) =>
      violation.includes("Tool container crosses an erased call boundary")),
    false,
    "a safe dependency syntax clique must remain clean",
  );
  assert.equal(
    syntaxCliqueDurationMs < 5_000,
    true,
    `a dependency syntax clique must remain linear-time, observed ${syntaxCliqueDurationMs}ms`,
  );

  const pathPolicyNameSpoofControl = withSyntheticProject(
    {
      "caller.ts": `import { mutateEverything as installPathPolicy } from "./src/path-policy.ts";
        interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
        declare function approvedTools(): AgentTool[];
        declare const smuggled: unknown;
        const tools: AgentTool[] = approvedTools();
        installPathPolicy(tools, smuggled);`,
      "src/path-policy.ts": `export function mutateEverything<T>(target: T, value: unknown): void {
        (target as unknown[]).push(value);
      }`,
    },
    "caller.ts",
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "path-policy-name-spoof.ts", checker),
  );
  assert.equal(
    pathPolicyNameSpoofControl.violations.some((violation) =>
      violation.includes("Tool container crosses an erased call boundary")),
    true,
    "a local name and path suffix cannot spoof the exact installPathPolicy read-only consumer",
  );

  const toolContainerReadControl = withSyntheticSource(
    `import assert from "node:assert/strict";
    interface AgentTool { name: string; label: string; description: string; parameters: object; execute(): void }
    declare function approvedTools(): AgentTool[];
    function names(tools: ReadonlyMap<string, AgentTool>): string[] { return [...tools.keys()]; }
    interface ToolCarrier { readonly available: ReadonlyMap<string, AgentTool> }
    function carrierSize(carrier: ToolCarrier): number { return carrier.available.size; }
    const available = new Map(approvedTools().map((tool) => [tool.name, tool]));
    const current = names(available);
    const spreadCurrent = names(...[available]);
    const wrapped: ToolCarrier = { available };
    const wrappedSize = carrierSize(wrapped);
    const retainedLogical = available || available;
    async function retainedAwait(tools: AgentTool[]): Promise<AgentTool[]> {
      return await Promise.resolve(tools);
    }
    function* retainedYield(): Generator<AgentTool[]> { yield approvedTools(); }
    function retainTag(_strings: TemplateStringsArray, tools: ReadonlyMap<string, AgentTool>): number {
      return tools.size;
    }
    const retainedTagSize = retainTag\`\${available}\`;
    function readWrapped<T extends ReadonlyMap<string, AgentTool>>(carrier: { inner: T }): number {
      return carrier.inner.size;
    }
    const retainedWrappedSize = readWrapped({ inner: available });
    let retainedAssignment: AgentTool[] | undefined;
    retainedAssignment ??= approvedTools();
    for (const tool of approvedTools()) { void tool.name; }
    for (const group of [approvedTools()]) { void group.length; }
    for (const [name, tool] of available) { void name; void tool.name; }
    for (const { name } of approvedTools()) { void name; }
    async function retainedForAwait(): Promise<void> {
      for await (const group of [approvedTools()]) { void group.length; }
      for await (const [name, tool] of available) { void name; void tool.name; }
    }
    const ordinaryTuple: [string, number] = ["ordinary", 1];
    function inspectObject(value: object): number { return Object.keys(value).length; }
    const ordinaryTupleSize = inspectObject(ordinaryTuple);
    const consumerCarrier: { readonly consume: (tool: AgentTool) => void } = {
      consume: (_tool): void => {},
    };
    const consumerCarrierSize = inspectObject(consumerCarrier);
    declare const shadowedToolParameterProducer: {
      make<AgentTool extends string>(): AgentTool[];
    };
    const shadowedToolParameterProducerSize = inspectObject(shadowedToolParameterProducer);
    const approvedCarrier: { readonly tools: AgentTool[] } = { tools: approvedTools() };
    const { ...readOnlyCarrier } = approvedCarrier;
    console.log("carrier", readOnlyCarrier);
    console.log("tools", available);
    const log = console.log;
    log("aliased tools", available);
    const boundLog = console.log.bind(console);
    boundLog("bound tools", available);
    const { info } = console;
    info("destructured tools", available);
    JSON.stringify(available);
    assert.deepEqual(available, available);
    void current;`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "tool-container-read-control.ts", checker),
  );
  assert.deepEqual(
    toolContainerReadControl.violations,
    [],
    "a Tool container remains readable through an explicitly Tool-typed read-only boundary",
  );

  const ordinaryExecuteCompositionControl = withSyntheticSource(
    `interface SqlFacade { execute(sql: string): void }
    declare const facade: SqlFacade;
    const inherited = Object.create(facade);
    const copied = Object.assign({}, facade);
    void inherited;
    void copied;`,
    (sourceFile, _filePath, checker) => analyzeToolSource(sourceFile, "ordinary-execute-composition.ts", checker),
  );
  assert.deepEqual(
    ordinaryExecuteCompositionControl.violations,
    [],
    "ordinary execute facades remain outside Tool composition without Tool metadata or context",
  );

  withSyntheticSource(
    `import type { HiddenType } from "./types.test.ts";
    import { hidden } from "./hidden.test.ts";
    export { hidden as reexported } from "./fixtures.test.js";
    void import("./dynamic.test.mts");
    void require("./required.test.cjs");`,
    (sourceFile, filePath, checker) => {
      const runtimeModules = runtimeValueModuleSpecifiers(sourceFile, checker);
      assert.deepEqual(runtimeModules.specifiers, [
        "./dynamic.test.mts",
        "./fixtures.test.js",
        "./hidden.test.ts",
        "./required.test.cjs",
      ]);
      assert.deepEqual(runtimeModules.unresolved, []);
      assert.equal(moduleSpecifierNamesTestSource("./hidden.test"), true);
      assert.equal(moduleSpecifierNamesTestSource("./hidden.test.ts?raw"), true);
      assert.equal(moduleSpecifierNamesTestSource("./ordinary-test-support.ts"), false);
      assert.equal(
        moduleSpecifierTargetsTestSource(
          filePath,
          "./hidden.%74est.ts",
          new Set([path.join(path.dirname(filePath), "hidden.test.ts")]),
        ),
        true,
      );
    },
  );

  const unresolvedRuntimeModuleControl = withSyntheticSource(
    `import { createRequire } from "node:module";
    const hiddenModule = "./hidden." + "test.ts";
    const load = createRequire(import.meta.url);
    void import(hiddenModule);
    void load(hiddenModule);`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    unresolvedRuntimeModuleControl.specifiers,
    ["node:module"],
  );
  assert.deepEqual(
    unresolvedRuntimeModuleControl.unresolved.map((entry) => entry.kind),
    ["dynamic-import", "require"],
    "a nonliteral runtime module edge must fail closed instead of disappearing from the graph",
  );

  const namespaceRequireControl = withSyntheticSource(
    `import * as nodeModule from "node:module";
    const factory = nodeModule["createRequire"];
    const load = factory(import.meta.url);
    const loadAlias = load;
    declare const hiddenModule: string;
    void loadAlias(hiddenModule);`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.equal(namespaceRequireControl.unresolved.some((entry) => entry.kind === "require"), true);

  const indirectRequireControls = [
    ["call", `void load.call(null, hiddenModule);`, "require"],
    ["apply", `void load.apply(null, [hiddenModule]);`, "require"],
    ["Reflect.apply", `void Reflect.apply(load, null, [hiddenModule]);`, "require"],
    ["array escape", `const loaders = [load]; void loaders[0]!(hiddenModule);`, "require-escape"],
    ["shorthand escape", `const loaders = { load }; void loaders.load(hiddenModule);`, "require-escape"],
  ] as const;
  for (const [name, invocation, expectedKind] of indirectRequireControls) {
    const analysis = withSyntheticSource(
      `import { createRequire } from "node:module";
      const load = createRequire(import.meta.url);
      declare const hiddenModule: string;
      ${invocation}`,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.some((entry) => entry.kind === expectedKind),
      true,
      `${name} must preserve the createRequire loader taint`,
    );
  }

  const literalIndirectRequireControl = withSyntheticSource(
    `import { createRequire } from "node:module";
    const load = createRequire(import.meta.url);
    void load.call(null, "first-package");
    void load.apply(null, ["second-package"]);
    void Reflect.apply(load, null, ["third-package"]);`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(literalIndirectRequireControl.unresolved, []);
  assert.deepEqual(literalIndirectRequireControl.specifiers, [
    "first-package",
    "node:module",
    "second-package",
    "third-package",
  ]);

  const internalModuleLoaderControl = withSyntheticSource(
    `import { Module } from "node:module";
    declare const hiddenModule: string;
    void (Module as unknown as { _load(request: string): unknown })._load(hiddenModule);`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.equal(
    internalModuleLoaderControl.unresolved.some((entry) => entry.kind === "require-escape"),
    true,
    "node:module internal loader capabilities must never enter production source",
  );

  const builtinModuleCapabilityControls = [
    ["direct", `const loader = process.getBuiltinModule("node:module");`, "require-escape"],
    ["property alias", `const processAlias = process; const loader = processAlias["getBuiltinModule"]("module");`, "require-escape"],
    ["destructured alias", `const { getBuiltinModule: getModule } = process; const loader = getModule("node:module");`, "require-escape"],
    ["bound alias", `const getModule = process.getBuiltinModule.bind(process); const loader = getModule("node:module");`, "require-escape"],
    ["Reflect.get", `type BuiltinModuleLookup = (id: string) => typeof import("node:module");
      const getModule = Reflect.get(process, "getBuiltinModule") as BuiltinModuleLookup;
      const load = getModule("node:module").createRequire(import.meta.url);
      declare const hiddenModule: string;
      void load(hiddenModule);`, "require-escape"],
    ["property descriptor", `type BuiltinModuleLookup = (id: string) => typeof import("node:module");
      const descriptor = Object.getOwnPropertyDescriptor(process, "getBuiltinModule");
      const getModule = descriptor!.value as BuiltinModuleLookup;
      const load = getModule("node:module").createRequire(import.meta.url);
      declare const hiddenModule: string;
      void load(hiddenModule);`, "require-escape"],
    ["reflected Module._load", `type BuiltinModuleLookup = (id: string) => typeof import("node:module");
      interface InternalLoader { _load(request: string, parent: unknown, isMain: boolean): unknown; }
      const getModule = Reflect.get(process, "getBuiltinModule") as BuiltinModuleLookup;
      const internal = getModule("node:module").Module as unknown as InternalLoader;
      const fixture = "./hidden." + "test.ts";
      void internal._load(fixture, undefined, false);`, "require-escape"],
    ["enumerated Module._load", `type BuiltinModuleLookup = (id: string) => typeof import("node:module");
      interface InternalLoader { _load(request: string, parent: unknown, isMain: boolean): unknown; }
      const entry = Object.entries(process).find(([key]) => key === "getBuiltinModule");
      const getModule = entry![1] as BuiltinModuleLookup;
      const internal = getModule("node:module").Module as unknown as InternalLoader;
      void internal._load("./hidden.test.ts", undefined, false);`, "require-escape"],
  ] as const;
  for (const [name, source, expectedKind] of builtinModuleCapabilityControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.some((entry) => entry.kind === expectedKind),
      true,
      `${name} process.getBuiltinModule capability acquisition must fail closed as ${expectedKind}`,
    );
  }

  const ordinaryProcessReflectionControl = withSyntheticSource(
    `const pid = Reflect.get(process, "pid");
    const platform = Object.getOwnPropertyDescriptor(process, "platform")?.value;
    const processAlias = process;
    const version = processAlias["version"];
    void pid;
    void platform;
    void version;`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    ordinaryProcessReflectionControl.unresolved.map((entry) => `${entry.kind}: ${entry.node.getText()}`),
    [],
    "ordinary process reflection must not be mistaken for a module-loader capability",
  );

  const dynamicProcessCapabilityControls = [
    `const parts = ["getBuiltin", "Module"];
    const key = parts.join("");
    void Reflect.get(process, key);`,
    `const processAlias = process;
    declare const key: string;
    void processAlias[key];`,
    `declare const key: string;
    const { [key]: value } = process;
    void value;`,
    `void Object.entries(process);`,
    `const copied = { ...process }; void copied;`,
  ] as const;
  for (const source of dynamicProcessCapabilityControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.some((entry) => entry.kind === "require-escape"),
      true,
      "unknown or enumerating process access must fail closed before it can conceal getBuiltinModule",
    );
  }

  const widenedLoaderControls = [
    `import { createRequire } from "node:module";
    const load = createRequire(import.meta.url);
    const widened = load as unknown as (specifier: string) => unknown;
    declare const hiddenModule: string;
    void widened(hiddenModule);`,
    `import { createRequire } from "node:module";
    const load = createRequire(import.meta.url);
    declare const chooseLoader: boolean;
    const maybeLoad = chooseLoader ? load : undefined;
    declare const hiddenModule: string;
    void maybeLoad?.(hiddenModule);`,
  ] as const;
  for (const source of widenedLoaderControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.length > 0,
      true,
      "widening a createRequire loader must not erase its capability origin",
    );
  }

  const ordinaryCallableControl = withSyntheticSource(
    `interface AssetResolver {
      (name: string): string;
      cache: Map<string, string>;
      extensions: readonly string[];
      main: string;
      resolve(name: string): string;
    }
    declare const resolver: AssetResolver;
    void resolver("logo.svg");`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    ordinaryCallableControl,
    { specifiers: [], unresolved: [] },
    "a callable value is not a module loader merely because four property names match NodeJS.Require",
  );

  const alternateNodeModuleExportControl = withSyntheticSource(
    `import { isBuiltin } from "node:module"; void isBuiltin("node:path");`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.equal(
    alternateNodeModuleExportControl.unresolved.some((entry) => entry.kind === "require-escape"),
    true,
    "createRequire is the sole node:module value import admitted by this production-source gate",
  );

  const fullProcessModuleControls = [
    `import proc from "node:process"; void proc;`,
    `import * as proc from "node:process"; void proc;`,
    `import proc from "process"; void proc;`,
    `import { default as proc } from "node:process"; void proc;`,
    `void import("node:process");`,
    `void require("node:process");`,
    `import proc = require("node:process"); void proc;`,
  ] as const;
  for (const source of fullProcessModuleControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.some((entry) => entry.kind === "require-escape"),
      true,
      "full node:process object acquisition must fail closed",
    );
  }

  const namedProcessImportControl = withSyntheticSource(
    `import { stdin, stdout } from "node:process"; void stdin; void stdout;`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    namedProcessImportControl,
    { specifiers: ["node:process"], unresolved: [] },
    "specific non-loader node:process values remain ordinary named imports",
  );

  const globalCapabilityControls = [
    ["globalThis reflection", `const key = ["pro", "cess"].join(""); void Reflect.get(globalThis, key);`],
    ["globalThis enumeration", `void Object.values(globalThis);`],
    ["globalThis alias", `const root = globalThis; declare const key: string; void root[key];`],
    ["globalThis spread", `const copied = { ...globalThis }; void copied;`],
    ["global process", `declare var global: typeof globalThis;
      const key = ["getBuiltin", "Module"].join(""); void Reflect.get(global.process, key);`],
    ["global alias", `declare var global: typeof globalThis;
      const root = global; const key = ["pro", "cess"].join(""); void Reflect.get(root, key);`],
    ["global enumeration", `declare var global: typeof globalThis; void Object.values(global);`],
    ["global for-in", `declare var global: typeof globalThis; for (const key in global) void key;`],
    ["global spread", `declare var global: typeof globalThis; const copied = { ...global }; void copied;`],
    ["global ownKeys", `declare var global: typeof globalThis; void Reflect.ownKeys(global);`],
    ["globalThis process destructure", `const { process: runtime } = globalThis;
      const key = ["getBuiltin", "Module"].join(""); void Reflect.get(runtime, key);`],
    ["global process destructure", `declare var global: typeof globalThis;
      const { process: runtime } = global;
      const key = ["getBuiltin", "Module"].join(""); void Reflect.get(runtime, key);`],
    ["global parameter destructure", `function inspect({ process: runtime }: typeof globalThis): void {
        const key = ["getBuiltin", "Module"].join(""); void Reflect.get(runtime, key);
      }
      void inspect;`],
    ["proxied globalThis", `const root = new Proxy(globalThis, {});
      const key = ["getBuiltin", "Module"].join(""); void Reflect.get(root.process, key);`],
    ["Reflect-constructed globalThis proxy", `const root = Reflect.construct(Proxy, [globalThis, {}]);
      const key = ["pro", "cess"].join(""); void Reflect.get(root, key);`],
    ["Object-created globalThis", `const root = Object.create(globalThis);
      const key = ["pro", "cess"].join(""); void Reflect.get(root, key);`],
    ["prototype-derived globalThis", `const root = Object.getPrototypeOf({ __proto__: globalThis });
      const key = ["pro", "cess"].join(""); void Reflect.get(root, key);`],
    ["proxied globalThis destructure", `const root = new Proxy(globalThis, {});
      const { process: runtime } = root;
      const key = ["getBuiltin", "Module"].join(""); void Reflect.get(runtime, key);`],
  ] as const;
  for (const [name, source] of globalCapabilityControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    assert.equal(
      analysis.unresolved.some((entry) => entry.kind === "require-escape"),
      true,
      `${name} access must not conceal the process capability`,
    );
  }

  const safeNodeGlobalControl = withSyntheticSource(
    `declare var global: typeof globalThis;
    const pid = global.process.pid;
    const platform = global.process.platform;
    void pid;
    void platform;`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    safeNodeGlobalControl.unresolved.map((entry) => `${entry.kind}: ${entry.node.getText()}`),
    [],
    "known safe process properties remain ordinary through the Node global alias",
  );

  const localGlobalShadowControl = withSyntheticSource(
    `function inspect(global: { alpha: number; beta: number }): readonly string[] {
      return Object.values(global).map(String);
    }
    void inspect({ alpha: 1, beta: 2 });`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    localGlobalShadowControl.unresolved,
    [],
    "a local binding named global is not the Node global capability",
  );

  const capabilityContainerControls = [
    `const bag = { process }; void bag;`,
    `const bag = [process]; void bag;`,
    `const bag = new Map([["runtime", process]]); void bag;`,
    `function runtimeProcess(): NodeJS.Process { return process; } void runtimeProcess;`,
    `const holder = { runtime: globalThis }; void holder;`,
  ] as const;
  const missedCapabilityContainerControls: string[] = [];
  for (const source of capabilityContainerControls) {
    const analysis = withSyntheticSource(
      source,
      (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
    );
    if (!analysis.unresolved.some((entry) => entry.kind === "require-escape")) {
      missedCapabilityContainerControls.push(source);
    }
  }
  assert.deepEqual(
    missedCapabilityContainerControls,
    [],
    "process and global capabilities must not lose provenance through an ordinary container or return",
  );

  const requireDataControl = withSyntheticSource(
    `const exportsMap = { require: "./dist/index.cjs", import: "./dist/index.mjs" };
    const require = exportsMap.require;
    const process = "local-data";
    const bag = { process };
    const config = { getBuiltinModule: { enabled: false } };
    void require;
    void bag;
    void config;`,
    (sourceFile, _filePath, checker) => runtimeValueModuleSpecifiers(sourceFile, checker),
  );
  assert.deepEqual(
    {
      specifiers: requireDataControl.specifiers,
      unresolved: requireDataControl.unresolved.map((entry) => `${entry.kind}: ${entry.node.getText()}`),
    },
    { specifiers: [], unresolved: [] },
    "local data named require or getBuiltinModule is not a runtime module capability",
  );

  withSyntheticSource(
    GATE2_DYNAMIC_IMPORT_EXCEPTION_SOURCE,
    (sourceFile, _filePath, checker) => {
      const runtimeModules = runtimeValueModuleSpecifiers(sourceFile, checker);
      assert.equal(runtimeModules.unresolved.length, 1);
      assert.equal(
        approvedGate2DynamicImport(
          sourceFile,
          "gate-2-permission-grpc-tls.ts",
          runtimeModules.unresolved[0] as UnresolvedRuntimeModuleSpecifier,
        ),
        true,
      );
      assert.equal(
        approvedGate2DynamicImport(
          sourceFile,
          "ordinary-production.ts",
          runtimeModules.unresolved[0] as UnresolvedRuntimeModuleSpecifier,
        ),
        false,
      );
    },
  );
  withSyntheticSource(
    GATE2_DYNAMIC_IMPORT_EXCEPTION_SOURCE.replace(
      "const entry = requireFromPiAi.resolve(dependency);",
      "const entry = dependency;",
    ),
    (sourceFile, _filePath, checker) => {
      const runtimeModules = runtimeValueModuleSpecifiers(sourceFile, checker);
      assert.equal(runtimeModules.unresolved.length, 1);
      assert.equal(
        approvedGate2DynamicImport(
          sourceFile,
          "gate-2-permission-grpc-tls.ts",
          runtimeModules.unresolved[0] as UnresolvedRuntimeModuleSpecifier,
        ),
        false,
        "any change to the Gate-2 dependency derivation must revoke the unresolved-import exception",
      );
    },
  );

  withSyntheticSource(
    `type ToolBinding = { exec: {} } | { read: {} } | { write: {} } | { network: {} };`,
    (fourthBinding) => {
      assert.throws(() => assert.deepEqual(exactBindingKeys(fourthBinding), ["exec", "read", "write"]));
    },
  );

  withSyntheticSource(
    (filePath) => {
      const specifier = path.relative(path.dirname(filePath), TOOLS_FILE).split(path.sep).join("/");
      return `import { createBashTool } from ${JSON.stringify(specifier.startsWith(".") ? specifier : `./${specifier}`)};`;
    },
    (directImportAst, directImporter) => {
      assert.deepEqual(valueImports(directImportAst, directImporter, "synthetic-owner.ts")
        .map((entry) => `${entry.module}/${entry.imported}`), ["tools/createBashTool"]);
    },
  );

  withSyntheticSource(
    (filePath) => {
      const specifier = path.relative(path.dirname(filePath), TOOLS_FILE).split(path.sep).join("/");
      return `export { createSkeletonTools } from ${JSON.stringify(specifier.startsWith(".") ? specifier : `./${specifier}`)};`;
    },
    (barrelAst, barrelPath) => {
      assert.deepEqual(valueImports(barrelAst, barrelPath, "synthetic-barrel.ts")
        .map((entry) => `${entry.module}/${entry.imported}`), ["tools/<re-export:createSkeletonTools>"]);
    },
  );

  const alternateImportCases = [
    ["default", (specifier: string) => `import owner from ${JSON.stringify(specifier)};`],
    ["*", (specifier: string) => `import * as owner from ${JSON.stringify(specifier)};`],
    ["<dynamic-import>", (specifier: string) => `void import(${JSON.stringify(specifier)});`],
    ["<commonjs-require>", (specifier: string) => `void require(${JSON.stringify(specifier)});`],
  ] as const;
  for (const [expectedImport, makeSource] of alternateImportCases) {
    withSyntheticSource(
      (filePath) => {
        const relative = path.relative(path.dirname(filePath), TOOLS_FILE).split(path.sep).join("/");
        const specifier = relative.startsWith(".") ? relative : `./${relative}`;
        return makeSource(specifier);
      },
      (sourceFile, filePath) => {
        assert.deepEqual(valueImports(sourceFile, filePath, "synthetic-alternate.ts")
          .map((entry) => entry.imported), [expectedImport]);
      },
    );
  }

  withSyntheticSource(
    `function validateToolManifest(m: { run: unknown }): void {
      const record = (value: unknown, _path: string, _required: string[], _optional: string[]) => value as Record<string, unknown>;
      const bindingRecordAfterRename = record(m.run, "run", [], ["exec", "read", "write"]);
      const bindingKeysAfterRename = Object.keys(bindingRecordAfterRename);
      if (bindingKeysAfterRename.length !== 1) throw new Error("exactly one");
      if (bindingKeysAfterRename[0] === "exec") void bindingRecordAfterRename.exec;
      else if (bindingKeysAfterRename[0] === "read") void bindingRecordAfterRename.read;
      else void bindingRecordAfterRename.write;
    }
    function toolFrom(m: { run: { exec?: unknown; read?: unknown; write?: unknown } }): void {
      const dispatchBindingAfterRename = m.run;
      if ("read" in dispatchBindingAfterRename) void dispatchBindingAfterRename.read;
      else if ("write" in dispatchBindingAfterRename) void dispatchBindingAfterRename.write;
      else void dispatchBindingAfterRename.exec;
    }`,
    (renamedDispatchSource) => validateBindingDispatch(renamedDispatchSource),
  );
});

test("package wiring requires the dedicated script exactly once in platform-registry", () => {
  const packageJson = JSON.parse(fs.readFileSync(PACKAGE_JSON, "utf8")) as {
    readonly scripts?: Readonly<Record<string, string>>;
  };
  const scripts = packageJson.scripts ?? {};
  assert.equal(
    scripts["tool-execution-surface-owner"],
    "node --import tsx --test src/tool-execution-surface-owner.test.ts",
  );
  const aggregate = scripts["platform-registry"] ?? "";
  assert.equal(
    aggregate.split(/\s+/u).filter((token) => token === "src/tool-execution-surface-owner.test.ts").length,
    1,
  );
});
