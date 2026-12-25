import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after pnpm build. Optional arguments are paths to additional tsc entrypoints.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const consumer = mkdtempSync(join(tmpdir(), 'fp-pack-consumer-'));
const run = (command, args, cwd = consumer) => execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
try {
  // The publish dry run propagates npm_config_dry_run to child processes.
  // This local-only smoke test still needs a real tarball and installation.
  // npm 12 returns an object keyed by package name, older versions an array.
  const [packed] = Object.values(JSON.parse(run('npm', ['pack', '--dry-run=false', '--json', '--pack-destination', consumer], root)));
  const metadata = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(packed.version, metadata.version);
  const files = new Set(packed.files.map(file => file.path));
  const exportedPaths = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(exportedPaths);
  for (const path of [
    'CHANGELOG.md', 'dist/fp-pack.umd.js', 'dist/fp-pack-stream.umd.js',
    ...exportedPaths(metadata.exports).map(path => path.replace(/^\.\//, '')),
  ]) assert.ok(files.has(path), `Missing published file: ${path}`);
  assert.ok(![...files].some(path => path.startsWith('dist/') && path.includes('.type-test.')), 'Type-test declarations leaked into dist');
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  run('npm', ['install', '--dry-run=false', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', join(consumer, packed.filename)]);
  const installed = join(consumer, 'node_modules/fp-pack');
  assert.equal(JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).version, metadata.version);
  for (const path of ['dist/skills/fp-pack/SKILL.md', 'dist/ai-addons/fp-pack-agent-addon.md']) {
    const content = readFileSync(join(installed, path), 'utf8');
    assert.ok(content.includes(metadata.version), `Missing version in ${path}`);
    assert.ok(!content.includes('{{version}}'), `Unresolved version in ${path}`);
  }
  copyFileSync(join(root, 'research/pipe-soundness/consumer.ts'), join(consumer, 'consumer.ts'));
  // Reuse the full inference regression corpus through the package's public exports.
  const regressions = readFileSync(join(root, 'src/implement/composition/pipe.inference.type-test.ts'), 'utf8')
    .replace(/import (\w+) from '[^']+';/g, "import { $1 } from 'fp-pack';");
  writeFileSync(join(consumer, 'regressions.ts'), regressions);
  // The first two belong together: see calls-written.ts below.
  const usabilityFiles = [
    'src/implement/composition/declarations.type-test.ts',
    'src/implement/composition/declarations.use.type-test.ts',
    'src/implement/composition/curryN.type-test.ts',
    'src/implement/composition/data-inference.type-test.ts',
    'src/implement/composition/boundary-inference.type-test.ts',
    'src/implement/composition/inference-hardening.type-test.ts',
    'src/implement/composition/pipe.untyped-steps.type-test.ts',
    'src/implement/composition/pipeResult.type-test.ts',
    'src/implement/composition/savedPipeline.type-test.ts',
    'src/stream/inference.type-test.ts',
    'src/implement/control/predicates.type-test.ts',
    'src/implement/control/predicates.loose.type-test.ts',
    'src/implement/composition/complement.type-test.ts',
    'src/implement/control/guard-cond.type-test.ts',
    'src/implement/control/predicate-calls.type-test.ts',
    'src/implement/array/takeWhile.type-test.ts',
  ];
  const additionalFiles = usabilityFiles.map((path, index) => {
    const filename = `usability-${index}.ts`;
    const content = readFileSync(join(root, path), 'utf8')
      .replace(/from '(?:\.\.\/)+stream\/index'/g, "from 'fp-pack/stream'")
      .replace(/from '(?:\.\.\/)+index'/g, "from 'fp-pack'")
      .replace(/from '\.\/index'/g, "from 'fp-pack/stream'")
      .replace("from './declarations.type-test'", "from './usability-0'");
    writeFileSync(join(consumer, filename), content);
    return filename;
  });
  // Compile the marked, user-facing examples verbatim against the installed API.
  const pages = join(root, 'docs/src/pages');
  const skill = join(root, 'skills/fp-pack');
  const skillFiles = ['SKILL.md', 'examples/quick-examples.md', 'reference/composition.md'].map(p => join(skill, p));
  const docSources = [join(root, 'README.md'), ...skillFiles, ...readdirSync(pages).filter(p => p.endsWith('.tsx')).map(p => join(pages, p))];
  // Agents and people must read the same rule for choosing a pipe.
  const markdown = path => readFileSync(path, 'utf8');
  const decisionTable = path => markdown(path).match(/\| Your steps \| Pipe \|\n(?:\|.*\n)+/)?.[0];
  const table = decisionTable(skillFiles[0]);
  assert.ok(table?.includes('`pipeAsyncSideEffect`'), 'Missing pipe decision table in SKILL.md');
  for (const path of [skillFiles[2], join(root, 'README.md'), join(root, 'fp-pack-full.md')]) {
    assert.equal(decisionTable(path), table, `Different pipe decision table in ${path}`);
  }
  const addon = markdown(join(root, 'fp-pack-agent-addon.md')).match(/\(Copy-Paste Block\)\n\n```\n([\s\S]*?)\n```/)[1];
  for (const page of ['AIAgentAddon.tsx', 'AIAgentAddon_ko.tsx']) {
    assert.ok(markdown(join(pages, page)).replaceAll('\\`', '`').includes(addon), `${page} differs from fp-pack-agent-addon.md`);
  }
  // README shows the tested files of examples/order-workflow as they are.
  const workflow = join(root, 'examples/order-workflow/src');
  const shown = [...markdown(join(root, 'README.md')).matchAll(/<!-- order-workflow: (\S+) -->\n```typescript\n([\s\S]*?)```/g)];
  assert.deepEqual(shown.map(([, name]) => name), ['fp-pack', 'try-catch', 'neverthrow', 'effect', 'throwing']);
  for (const [, name, code] of shown) {
    assert.equal(code, markdown(join(workflow, `${name}.ts`)), `README differs from examples/order-workflow/src/${name}.ts`);
  }
  // Compile the fp-pack version against this build, not the published one that the folder installs.
  mkdirSync(join(consumer, 'order-workflow'));
  for (const name of ['services.ts', 'fp-pack.ts', 'throwing.ts']) {
    copyFileSync(join(workflow, name), join(consumer, 'order-workflow', name));
    additionalFiles.push(`order-workflow/${name}`);
  }
  let exampleCount = 0;
  for (const path of docSources) {
    const content = readFileSync(path, 'utf8');
    const pattern = path.endsWith('.md')
      ? /<!-- inference-usability:[^\n]* -->\s*```(?:typescript|ts)\n([\s\S]*?)```/g
      : /\{\/\* inference-usability:[^\n]* \*\/\}\s*<CodeBlock\s+language="typescript"\s+code=\{`((?:\\[\s\S]|[^`\\])*)`\}/g;
    for (const match of content.matchAll(pattern)) {
      const filename = `docs-example-${exampleCount++}.ts`;
      const code = path.endsWith('.md') ? match[1] : match[1].replace(/\\([`$\\])/g, '$1');
      writeFileSync(join(consumer, filename), code + '\nexport {};\n');
      additionalFiles.push(filename);
    }
  }
  assert.ok(exampleCount >= 10, 'Missing marked inference documentation examples');
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true,
      allowImportingTsExtensions: true, declaration: true, emitDeclarationOnly: true, exactOptionalPropertyTypes: true, types: [], outDir: './declarations',
    }, include: ['consumer.ts', 'regressions.ts', ...additionalFiles],
  }));
  // A call through a written declaration file must have the type that a call to its source has.
  const [inferred, calls] = additionalFiles.map(name => name.replace(/\.ts$/, ''));
  writeFileSync(join(consumer, 'calls-written.ts'), readFileSync(join(consumer, `${calls}.ts`), 'utf8')
    .replace(`'./${inferred}'`, `'./declarations/${inferred}'`));
  writeFileSync(join(consumer, 'compare-calls.ts'), `
    import type * as inferred from './${calls}';
    import type * as written from './calls-written';
    type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
    type A = typeof inferred.results;
    type B = typeof written.results;
    type Different = { [K in keyof A]: Equal<A[K], B[K]> extends true ? never : K }[keyof A];
    export const different: [Different] extends [never] ? 'none' : Different = 'none';
  `);
  writeFileSync(join(consumer, 'tsconfig.compare.json'), JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true, exactOptionalPropertyTypes: true, types: [], noEmit: true },
    files: ['compare-calls.ts'],
  }));
  // Projects without `strictNullChecks`, where `null` belongs to every type, and with `strict: false`.
  const looseOptions = { nulls: { strict: true, strictNullChecks: false }, strict: { strict: false } };
  for (const [name, options] of Object.entries(looseOptions)) writeFileSync(join(consumer, `tsconfig.loose-${name}.json`), JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', ...options, types: [], noEmit: true },
    files: [`usability-${usabilityFiles.findIndex(path => path.endsWith('predicates.loose.type-test.ts'))}.ts`],
  }));
  // Node's module rules read other files than bundlers do: extensions are required, and Node16
  // lets a file that uses `require` load only CommonJS declarations.
  const nodeFiles = Object.entries({ node: 'consumer', declarations: inferred }).flatMap(([name, source]) =>
    ['esm.mts', 'commonjs.cts'].map(kind => {
      copyFileSync(join(consumer, `${source}.ts`), join(consumer, `${name}-${kind}`));
      return `${name}-${kind}`;
    })
  );
  const nodeModules = ['Node16', 'NodeNext'];
  for (const module of nodeModules) {
    writeFileSync(join(consumer, `tsconfig.${module}.json`), JSON.stringify({
      compilerOptions: {
        target: 'ES2022', module, strict: true,
        declaration: true, emitDeclarationOnly: true, exactOptionalPropertyTypes: true, types: [], outDir: `./declarations-${module}`,
      }, files: nodeFiles,
    }));
  }
  const compilers = [join(root, 'node_modules/typescript/bin/tsc'), ...process.argv.slice(2).map(p => resolve(p))];
  for (const compiler of compilers) {
    run(process.execPath, [compiler, '-p', join(consumer, 'tsconfig.json')]);
    const written = readFileSync(join(consumer, `declarations/${inferred}.d.ts`), 'utf8');
    assert.ok(!written.includes('/*elided*/'), 'TypeScript cut a recursive type and wrote `any`; export the type');
    // A type that lost its name is written out in full, and reading that can take many seconds.
    // `tools` holds the signatures of whole pipes. The `several...` ones use a helper up to eight times in one
    // pipe; a type that repeats itself at every step reaches their limit first.
    for (const declaration of written.split('export declare ')) {
      const [, name] = declaration.split(/\W/);
      const limit = name.startsWith('several') ? 6_000 : 20_000;
      assert.ok(name === 'tools' || declaration.length < limit, `The written type of ${name} has ${declaration.length} characters`);
    }
    run(process.execPath, [compiler, '-p', join(consumer, 'tsconfig.compare.json')]);
    for (const name of Object.keys(looseOptions)) run(process.execPath, [compiler, '-p', join(consumer, `tsconfig.loose-${name}.json`)]);
    for (const module of nodeModules) run(process.execPath, [compiler, '-p', join(consumer, `tsconfig.${module}.json`)]);
    console.log(`${run(process.execPath, [compiler, '--version']).trim()}: packed consumer (Bundler, Node16, NodeNext) + declaration emit passed (${exampleCount} documentation examples)`);
  }
  run(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { pipe, pipeWithDeps, pipeAsyncSideEffect, from, SideEffect, isSideEffect, evolve, mergeDeep, path, curryN } from 'fp-pack';
    import { range, toArray, toAsync, filter, take, flatten } from 'fp-pack/stream';
    assert.equal(pipe(2, x => x + 1, x => x * 2), 6);
    assert.deepEqual(await pipe(range(0, 3), toArray), [0, 1, 2]);
    const work = pipeWithDeps(pipeAsyncSideEffect)(from(2), async (n, deps) => n + deps.add, n => n.toFixed());
    assert.equal(await work()({ add: 3 }), '5');
    let called = false;
    const stopped = await pipeAsyncSideEffect(1, () => SideEffect.of(() => 'STOP'), () => { called = true; return 2; });
    assert.ok(isSideEffect(stopped)); assert.equal(called, false);
    assert.equal(pipe({ count: 2 }, evolve({ count: n => n.toFixed() })).count, '2');
    assert.deepEqual(mergeDeep({ nested: { count: 'old', keep: true } }, { nested: { count: 2 } }), { nested: { count: 2, keep: true } });
    assert.equal(path(['length'], [1, 2]), 2);
    const firstTwo = take(2);
    assert.deepEqual([...firstTwo([1, 2, 3])], [1, 2]);
    assert.deepEqual(await toArray(firstTwo(Promise.resolve([1, 2, 3]))), [1, 2]);
    assert.deepEqual(await pipe([1, 2, 3], toAsync, filter(async n => n > 1), toArray), [2, 3]);
    assert.deepEqual(await toArray(flatten(toAsync([Promise.resolve([1, 2])]))), [1, 2]);
    const addDefault = (a, b = 10) => a + b;
    assert.equal(curryN(1, addDefault)(2), 12);
    assert.equal(curryN(2, addDefault)(2)(3), 5);
    assert.equal(curryN(3, (...values) => values.length)(1)(2, 3, 4), 4);
  `]);
  run(process.execPath, ['--input-type=commonjs', '-e', `
    (async () => {
    const assert = require('node:assert/strict');
    const { pipe, pipeStrict, pipeSideEffect, SideEffect, runPipeResult, evolve, curryN } = require('fp-pack');
    const { range, toArray, toAsync, filter, take } = require('fp-pack/stream');
    assert.equal(pipe(2, x => x + 1, x => x * 2), 6);
    assert.equal(pipeStrict(2, x => x + 1, x => x * 2), 6);
    assert.deepEqual(Object.keys(pipe), []);
    assert.deepEqual(await pipe(range(0, 3), toArray), [0, 1, 2]);
    let called = false;
    const stopped = pipeSideEffect(1, () => SideEffect.of(() => 'STOP'), () => { called = true; return 2; });
    assert.equal(runPipeResult(stopped), 'STOP'); assert.equal(called, false);
    assert.equal(pipe({ count: 2 }, evolve({ count: n => n.toFixed() })).count, '2');
    assert.deepEqual([...take(2)([1, 2, 3])], [1, 2]);
    assert.deepEqual(await pipe([1, 2, 3], toAsync, filter(async n => n > 1), toArray), [2, 3]);
    assert.equal(curryN(2, (a, b = 10) => a + b)(2)(undefined), 12);
    assert.equal(curryN(0, () => 42)(), 42);
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `]);
  console.log(`Packed ${metadata.version} metadata, ESM and CommonJS runtime passed. Consumer artifacts: ${consumer}`);
} catch (error) {
  if (error.stdout) process.stderr.write(error.stdout);
  if (error.stderr) process.stderr.write(error.stderr);
  throw error;
}
