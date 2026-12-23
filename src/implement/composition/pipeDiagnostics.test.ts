import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Compiles broken pipelines and checks what the compiler tells the author:
// `/*!*/` marks the argument on which the error must start.
const prelude = `
import { pipe, pipeAsync, pipeSideEffect, pipeAsyncSideEffect, pipeWithDeps, SideEffect, isSideEffect, matchSideEffect, from, map } from './index';
import { filter as streamFilter } from './stream/index';
type Order = { id: string; qty: number };
type Stock = { id: string; left: number };
type Paid = { receipt: string };
declare const order: Order;
declare const same: (o: Order) => Order;
declare const toStock: (o: Order) => Stock;
declare const toPaid: (s: Stock) => Paid;
declare const toText: (p: Paid) => string;
declare const maybeStock: (o: Order) => Stock | null;
declare const loadStock: (o: Order) => Promise<Stock>;
declare const taxed: (s: Stock, rate: number) => number;
declare const validate: (o: Order) => Order | SideEffect<{ code: 'INVALID' }>;
declare const reserve: (o: Order) => Promise<Stock | SideEffect<{ code: 'NO_STOCK' }>>;
declare const charge: (s: Stock) => Promise<Paid | SideEffect<{ code: 'DECLINED' }>>;
declare const first: <T>(values: T[]) => T;
declare const debounced: <F extends (...args: any[]) => any>(fn: F) => (ms: number) => F;
const inc = (n: number) => n + 1;
const text = (n: number) => String(n);
const size = (s: string) => s.length;
`;

type Case = { code: string; message: string[] };
const pipes = ['pipe', 'pipeAsync', 'pipeSideEffect', 'pipeAsyncSideEffect'];
const missing = ["Property 'left' is missing in type 'Order' but required in type 'Stock'"];

const shared = (p: string): Record<string, Case> => ({
  'first step after a value': { code: `${p}(order, /*!*/toPaid, toText)`, message: missing },
  'middle step after a value': { code: `${p}(order, same, /*!*/toPaid, toText)`, message: missing },
  'last step after a value': { code: `${p}(order, same, toStock, /*!*/toText)`, message: ["Property 'receipt' is missing"] },
  'second step, function-first': { code: `${p}(same, /*!*/toPaid, toText)`, message: missing },
  'later step, function-first': { code: `${p}(same, toStock, /*!*/toText, size)`, message: ["Property 'receipt' is missing"] },
  'annotated lambda': { code: `${p}(order, same, (o) => o.id, /*!*/(n: number) => n + 1)`, message: ["Type 'string' is not assignable to type 'number'"] },
  'step after an inferred lambda': { code: `${p}(order, (o) => ({ id: o.id }), /*!*/toPaid)`, message: ["Property 'left' is missing"] },
  'null from the previous step': { code: `${p}(order, maybeStock, /*!*/toPaid)`, message: ["Type 'null' is not assignable to type 'Stock'"] },
  'step with two required arguments': { code: `${p}(order, toStock, /*!*/taxed)`, message: ['Step 2 needs more than one argument. Wrap it'] },
  // The async pipes await what steps return, not the input, so no other pipe fixes this.
  'Promise input': { code: `${p}(Promise.resolve(1), /*!*/inc)`, message: ['Step 1 receives a Promise. Await the input before the pipe"'] },
  'after from()': { code: `${p}(from(1), inc, /*!*/size)`, message: ["Type 'number' is not assignable to type 'string'"] },
  'after a generic step': { code: `${p}([1, 2, 3], first, inc, /*!*/size)`, message: ["Type 'number' is not assignable to type 'string'"] },
  'after a curried helper': { code: `${p}([1, 2, 3], map((n) => n + 1), /*!*/size)`, message: ["Type 'number[]' is not assignable to type 'string'"] },
  'after a helper returning a function': {
    code: `${p}(debounced(size), (fn: (s: string) => number) => fn('a'), /*!*/size)`,
    message: ["Type 'number' is not assignable to type 'string'"],
  },
  // The stream step returns an iterator, not the array that the next step needs.
  'array helper after a stream step': {
    code: `${p}(streamFilter((s: string) => s !== ''), /*!*/map((s: string) => s.length))`,
    message: ["is not assignable to type 'readonly string[]'"],
  },
  'beyond the generated signatures': {
    code: `${p}(1, ${'inc, '.repeat(34)}/*!*/size)`,
    message: ['PipeError<"Step 35 does not accept the value it receives", number, string>'],
  },
  'beyond the generated signatures, function-first': {
    code: `${p}(${'inc, '.repeat(34)}/*!*/size, text)`,
    message: ['PipeError<"Step 35 does not accept the value it receives", number, string>'],
  },
  'pipeWithDeps after a value': { code: `pipeWithDeps(${p})(order, (o, d: { db: string }) => o, /*!*/toPaid, toText)`, message: missing },
  'pipeWithDeps step with three required arguments': {
    code: `pipeWithDeps(${p})(toStock, /*!*/(s: Stock, d: { db: string }, rate: number) => s.left * rate)`,
    message: ['"Step 2 needs more than two arguments. Wrap it: (value, deps) => step(value, deps, ...)"'],
  },
  'pipeWithDeps function-first': { code: `pipeWithDeps(${p})(same, toStock, /*!*/toText, size)`, message: ["Property 'receipt' is missing"] },
});

const cases: Record<string, Case> = {
  'pipe: Promise from the previous step': { code: 'pipe(order, loadStock, /*!*/toPaid)', message: ['Step 2 receives a Promise. Use pipeAsyncSideEffect"'] },
  'pipe: SideEffect from the previous step': { code: 'pipe(order, validate, /*!*/toStock)', message: ['Step 2 receives a SideEffect. Use pipeSideEffect"'] },
  'pipe: async SideEffect from the previous step': { code: 'pipe(order, reserve, /*!*/charge)', message: ['Step 2 receives a SideEffect. Use pipeAsyncSideEffect"'] },
  'pipeAsync: SideEffect from the previous step': { code: 'pipeAsync(order, reserve, /*!*/charge)', message: ['Step 2 receives a SideEffect. Use pipeAsyncSideEffect"'] },
  'pipeSideEffect: Promise from the previous step': { code: 'pipeSideEffect(order, loadStock, /*!*/toPaid)', message: ['Step 2 receives a Promise. Use pipeAsyncSideEffect"'] },
  'pipeSideEffect: async SideEffect from the previous step': { code: 'pipeSideEffect(order, reserve, /*!*/charge)', message: ['Step 2 receives a SideEffect. Use pipeAsyncSideEffect"'] },
  // Only pipeSideEffect and pipeAsyncSideEffect stop at a SideEffect in the awaited input.
  ...Object.fromEntries(pipes.map((p): [string, Case] => [`${p}: async SideEffect input`, {
    code: `${p}(pipeAsyncSideEffect(order, reserve), /*!*/charge)`,
    message: [`Step 1 receives a Promise. Await the input before the pipe${p.endsWith('SideEffect') ? '' : ' and use pipeAsyncSideEffect'}"`],
  }])),
  // A Promise is never a SideEffect, so without await a failure would be handled as a value.
  'isSideEffect: async pipeline not awaited': {
    code: 'isSideEffect(/*!*/pipeAsyncSideEffect(order, reserve))',
    message: ['"Await the pipeline before isSideEffect"'],
  },
  'matchSideEffect: async pipeline not awaited': {
    code: 'matchSideEffect(/*!*/pipeAsyncSideEffect(order, reserve), { value: (v) => v, effect: (e) => e })',
    message: ['"Await the pipeline before matchSideEffect"'],
  },
  // A lambda without a parameter type hides the PipeError (AX-DC-3). The skill quotes these messages
  // and tells the first two, where the pipe is wrong, from the last two, where it is right.
  'pipe: SideEffect in an untyped lambda': {
    code: 'pipe(order, validate, (o) => o./*!*/id)',
    message: ["Property 'id' does not exist on type 'Order | SideEffect<"],
  },
  'pipeSideEffect: Promise in an untyped lambda': {
    code: 'pipeSideEffect(order, loadStock, (s) => s./*!*/left)',
    message: ["Property 'left' does not exist on type 'Promise<Stock>'"],
  },
  'pipeSideEffect: result used without handling the failure': {
    code: 'pipeSideEffect(order, validate, (o) => o)./*!*/id',
    message: ["Property 'id' does not exist on type 'Order | SideEffect<"],
  },
  'pipeAsyncSideEffect: result used without await': {
    code: 'pipeAsyncSideEffect(order, reserve)./*!*/left',
    message: ["Property 'left' does not exist on type 'Promise<Stock | SideEffect<"],
  },
};
for (const p of pipes) for (const [name, value] of Object.entries(shared(p))) cases[`${p}: ${name}`] = value;

const names = Object.keys(cases);
const src = join(process.cwd(), 'src');
const fileOf = (index: number) => join(src, `__diagnostic_${index}.ts`).replace(/\\/g, '/');

function compile(): Map<string, readonly ts.Diagnostic[]> {
  const sources = new Map(names.map((name, i) => [fileOf(i), `${prelude}export const result = ${cases[name]!.code};\n`]));
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2022.d.ts'],
    types: [],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
  };
  const host = ts.createCompilerHost(options, true);
  const { fileExists, getSourceFile } = host;
  host.fileExists = (file) => sources.has(file) || fileExists.call(host, file);
  host.getSourceFile = (file, language, ...rest) => {
    const code = sources.get(file);
    return code === undefined ? getSourceFile.call(host, file, language, ...rest) : ts.createSourceFile(file, code, language, true);
  };
  const program = ts.createProgram([...sources.keys()], options, host);
  return new Map(names.map((name, i) => [name, program.getSemanticDiagnostics(program.getSourceFile(fileOf(i)))]));
}

describe('pipe diagnostics', () => {
  const results = compile();

  it.each(names)('%s', (name) => {
    const diagnostics = results.get(name)!;
    expect(diagnostics).toHaveLength(1);
    const { file, start } = diagnostics[0]!;
    const marker = file!.text.lastIndexOf('/*!*/') + '/*!*/'.length;
    expect(file!.text.slice(start, start! + 24)).toBe(file!.text.slice(marker, marker + 24));
    expect(start).toBe(marker);
    const message = ts.flattenDiagnosticMessageText(diagnostics[0]!.messageText, '\n');
    for (const part of cases[name]!.message) expect(message).toContain(part);
  });
});
