// One typical mistake per task, planted in the reference solution: each one is a compile error.
//   node mistakes.mjs <folder>    writes two prompts per task, which ask for the repair:
//                                 <task>.no-guide and <task>.guide
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { grade } from './grade.mjs';
import { read, repairPrompt } from './prompt.mjs';

const plant = (task, ...changes) =>
  changes.reduce((source, [before, after]) => {
    if (!source.includes(before)) throw new Error(`${task}: no "${before}"`);
    return source.replaceAll(before, () => after);
  }, read('tasks', task, 'reference.ts'));

export const mistakes = {
  // An async pipe that does not know SideEffect.
  refund: () => plant('refund', ['pipeAsyncSideEffect', 'pipeAsync']),
  // The next step needs a value that this one drops.
  booking: () => plant('booking', ['return { holdId, depositId: answer.depositId };', 'return { holdId };']),
  // A sync pipe that does not know SideEffect.
  contacts: () => plant('contacts', ['pipeSideEffect', 'pipe']),
  // A sync pipe with an async step.
  quote: () => plant('quote', ['pipeAsyncSideEffect', 'pipeSideEffect']),
  // The table of replies has no entry for a new failure.
  plan: () => plant('plan', [', UNDER_REVIEW: 423', '']),
  // The result is returned without handling the failure.
  report: () => plant('report', ['matchSideEffect(await process(text), {\n    value: (key) => ({ status: 201, body: key }),\n    effect: (failure) => {\n      const code = failure.effect();\n      return { status: STATUS[code], body: code };\n    },\n  });', 'process(text);'], ['SideEffect, matchSideEffect, pipe', 'SideEffect, pipe']),
};

if (process.argv[1] === import.meta.filename) {
  for (const [task, make] of Object.entries(mistakes)) {
    const { errors } = await grade(task, make(), `mistake-${task}`);
    for (const withGuide of [false, true]) {
      const folder = resolve(process.argv[2], `${task}.${withGuide ? 'guide' : 'no-guide'}`);
      mkdirSync(folder, { recursive: true });
      writeFileSync(resolve(folder, 'prompt.md'), repairPrompt(task, make(), errors, withGuide));
    }
  }
}
