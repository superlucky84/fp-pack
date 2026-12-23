import { join, relative } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

// When a library that uses fp-pack is built with `declaration: true`, TypeScript writes inferred
// types into its declaration files. An alias that a module exports is written by its name, and
// the build fails with TS2742 when the package does not export it. An alias that no module
// exports is written out in full. So every type that a module exports must be public.
const root = join(import.meta.dirname, '..');
const config = ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile).config;
const { fileNames, options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
const program = ts.createProgram(fileNames.filter((name) => !/\.(type-)?test\.ts$/.test(name)), options);
const checker = program.getTypeChecker();

const typesOf = (file: ts.SourceFile) => {
  const module = checker.getSymbolAtLocation(file);
  return (module ? checker.getExportsOfModule(module) : [])
    .map((symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol))
    .filter((symbol) => symbol.flags & ts.SymbolFlags.Type);
};

it.each([
  { entry: 'src/index.ts', modules: 'src/' },
  { entry: 'src/stream/index.ts', modules: 'src/stream/' },
])('$entry exports every type that a module in $modules exports', ({ entry, modules }) => {
  const publicTypes = new Set(typesOf(program.getSourceFile(join(root, entry))!));
  const files = program
    .getSourceFiles()
    .map((file) => ({ file, path: relative(root, file.fileName).replaceAll('\\', '/') }))
    .filter(({ path }) => path.startsWith(modules));
  const hidden = files.flatMap(({ file, path }) =>
    typesOf(file)
      .filter((symbol) => !publicTypes.has(symbol))
      .map((symbol) => `${path}: ${symbol.name}`)
  );

  expect(files.length).toBeGreaterThan(20);
  expect(publicTypes.size).toBeGreaterThan(10);
  expect(hidden).toEqual([]);
});
