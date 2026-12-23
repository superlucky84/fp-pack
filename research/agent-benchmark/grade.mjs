// Grades answers without a model and without network:
//   node grade.mjs <folder>    grades <folder>/<answer>/solution.ts, where the name of an answer
//                              starts with its task: refund.sonnet, refund.guide
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import prettier from 'prettier';
import ts from 'typescript';
import { TASKS } from './prompt.mjs';

const here = import.meta.dirname;
// TypeScript names files with "/", also on Windows. The folder of the repository can have any name.
const library = `${realpathSync(resolve(here, 'node_modules/fp-pack')).split(sep).join('/')}/`;
/** An answer runs without the environment, the right to write and other modules (sandbox.mjs). */
export const SANDBOX = [
  '--permission',
  `--allow-fs-read=${here}/*`,
  '--experimental-transform-types',
  '--no-warnings',
  '--import',
  pathToFileURL(resolve(here, 'sandbox.mjs')).href,
];
const PIPES = ['pipe', 'pipeAsync', 'pipeSideEffect', 'pipeAsyncSideEffect'];
const { options } = ts.parseJsonConfigFileContent(
  ts.readConfigFile(resolve(here, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, here, undefined, undefined
);

/** What a step of a pipe can return. */
function returns(checker, type) {
  const found = { promise: false, sideEffect: false };
  const visit = (t) => {
    if (t.isUnion()) return t.types.forEach(visit);
    const name = t.getSymbol()?.name;
    if (name === 'SideEffect') found.sideEffect = true;
    if (name === 'Promise') {
      found.promise = true;
      checker.getTypeArguments(t).forEach(visit);
    }
  };
  for (const signature of type.getCallSignatures()) visit(signature.getReturnType());
  return found;
}

/** Reads the decision table of the guide with the types of the steps. */
function pipeCalls(checker, file) {
  const calls = [];
  const original = (node) => {
    const symbol = checker.getSymbolAtLocation(node);
    return symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
  };
  const fromFpPack = (node) => original(node)?.declarations?.some((d) => d.getSourceFile().fileName.startsWith(library));
  // `pipe` in pipe(...), and in fp.pipe(...) after `import * as fp`.
  const called = ({ expression }) =>
    ts.isIdentifier(expression) ? expression : ts.isPropertyAccessExpression(expression) ? expression.name : undefined;
  const imported = (node) => {
    // `import { pipe as p }` still counts as pipe.
    const specifier = checker.getSymbolAtLocation(node)?.declarations?.find(ts.isImportSpecifier);
    return specifier ? (specifier.propertyName ?? specifier.name).text : node.text;
  };
  const visit = (node, inPipe) => {
    let inside = inPipe;
    const callee = ts.isCallExpression(node) ? called(node) : undefined;
    if (callee && fromFpPack(callee)) {
      const name = imported(callee);
      const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      if (PIPES.includes(name)) {
        const steps = node.arguments.map((arg) => checker.getTypeAtLocation(arg)).filter((t) => t.getCallSignatures().length);
        const all = steps.map((type) => returns(checker, type));
        const expected = all.some((s) => s.promise) ? 'pipeAsyncSideEffect' : all.some((s) => s.sideEffect) ? 'pipeSideEffect' : 'pipe';
        calls.push({ name, expected, line, right: name === expected });
        inside = true;
      }
      if (inPipe && ['runPipeResult', 'matchSideEffect'].includes(name)) calls.push({ name, expected: 'outside the pipe', line, right: false });
    }
    ts.forEachChild(node, (child) => visit(child, inside));
  };
  visit(file, false);
  return calls;
}

/** Places where the answer switches the type checker off. */
function escapes(file) {
  const found = [];
  const add = (node, what) => found.push(`${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}: ${what}`);
  const visit = (node) => {
    if (ts.isAsExpression(node) && !ts.isConstTypeReference(node.type)) add(node, `as ${node.type.getText()}`);
    if (ts.isNonNullExpression(node)) add(node, '!');
    if (node.kind === ts.SyntaxKind.AnyKeyword) add(node, 'any');
    ts.forEachChild(node, visit);
  };
  visit(file);
  for (const [comment] of file.text.matchAll(/@ts-(ignore|expect-error|nocheck)/g)) found.push(comment);
  return found;
}

async function reviewLines(source) {
  const formatted = await prettier.format(source, { parser: 'typescript', singleQuote: true }).catch(() => source);
  const bare = formatted.replace(/\/\*[\s\S]*?\*\//g, '');
  return bare.split('\n').filter((line) => line.trim() && !line.trim().startsWith('//')).length;
}

export async function grade(task, source, id = task) {
  const dir = resolve(here, '.work', id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  copyFileSync(resolve(here, 'world.ts'), resolve(dir, 'world.ts'));
  copyFileSync(resolve(here, 'run.ts'), resolve(dir, 'run.ts'));
  for (const file of ['services.ts', 'tests.ts']) copyFileSync(resolve(here, 'tasks', task, file), resolve(dir, file));
  const path = resolve(dir, 'solution.ts');
  writeFileSync(path, source);

  const program = ts.createProgram([path, resolve(dir, 'tests.ts')], options);
  const file = program.getSourceFile(path);
  const errors = ts.getPreEmitDiagnostics(program).map((d) => ts.formatDiagnostic(d, {
    getCanonicalFileName: (name) => name, getCurrentDirectory: () => dir, getNewLine: () => '\n',
  }).trimEnd());

  const child = spawnSync(process.execPath, [...SANDBOX, 'run.ts'], { cwd: dir, env: {}, timeout: 10_000, encoding: 'utf8' });
  let cases = [];
  let failed;
  try {
    cases = JSON.parse(child.stdout.trim().split('\n').at(-1));
  } catch {
    failed = child.error ? String(child.error.code ?? child.error) : (child.stderr.match(/^\w*Error.*$/m)?.[0] ?? 'no result');
  }
  const wrong = cases.filter((c) => c.outcome !== 'ok');
  const pipes = pipeCalls(program.getTypeChecker(), file);
  return {
    compiles: errors.length === 0,
    works: cases.length > 0 && wrong.length === 0,
    rightPipes: pipes.some((p) => PIPES.includes(p.name)) && pipes.every((p) => p.right),
    errors,
    ...(failed ? { failed } : {}),
    cases: cases.length,
    wrong,
    pipes,
    escapes: escapes(file),
    lines: await reviewLines(source),
  };
}

if (process.argv[1] === import.meta.filename) {
  const folder = resolve(process.argv[2]);
  const results = {};
  for (const id of readdirSync(folder).sort()) {
    const answer = resolve(folder, id, 'solution.ts');
    const task = id.split('.')[0];
    if (!TASKS.includes(task) || !existsSync(answer)) continue;
    const { errors, ...result } = await grade(task, readFileSync(answer, 'utf8'), id);
    results[id] = { ...result, errors };
    const yes = (value) => (value ? 'yes' : 'NO ');
    console.log(`${id.padEnd(28)} compiles ${yes(result.compiles)}  works ${yes(result.works)}  pipes ${yes(result.rightPipes)}  lines ${result.lines}`);
    for (const error of errors) console.log(`    ${error.split('\n')[0].slice(0, 170)}`);
    for (const c of result.wrong) console.log(`    ${c.outcome}: ${c.name}${c.error ? ` (${c.error})` : ''}`);
    for (const p of result.pipes.filter((p) => !p.right)) console.log(`    line ${p.line}: ${p.name}, the table says ${p.expected}`);
    if (result.failed) console.log(`    ${result.failed}`);
    if (result.escapes.length) console.log(`    casts: ${result.escapes.join(', ')}`);
  }
  writeFileSync(resolve(folder, 'results.json'), `${JSON.stringify(results, null, 2)}\n`);
}
