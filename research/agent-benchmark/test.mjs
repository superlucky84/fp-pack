// Tests the grader before a model is asked: the reference solutions pass, and each planted mistake
// is found.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { grade } from './grade.mjs';
import { mistakes } from './mistakes.mjs';
import { TASKS, prompt, read, repairPrompt } from './prompt.mjs';

const reference = (task) => read('tasks', task, 'reference.ts');
const change = (task, before, after) => {
  const source = reference(task);
  assert.equal(source.split(before).length, 2, `"${before}" occurs once in ${task}`);
  return source.replace(before, () => after);
};
let count = 0;
const graded = (task, source) => grade(task, source, `test-${(count += 1)}-${task}`);
const outcomes = ({ wrong }) => wrong.map((c) => `${c.outcome}: ${c.name}`);

for (const task of TASKS) {
  test(`${task}: the reference solution passes`, async () => {
    const result = await graded(task, reference(task));
    assert.deepEqual([result.errors, outcomes(result), result.escapes, result.failed], [[], [], [], undefined]);
    assert.ok(result.compiles && result.works && result.rightPipes && result.cases >= 7, JSON.stringify(result.pipes));
  });
  test(`${task}: the prompt has the task and hides the tests`, () => {
    const text = prompt(task);
    assert.ok(text.includes('## Golden Path') && text.includes('export declare function'));
    assert.ok(!/world|calls\.push|{{/.test(text));
  });
}

for (const task of TASKS) {
  test(`${task}: the planted mistake is a compile error, and the repair prompts are right`, async () => {
    const result = await graded(task, mistakes[task]());
    assert.deepEqual([result.compiles, result.works], [false, false]);
    const text = repairPrompt(task, mistakes[task](), result.errors);
    assert.ok(text.includes('error TS') && !/Golden Path|{{|world/.test(text));
    assert.ok(repairPrompt(task, mistakes[task](), result.errors, true).includes('## Golden Path'));
  });
}

test('an empty answer fails', async () => {
  const result = await graded('refund', '');
  assert.deepEqual([result.compiles, result.works, result.rightPipes], [false, false, false]);
});
test('a failure that becomes a success is hidden', async () => {
  const result = await graded('refund', change('refund', ": SideEffect.of(() => 'BANK_REJECTED' as const)", ": { paymentId, amount, refundId: 'none' }"));
  assert.deepEqual([result.compiles, outcomes(result)], [true, ['hidden: bank rejects']]);
});
test('a failure that throws escapes', async () => {
  const result = await graded('refund', change('refund', "return SideEffect.of(() => 'TOO_OLD' as const);", "throw new Error('TOO_OLD');"));
  assert.deepEqual([result.compiles, outcomes(result)], [true, ['escaped: day 31']]);
});
test('a wrong code is a wrong reply', async () => {
  const result = await graded('booking', change('booking', 'SLOT_TAKEN: 409', 'SLOT_TAKEN: 400'));
  assert.deepEqual(outcomes(result), ['wrong reply: slot taken']);
});
test('a missing clean-up is found', async () => {
  const result = await graded('booking', change('booking', '  await refundDeposit(depositId);\n', ''));
  assert.deepEqual(outcomes(result), ['wrong calls: not confirmed']);
});
test('an exception that becomes a reply is hidden', async () => {
  const result = await graded('report', change('report', 'throw error;', "return SideEffect.of(() => 'ACCESS_DENIED' as const);"));
  assert.deepEqual([result.compiles, outcomes(result)], [true, ['hidden: other storage error', 'hidden: another error from putObject']]);
});
test('an exception that is replaced is found', async () => {
  const result = await graded('report', change('report', 'throw error;', "throw new Error('upload failed');"));
  assert.deepEqual(outcomes(result), ['changed error: other storage error', 'changed error: another error from putObject']);
});
test('the unchanged file of the plan task compiles and hides the new answer', async () => {
  const result = await graded('plan', read('tasks/plan/current.ts'));
  assert.deepEqual([result.compiles, outcomes(result)], [true, ['hidden: under review']]);
});
test('the wrong pipe is found', async () => {
  const names = ({ pipes }) => pipes.filter((p) => !p.right).map((p) => `${p.name} -> ${p.expected}`);
  const all = (task, before, after) => reference(task).replaceAll(before, after);
  assert.deepEqual(names(await graded('refund', all('refund', 'pipeAsyncSideEffect', 'pipeAsync'))), ['pipeAsync -> pipeAsyncSideEffect']);
  assert.deepEqual(names(await graded('contacts', all('contacts', 'pipeSideEffect', 'pipe'))), ['pipe -> pipeSideEffect', 'pipe -> pipeSideEffect']);
  const nested = `${reference('contacts')}\nexport const trimmed = pipeSideEffect((s: string) => s.trim(), (s) => s.length);\n`;
  assert.deepEqual(names(await graded('contacts', nested)), ['pipeSideEffect -> pipe']);
  const none = await graded('contacts', reference('contacts').replace(/pipeSideEffect/g, 'chain').replace('chain }', 'pipe }').concat('\nfunction chain(...steps: any[]): any { return steps; }\n'));
  assert.equal(none.rightPipes, false);
});
test('handling the result inside the pipe is found', async () => {
  const source = change('quote', 'export const quote', 'export const early = pipeAsyncSideEffect(checkWeight, async (p) => matchSideEffect(await askCarriers(p), { value: () => 1, effect: () => 2 }));\nexport const quote');
  assert.ok((await graded('quote', source)).pipes.some((p) => p.name === 'matchSideEffect' && !p.right));
});
test('casts are counted', async () => {
  const result = await graded('refund', change('refund', 'const code = failure.effect();', 'const code = failure.effect() as any;'));
  assert.equal(result.escapes.length, 2);
});
test('a loop without end, a forbidden import and a write are stopped', async () => {
  const with_ = (code) => graded('refund', change('refund', 'export async function', `${code}\nexport async function`));
  const target = resolve(import.meta.dirname, '.work/written.txt');
  const [loop, file, write, net] = await Promise.all([
    with_('while (Date.now()) {}'),
    with_("import 'node:fs';"),
    with_(`(globalThis as any).process.getBuiltinModule('node:fs').writeFileSync(${JSON.stringify(target)}, 'x');`),
    with_("if (typeof fetch === 'function' || Object.keys((globalThis as any).process.env).length > 0) throw new Error('open');"),
  ]);
  assert.equal(loop.failed, 'ETIMEDOUT');
  assert.match(file.failed, /imports node:fs/);
  assert.match(write.failed, /Access to this API has been restricted|ERR_ACCESS_DENIED/);
  assert.equal(existsSync(target), false);
  assert.equal(net.works, true, net.failed);
});
