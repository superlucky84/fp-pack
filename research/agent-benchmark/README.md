# Agent check

Coding agents write six small workflows with fp-pack and its shipped skill
(`node_modules/fp-pack/dist/skills/fp-pack/SKILL.md`). A program grades the answers.

| Task | What it needs |
|---|---|
| `refund` | five expected failures, a check that needs an earlier value |
| `booking` | clean-up before a failure is reported |
| `contacts` | synchronous code; every bad row is reported, not only the first |
| `quote` | retry only one kind of failure, then a second provider |
| `plan` | existing code after a service has gained a new answer |
| `report` | an SDK that throws; only some errors are expected failures |

```bash
npm install
npm test                     # the grader: references pass, planted mistakes are found
npm run prompts -- <folder>  # writes one prompt.md per task
npm run repairs -- <folder>  # prompts for a file with one planted mistake and its tsc output,
                             # with and without the skill
npm run grade -- <folder>    # grades <folder>/<task>.<anything>/solution.ts
```

## What the grader reports

- **compiles**: no error from TypeScript 5.9 in `strict` mode.
- **works**: every case gives the right reply and calls the right services in the right order. The
  cases make each service fail or throw. A wrong case is one of
  - `hidden`: a failure gives a success reply, or an exception gives any reply;
  - `escaped`: an expected failure rejects or throws;
  - `changed error`: an exception arrives, but not the same one;
  - `wrong reply`: another status or body; `wrong calls`: another service, or another order.
- **pipes**: every pipe call is the one in the decision table of the skill. The grader asks the
  type checker what the steps return. `matchSideEffect` and `runPipeResult` inside a pipe are wrong.
- **casts** (`as`, `!`, `any`, `@ts-ignore`) and **lines** to review: formatted, without comments
  and blank lines.

The answer runs in its own process for at most 10 seconds, without environment variables and write
access. It can load only `fp-pack`, `fp-pack/stream` and `./services.ts`, so it has no network. This
stops accidents. It does not stop an answer that sets out to fool the grader.

Results: [2026-12-23](results/2026-12-23/README.md).

The check says how well agents follow the skill. It does not compare fp-pack with other styles; the
plan for that is in `DESIGN.md` ("Agent benchmark design").
