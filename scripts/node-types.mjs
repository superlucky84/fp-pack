// Runs after the builds. Node's module rules, which TypeScript follows with `moduleResolution`
// Node16 or NodeNext, need a file extension in every relative import. The emitted declarations
// have none, so each one gets it here, plus a .d.cts copy for projects that use `require`.
// Running it again on the same dist changes nothing.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');

// The quoted paths, last one first: import/export ... from 'x' and import('x').Type.
function modulePaths(source) {
  const found = [];
  const visit = (node) => {
    const argument = ts.isImportTypeNode(node) ? node.argument : undefined;
    const path = argument && ts.isLiteralTypeNode(argument) ? argument.literal : node.moduleSpecifier;
    if (path && ts.isStringLiteral(path)) found.push(path);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found.sort((a, b) => b.getStart(source) - a.getStart(source));
}

function withExtensions(file, content, extension) {
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest);
  return modulePaths(source).reduce((result, path) => {
    if (!path.text.startsWith('.')) return result;
    const base = path.text.replace(/\/$/, '').replace(/\.[cm]?[jt]s$/, '');
    const target = [base, `${base}/index`].find((name) => existsSync(join(dirname(file), `${name}.d.ts`)));
    if (!target) throw new Error(`${relative(dist, file)} imports '${path.text}', which has no declaration file`);
    return `${result.slice(0, path.getStart(source))}'${target}${extension}'${result.slice(path.end)}`;
  }, content);
}

const files = readdirSync(dist, { recursive: true }).filter((name) => name.endsWith('.d.ts'));
for (const name of files) {
  const file = join(dist, name);
  const content = readFileSync(file, 'utf8');
  const map = JSON.parse(readFileSync(`${file}.map`, 'utf8'));
  const commonjs = file.replace(/\.ts$/, '.cts');
  writeFileSync(file, withExtensions(file, content, '.js'));
  writeFileSync(commonjs, withExtensions(file, content, '.cjs').replace(/(sourceMappingURL=.*)\.ts\.map(?=\s*$)/, '$1.cts.map'));
  writeFileSync(`${commonjs}.map`, JSON.stringify({ ...map, file: map.file.replace(/\.ts$/, '.cts') }));
}
console.log(`Declarations for Node module resolution: ${files.length} files`);
