// Prints the facts in the README table: what the compiler reports for two mistakes, and
// the size of each version when bundled for the browser.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { buildSync } from 'esbuild';
import ts from 'typescript';

const path = (file) => resolve(import.meta.dirname, 'src', file);
const { options } = ts.parseJsonConfigFileContent(
  ts.readConfigFile(resolve(import.meta.dirname, 'tsconfig.json'), ts.sys.readFile).config,
  ts.sys,
  import.meta.dirname
);

// Compiles `code` as src/<file> without writing it, and returns the errors.
function errors(file, code) {
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile } = host;
  host.fileExists = (name) => name === path(file) || fileExists(name);
  host.readFile = (name) => (name === path(file) ? code : readFile(name));
  return ts
    .getPreEmitDiagnostics(ts.createProgram([path(file)], options, host))
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
}

const newFailure = {
  'try-catch': ['  await sendEmail', "  if (order.qty > 99) throw new Error('FRAUD');\n  await sendEmail"],
  neverthrow: ['ok({ ...order, receipt: payment.receipt })', "order.qty > 99 ? err('FRAUD' as const) : ok({ ...order, receipt: payment.receipt })"],
  effect: ['  yield* Effect.promise(() => sendEmail', "  if (order.qty > 99) return yield* Effect.fail('FRAUD' as const);\n  yield* Effect.promise(() => sendEmail"],
  'fp-pack': ['  return payment.ok', "  if (order.qty > 99) return SideEffect.of(() => 'FRAUD' as const);\n  return payment.ok"],
};

for (const [name, [before, after]] of Object.entries(newFailure)) {
  const source = readFileSync(path(`${name}.ts`), 'utf8');
  if (source.split(before).length !== 2) throw new Error(`Cannot add a failure to ${name}.ts`);
  const unchecked = `import { placeOrder } from './${name}.ts';
import type { Order } from './services.ts';
declare const order: Order;
export const receipt: string = await placeOrder(order);`;
  const bundle = buildSync({
    entryPoints: [path(`${name}.ts`)], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
  }).outputFiles[0].contents;
  const report = (list) => (list.length ? `error: ${list[0].slice(0, 110)}` : 'compiles');
  console.log(`${name}
  result used without a check  ${report(errors('unchecked.ts', unchecked))}
  new failure, same handler    ${report(errors(`${name}.ts`, source.replace(before, after)))}
  bundle, min + gzip           ${(gzipSync(bundle, { level: 9 }).length / 1000).toFixed(1)} kB`);
}
