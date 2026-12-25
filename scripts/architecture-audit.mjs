import { readFileSync, readdirSync, statSync } from "node:fs";
import { posix, resolve } from "node:path";
import ts from "typescript";

const featureOf = (path) => /^src\/features\/([^/]+)/.exec(path)?.[1];
const serverOf = (path) => /^src\/server\/modules\/([^/]+)/.exec(path)?.[1];
const stripExt = (path) => path.replace(/\.(?:mts|tsx|ts|jsx|js)$/, "");
const publicEntry = (path, base) => stripExt(path) === base || stripExt(path) === base + "/index";
const localImport = (path, spec) => spec.startsWith("@/") ? "src/" + spec.slice(2) :
  spec.startsWith(".") ? posix.normalize(posix.join(posix.dirname(path), spec)) : null;

export function auditSource(path, source) {
  const errors = [];
  const report = (message) => errors.push(path + ": " + message);
  const ownFeature = featureOf(path);
  const ownServer = serverOf(path);
  const shared = /^(src\/(?:components|lib|config|styles|types|hooks|stores)\/)/.test(path);
  const ast = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const directive = (name) => ast.statements.some((statement) =>
    ts.isExpressionStatement(statement) && ts.isStringLiteral(statement.expression) && statement.expression.text === name);
  const client = directive("use client");
  const serverAction = directive("use server");
  const file = posix.basename(path);

  if (!/^[a-z0-9]+(?:[-.][a-z0-9]+)*\.(?:mts|tsx|ts|jsx|js)$/.test(file)) report("file name must use kebab-case");
  function checkImport(spec) {
    const target = localImport(path, spec);
    const targetFeature = target && featureOf(target);
    const targetServer = target && serverOf(target);
    if (targetFeature && shared) report("shared layer cannot import feature " + spec);
    if (target && (shared || ownFeature || ownServer) && target.startsWith("src/app/")) report("lower layer cannot import app " + spec);
    if (targetFeature && targetFeature !== ownFeature && !publicEntry(target, "src/features/" + targetFeature)) report("feature internals must not be imported via " + spec);
    if (targetServer && targetServer !== ownServer && !publicEntry(target, "src/server/modules/" + targetServer)) report("server module internals must not be imported via " + spec);
    if (targetServer && ownFeature && !serverAction) report("feature UI cannot import server module " + spec);
    if (target && client && (target.startsWith("src/server/") ||
      /(?:^|\/)(?:env\.server|admin-auth|preview-auth|chat-auth|rate-limit|gemini-grounding)$/.test(stripExt(target)) ||
      stripExt(target) === "src/lib/supabase/server")) report("client cannot import server-only module " + spec);
    if (file.endsWith(".service.ts") && (spec === "next/server" || target?.endsWith(".controller"))) report("service cannot depend on HTTP controller " + spec);
    if (file.endsWith(".repository.ts") && (spec === "next/server" || target?.endsWith(".controller"))) report("repository cannot depend on HTTP controller " + spec);
  }
  function walk(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) checkImport(node.moduleSpecifier.text);
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) checkImport(node.arguments[0].text);
    if (ts.isPropertyAccessExpression(node) && node.expression.getText(ast) === "process.env" &&
      node.name.text !== "NODE_ENV" && !path.startsWith("src/config/")) report("application env access must be validated in config/env: " + node.name.text);
    if (file.endsWith(".controller.ts") && ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
      ["from", "rpc"].includes(node.expression.name.text) && /(?:supabase|\.db)(?:\b|\.)/.test(node.expression.expression.getText(ast))) report("controller cannot query DB directly");
    if ((file.endsWith(".service.ts") || file.endsWith(".repository.ts")) && ts.isTypeReferenceNode(node) &&
      /^(?:Request|Response|NextRequest|NextResponse)$/.test(node.typeName.getText(ast))) report("service/repository cannot use HTTP request/response types");
    ts.forEachChild(node, walk);
  }
  walk(ast);
  if (path.startsWith("src/app/api/") && file === "route.ts" && ast.statements.some(ts.isFunctionDeclaration)) report("API route must be a thin module export");
  return errors;
}

function walk(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = posix.join(directory, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
export function auditRepository() {
  const files = walk("src").filter((path) => /\.(?:ts|tsx|mts)$/.test(path) && !/\.test\./.test(path));
  return { files: files.length, errors: files.flatMap((path) => auditSource(path, readFileSync(path, "utf8"))) };
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const { files, errors } = auditRepository();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(`Architecture audit passed for ${files} source files.`);
  }
}
