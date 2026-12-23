# Agent check of 2026-12-23

fp-pack 0.17.2, TypeScript 5.9.3. Claude Sonnet 5.6 and Claude Haiku 5.5 as subagents of a Claude
Code session. Each agent read one prompt file, wrote one answer file and reported that it was done;
it used no other tool, except that one agent looked up the tool for that report. The rules were
committed before the answers.

| | Answers | Compile | Work | Right pipe | Right pipe, where the agent had to choose |
|---|---|---|---|---|---|
| First answer, Sonnet, with the skill | 6 | 6 | 6 | 6 | 5 of 5 |
| First answer, Haiku, with the skill | 6 | 6 | 6 | 6 | 5 of 5 |
| Repair after one round of `tsc`, Haiku, with the skill | 6 | 6 | 6 | 6 | 3 of 3 |
| Repair after one round of `tsc`, Haiku, without the skill | 6 | 6 | 6 | 2 | 0 of 3 |

The last column leaves out the prompts whose code already had the right pipe: `plan` in all rows,
and `booking` and `report` in the repairs.

No answer has a cast, `any` or `@ts-ignore`. No failure is hidden and none escapes.

## What it shows

- With the skill, both models choose the pipe of the decision table, also in the synchronous task
  and where failures are collected or retried.
- With the skill, one round of compiler output is enough for six typical mistakes.
- Without the skill, the repairs work, but four of six drop fp-pack and write plain `async` code.
  In three of the four, the file had the wrong pipe and a lambda without a parameter type. Such a
  lambda hides the `PipeError` text ("Step 2 receives a SideEffect. Use pipeAsyncSideEffect";
  `AX-DC-3` in `DESIGN.md`), so nothing in the output named the right pipe. The fourth returned the
  result without handling the failure.

## What it does not show

- **That the skill alone makes the difference in the repairs.** The prompt with the skill also said
  that the project uses fp-pack for its workflows. The other one did not ask to keep fp-pack.
- **That a visible `PipeError` text would have kept fp-pack.** No repair was tried with it.

## What changed

The skill told the reader of an error without `PipeError` to fix the step or to convert the value.
For the wrong pipe that is the wrong advice. It now tells a `SideEffect<...>` or `Promise<...>` in a
step, where the pipe has to change, from the same types on the result of a pipe, where the result
has to be handled. A test of the library keeps the quoted messages true. The answers above were
written with the skill of 0.17.2, before this change; no agent has used the new text yet.

Not changed: the messages themselves.

The review of the pull request found three faults in the grader: it took a function of the answer
for a pipe of fp-pack when the repository folder had that name, it refused to let `booking` release
the slot after an exception, and it did not stop every way to load another module. They are fixed.
All 24 answers have the same grades as before.

## Limits

- One answer per cell. Six of six still allows a true rate of about 60 %.
- The tasks were too easy to separate the two models. They say nothing about long pipelines or
  large projects.
- The mistakes were planted, not made by an agent.
- One company's models, inside Claude Code. No other style was tested, so this is no comparison.
