# One order workflow, four ways

Validate the order, check the stock, charge the card, send the receipt. The same workflow is
written with `try/catch`, [neverthrow](https://github.com/supermacro/neverthrow),
[Effect](https://github.com/Effect-TS/effect) and fp-pack.

```bash
npm install
npm test         # type check, then the same tests for all four versions
npm run measure  # the compiler errors and bundle sizes in the fp-pack README
```

| File | |
|---|---|
| `src/services.ts` | the outside world: plain async functions |
| `src/try-catch.ts`, `src/neverthrow.ts`, `src/effect.ts`, `src/fp-pack.ts` | `placeOrder` and `handle` |
| `src/throwing.ts` | the fp-pack version for callers that expect exceptions |
| `src/test.ts` | replies, which services run, and an unexpected exception |

- Every version uses the same failure codes and gives the same replies. An exception that
  no step expects, such as a mail server that is down, rejects the Promise in all of them.
- The neverthrow version chains with `andThen` and the Effect version uses `Effect.fn`, as
  their own documentation does. Effect recommends tagged error classes; plain codes keep
  the versions comparable and make the Effect version shorter.
- This folder is not part of the pnpm workspace, so the library itself does not install
  neverthrow or Effect. It uses the published fp-pack.
