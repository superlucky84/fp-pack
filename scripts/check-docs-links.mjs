import { readFileSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';
import ts from 'typescript';

const routes = new Set();
const links = [];
const indexes = new Map();
const errors = [];

function parse(file) {
  return ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
}

function collect(node, file) {
  const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
  const source = `${file.fileName}:${line}`;
  if (ts.isVariableDeclaration(node) && node.name.getText() === 'routes' && basename(file.fileName) === 'Layout.tsx') {
    for (const property of node.initializer.properties) routes.add(property.name.text);
  }
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isStringLiteralLike(node.initializer)) {
    indexes.set(node.name.text, node.initializer);
  }
  if (ts.isPropertyAssignment(node) && node.name.getText() === 'path') check(node.initializer, source);
  if (ts.isCallExpression(node) && ['navigateTo', 'routeHref'].includes(node.expression.getText())) {
    check(node.arguments[0], source);
  }
  if (ts.isJsxAttribute(node) && node.name.getText() === 'href') {
    const value = node.initializer;
    check(ts.isJsxExpression(value) ? value.expression : value, source, true);
  }
  ts.forEachChild(node, child => collect(child, file));
}

function check(node, source, href = false) {
  if (ts.isConditionalExpression(node)) {
    check(node.whenTrue, source, href);
    check(node.whenFalse, source, href);
    return;
  }
  if (ts.isIdentifier(node) && indexes.has(node.text)) node = indexes.get(node.text);
  // The data backing sidebar and search items is checked at each path property.
  if (ts.isPropertyAccessExpression(node) && node.name.text === 'path') {
    if (href) errors.push(`${source} use routeHref for ${node.getText()}`);
    return;
  }
  if (ts.isCallExpression(node) && node.expression.getText() === 'routeHref') return;
  if (!ts.isStringLiteralLike(node)) {
    errors.push(`${source} cannot verify ${node.getText()}`);
    return;
  }
  const path = node.text;
  if (/^(https?:|mailto:)/.test(path) || (href && /^#[^/]/.test(path))) return;
  if (href && !path.startsWith('#/')) errors.push(`${source} use routeHref for ${path}`);
  links.push([path.replace(/^#/, ''), source]);
}

for (const entry of readdirSync('docs/src', { recursive: true })) {
  if (!/\.tsx?$/.test(entry)) continue;
  indexes.clear();
  const file = parse('docs/src/' + entry);
  collect(file, file);
}

// Public functions need a route even when no page links to them yet.
for (const group of [...readdirSync('src/implement'), 'stream']) {
  const file = group === 'stream' ? 'src/stream/index.ts' : `src/implement/${group}/index.ts`;
  for (const statement of parse(file).statements) {
    if (!ts.isExportDeclaration(statement) || statement.isTypeOnly) continue;
    for (const item of statement.exportClause.elements) {
      if (item.isTypeOnly || item.name.text === 'SideEffectClass') continue;
      const name = item.name.text === 'SideEffect' ? 'sideEffect' : item.name.text;
      links.push([`/${group}/${name}`, file]);
    }
  }
}

for (const [path, source] of links) {
  const base = path.replace(/^\/ko(?=\/|$)/, '').replace(/\/+$/, '');
  for (const route of [base || '/', '/ko' + base]) {
    if (!routes.has(route)) errors.push(`${source} missing route ${route}`);
  }
}
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${links.length} links and exports against ${routes.size} routes.`);
}
