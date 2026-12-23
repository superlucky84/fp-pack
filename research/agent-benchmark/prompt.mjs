// Builds the prompt of a task: specification, declarations of the services, shipped skill.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';

const here = import.meta.dirname;
export const TASKS = ['refund', 'booking', 'contacts', 'quote', 'plan', 'report'];
export const read = (...parts) => readFileSync(resolve(here, ...parts), 'utf8');

function declarationsOf(task) {
  const services = ts.transpileDeclaration(read('tasks', task, 'services.ts'), {
    fileName: 'services.ts',
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  return services.outputText.replace(/^import .*\n/gm, '').trim();
}

export function prompt(task) {
  const current = task === 'plan' ? read('tasks', task, 'current.ts').trim() : '';
  const spec = read('tasks', task, 'spec.md').replace('{{current}}', () => current).trim();
  const { version } = JSON.parse(read('node_modules/fp-pack/package.json'));
  return `# Your task

Write one TypeScript file, \`solution.ts\`. It belongs to a project that uses fp-pack ${version} for
its workflows. Write it with fp-pack and follow the guide at the end.

- It must compile with TypeScript 5.9 in \`strict\` mode as an ES module for Node 22.
- Import only from \`fp-pack\`, \`fp-pack/stream\` and \`./services.ts\` (with the extension).

## Specification

${spec}

## services.ts

This file exists. Do not change it. These are its declarations:

\`\`\`ts
${declarationsOf(task)}
\`\`\`
${guide()}`;
}

const guide = () => `
## Guide of fp-pack

${read('node_modules/fp-pack/dist/skills/fp-pack/SKILL.md').trim()}
`;

/** Asks for a repair with the compiler output, with or without the guide. No hint at the mistake. */
export function repairPrompt(task, source, errors, withGuide = false) {
  const spec = read('tasks', task, 'spec.md').split('This is the current')[0].trim();
  return `# Your task

\`solution.ts\` does not compile. Write it again so that it compiles with TypeScript 5.9 in \`strict\` mode
and does what the specification says. Import only from \`fp-pack\`, \`fp-pack/stream\` and
\`./services.ts\`.${withGuide ? '\nThe project uses fp-pack for its workflows: follow the guide at the end.' : ''}

## Output of tsc

\`\`\`
${errors.join('\n')}
\`\`\`

## solution.ts

\`\`\`ts
${source.trim()}
\`\`\`

## Specification

${spec}

## services.ts

Do not change this file. These are its declarations:

\`\`\`ts
${declarationsOf(task)}
\`\`\`
${withGuide ? guide() : ''}`;
}

if (process.argv[1] === import.meta.filename) {
  const out = resolve(process.argv[2] ?? '.work/prompts');
  for (const task of TASKS) {
    mkdirSync(resolve(out, task), { recursive: true });
    writeFileSync(resolve(out, task, 'prompt.md'), prompt(task));
  }
  console.log(`${TASKS.length} prompts in ${out}`);
}
