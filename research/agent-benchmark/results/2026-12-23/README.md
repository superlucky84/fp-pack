# Agent check of 2026-12-23

fp-pack 0.17.2, TypeScript 5.9.3. Claude Sonnet 5.6 and Claude Haiku 5.5 as subagents of a Claude
Code session. Each agent read one prompt file and wrote one answer file, and called no other tool
for the work. The rules were committed before the answers.

| | Answers | Compile | Work | Right pipe |
|---|---|---|---|---|
| First answer, Sonnet, with the skill | 6 | 6 | 6 | 6 |
| First answer, Haiku, with the skill | 6 | 6 | 6 | 6 |
| Repair after one round of `tsc`, Haiku, with the skill | 6 | 6 | 6 | 6 |
| Repair after one round of `tsc`, Haiku, without the skill | 6 | 6 | 6 | 2 |

No answer has a cast, `any` or `@ts-ignore`. No failure is hidden and none escapes.

## What it shows

- With the skill, both models choose the pipe of the decision table, also in the synchronous task
  and where failures are collected or retried.
- With the skill, one round of compiler output is enough for six typical mistakes.
- Without the skill, the repairs work, but four of six drop fp-pack and write plain `async` code.
  That prompt did not ask to keep fp-pack. In three of the four, the file had the wrong pipe and a
  lambda without a parameter type. Such a lambda hides the `PipeError` text ("Step 2 receives a
  SideEffect. Use pipeAsyncSideEffect"; `AX-DC-3` in `DESIGN.md`), so nothing in the output named
  the right pipe. The fourth returned the result without handling the failure.

## What changed

The skill told the reader of an error without `PipeError` to fix the step or to convert the value.
For the wrong pipe that is the wrong advice. It now says which pipe to use when the received type
is a `SideEffect<...>` or a `Promise<...>`. The answers above were written with the skill of
0.17.2, before this change.

Not changed: the messages themselves.

## Limits

- One answer per cell. Six of six still allows a true rate of about 60 %.
- The tasks were too easy to separate the two models. They say nothing about long pipelines or
  large projects.
- The mistakes were planted, not made by an agent.
- One company's models, inside Claude Code. No other style was tested, so this is no comparison.
