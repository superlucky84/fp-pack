# MANUAL TEST CHECKLIST — Inference Usability

## Type guards in `takeWhile` of arrays — 2026-12-25

| ID | Check | Pass criterion |
|---|---|---|
| TW-MT-1 | In an editor, hover `post` and the result in `pipe(posts, takeWhile(complement(isNil)), map((post) => post.id))` for `posts: (Post \| null)[]` | `post` is a `Post` and the result `string[]`, without a helper type |

## Predicates from other calls — 2026-12-25

| ID | Check | Pass criterion |
|---|---|---|
| PC-MT-1 | In an editor, write `pipe(posts, when(some((p) => p), map((p) => p.title)))`, then type a `.` behind `=> p` in `some` and look at the suggestions (as long as `when` has only its first argument there are none, as before); hover both `p` and the result in `pipe(posts, when(some((p) => p.done), map((p) => p.title)))` | The properties of a `Post` are suggested; `p` is a `Post` and the result `string[] \| Post[]`, without a helper type |
| PC-MT-2 | Read the new section on the page of `when`, English and Korean, on desktop and phone | The text reads naturally and the code is readable |

## `guard` and `cond` checks — 2026-12-24

| ID | Check | Pass criterion |
|---|---|---|
| GC-MT-1 | In an editor, hover the callback parameters in `pipe(post, cond([[isNil, () => 'none'], [() => true, (p) => p.title]]))` and the result of `guard(complement(isNil), 'anon')` in a pipe | `p` is a `Post`, the result is `string`, without a helper type |
| GC-MT-2 | Read the new sections on the pages of `guard` and `cond`, English and Korean, on desktop and phone | The text reads naturally and the code is readable |

## `complement` checks — 2026-12-24

| ID | Check | Pass criterion |
|---|---|---|
| CPL-MT-1 | In an editor, hover the callback parameter after `filter(complement(isNil))` and in `when(complement(isNil), (v) => ...)`, and a saved `complement(isNil)` | `Post` without `null` or a helper type, and `<V>(value: V) => value is V & {}` |
| CPL-MT-2 | Read the section "Keep the Type" on the page of `complement`, English and Korean, on desktop and phone | The text reads naturally and the code is readable |

## Predicate checks — 2026-12-23

| ID | Check | Pass criterion |
|---|---|---|
| PRED-MT-1 | In an editor, hover the parameter of the step after `when(isNil, () => SideEffect.of(...))` and of the callback in `unless(isNil, (v) => ...)` | Both show the plain type, for example `Post`, without `any`, `NoInfer` or a helper type |
| PRED-MT-2 | Build a project that uses these predicates with 0.17.4 and then with this branch | Every new error is a real mistake or listed in the CHANGELOG |

Checked on 2026-12-24 with the language service of TS 5.9.3, not in an editor. PRED-MT-1: both show
`Post`. Only inside a function with a type parameter the hover is longer:
`Received<First<"pipe", T | null> & {}, "pipe">` in the callback, and
`Received<SideEffect<number> | (First<"pipeSideEffect", T | null> & {}), "pipeSideEffect">` in the next step.
PRED-MT-2 is open: the code in this repository that uses fp-pack does not use these predicates.

## Pull request checks — 2026-12-24

| ID | Check | Pass criterion |
|---|---|---|
| CI-MT-1 | Settings → Branches (or Rules) → require the status check `check` for main | A pull request with a failing check cannot be merged |

## Declaration file checks — 2026-12-23

| ID | Check | Pass criterion |
|---|---|---|
| DECL-MT-1 | In an editor, type `First`, `Step` and `Head` in a project that uses fp-pack | Completion offers nothing from fp-pack with exactly that name |
| DECL-MT-2 | Hover a call of `curry` with six arguments and a call of `mergeDeep` | The type is as readable as in 0.17.3 |

Checked on 2026-12-23 with the language service of TS 5.9.3, not in an editor. DECL-MT-1: no exact
name; `PipeFirst` and other names that contain the word are offered. DECL-MT-2: `curry` shows
`CurryVariadic<[a: number, ...], string>` instead of a long conditional type, `mergeDeep` with both
arguments shows the same as before, and with one argument it shows `DeepMergeRight<...>`.

## Agent benchmark checks — 2026-12-23 (on hold)

| ID | Check | Pass criterion |
|---|---|---|
| BENCH-MT-1 | Before the full run, read the six specifications and one prompt per style | Nothing in them helps one style more than another |
| BENCH-MT-2 | Before publishing, read ten answers from each style next to their grades | You agree with every grade; a wrong grade is fixed in the grader and all answers are graded again |
| BENCH-MT-3 | After the paid runs, compare the spending pages of the API accounts with the report | The amounts agree within 10% |

## Error pipeline comparison checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| CMP-MT-1 | README on GitHub and on npm | Table, folded versions and links to `examples/order-workflow` work |
| CMP-MT-2 | Home page EN and KO, desktop and phone, dark mode | Code, table and folded versions are readable; the text reads naturally |

## Release 0.22.0 checks — 2026-12-25

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-22 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.22.0 with provenance; tag `fp-pack@0.22.0` exists |
| REL-MT-23 | In a new project install 0.22.0 and hover `post` and `readyIds` in the README example "Upgrading to 0.22.0" | `Post` and `string[]`, without `null` |

## Release 0.21.0 checks — 2026-12-25

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-20 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.21.0 with provenance; tag `fp-pack@0.21.0` exists |
| REL-MT-21 | In a new project install 0.21.0 and hover `post` and `open` in the README example "Upgrading to 0.21.0" | `Post` and `Post[]`, without `unknown` |

REL-MT-20 passed on 2026-12-25: npm shows 0.21.0 with provenance, its files are those of the package that was
checked before the release, and the tag and the GitHub release exist.

## Release 0.20.0 checks — 2026-12-25

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-18 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.20.0 with provenance; tag `fp-pack@0.20.0` exists |
| REL-MT-19 | In a new project install 0.20.0 and hover `name` and `p` in the README example "Upgrading to 0.20.0" | `string` and `{ title: string }`, without `null` |

REL-MT-18 passed on 2026-12-25: npm shows 0.20.0 with provenance, its files are those of the package that was
checked before the release, and the tag and the GitHub release exist.

## Release 0.19.0 checks — 2026-12-24

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-16 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.19.0 with provenance; tag `fp-pack@0.19.0` exists |
| REL-MT-17 | In a new project install 0.19.0 and hover `post` in the README example "Upgrading to 0.19.0" | `{ title: string }`, without `null` |

REL-MT-16 passed on 2026-12-24: npm shows 0.19.0 with provenance, its files are those of the package that was
checked before the release, and the tag and the GitHub release exist.

## Release 0.18.0 checks — 2026-12-24

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-14 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.18.0 with provenance; tag `fp-pack@0.18.0` exists |
| REL-MT-15 | In a new project install 0.18.0 and hover `found` in the README example "Upgrading to 0.18.0" | `{ title: string }`, not `any` |

REL-MT-14 passed on 2026-12-24: npm shows 0.18.0 with provenance, its files are those of the package that was
checked before the release, and the tag and the GitHub release exist.

## Release 0.17.4 checks — 2026-12-23

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-12 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.17.4 with provenance; tag `fp-pack@0.17.4` exists |
| REL-MT-13 | In a new project with `declaration: true`, install 0.17.4 and export `<T extends { id: number }>(item: T) => pipe(item, (v) => v.id)` | `tsc` writes the declaration file without an error |

## Release 0.17.3 checks — 2026-12-23

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-10 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.17.3 with provenance; tag `fp-pack@0.17.3` exists |
| REL-MT-11 | README on npm | The comparison table and the links to `examples/order-workflow` work (CMP-MT-1) |

## Release 0.17.2 checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| NEST-MT-1 | After merge: Actions → Release to npm → Run workflow on main | npm shows 0.17.2 with provenance; tag `fp-pack@0.17.2` exists |
| NEST-MT-2 | In an editor, save a `pipeSideEffect` that can fail, use it as a step of another one and hover the result | The result lists the failures of both |

## Release 0.17.1 checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| NODE-MT-1 | Released as part of 0.17.2 (NEST-MT-1) | — |
| NODE-MT-2 | Install 0.17.2 in a Node project with `"module": "NodeNext"` and import `pipe` | No "has no exported member" error; hovering `pipe` shows its type |

## Release 0.17.0 checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-8 | After merge: Actions → Release to npm → Run workflow on main, first with dry run, then without | npm shows 0.17.0 with provenance; tag `fp-pack@0.17.0` exists |
| REL-MT-9 | Install 0.17.0 in a project and break one pipeline | The error starts at the failing step |

## Golden path checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| GP-MT-1 | Pipe Choice Guide, Guide section 3 and SideEffect Guide, EN and KO, on desktop and phone width | The same three rows; table and code box fit; the text reads naturally |
| GP-MT-2 | Ask an agent that uses the skill for a sync validator, an async loader that cannot fail and an async workflow that can | `pipeSideEffect`, `pipeAsyncSideEffect`, `pipeAsyncSideEffect`; no `pipeAsync` |

## Pipe diagnostics checks — 2026-12-22

| ID | Check | Pass criterion |
|---|---|---|
| AX-MT-1 | In an editor on TS 5.9 and TS 7.0, the two failing examples of the Pipe Choice Guide | The squiggle is on `toUpper` / `greet` only; the second message contains `Step 2 receives a Promise. Use pipeAsyncSideEffect` |
| AX-MT-2 | Replace `pipe` with `pipeAsyncSideEffect` in the second example | No error; hover shows `Promise<string>` |
| AX-MT-3 | `pipe(JSON.parse(text), (id: string) => id.length, (n) => n + 1)` | No error; `n` hovers as `number` |
| AX-MT-4 | Pipe Choice Guide page, EN and KO | The error example fits its code box and reads naturally |
| AX-MT-5 | `await runPipeResult(pipeAsyncSideEffect(1, async (n) => SideEffect.of(() => 'FAILED')))` in an editor and at runtime | Hover shows `string`; the value is `'FAILED'` |
| AX-MT-6 | `isSideEffect(pipeAsyncSideEffect(...))` without `await`, where a step can fail | The error says `Await the pipeline before isSideEffect` |

## Pre-release review fix checks — 2026-11-07

| ID | Check | Pass criterion |
|---|---|---|
| RF-MT-3 | In an editor, `pipe(order, ifElse(o => o.total > 100, o => ({ ...o, d: 1 }), o => ({ ...o, d: 0 })))` | No error; hover on the false branch's `o` shows the order type |
| RF-MT-4 | Open the IfElse, TypeUsage and stream append/prepend/map/filter/flatMap docs pages (EN/KO) | Examples read naturally in the 0.16 forms |
| RF-MT-5 | Hover README's `processLargeDataset` in an editor | `(a: InputFor<number>) => Promise<number[]>` |
| RF-MT-6 | `pipe(n, when(x => x > 0, tap(() => log())))` in an editor | Result hovers as `number`, no error |

## Release 0.16.0 checks — 2026-11-07

| ID | Check | Pass criterion |
|---|---|---|
| REL-MT-1 | npmjs.com → fp-pack → Settings → Trusted publishing: GitHub Actions, owner `superlucky84`, repository `fp-pack`, workflow `release.yml` | Publisher saved (or an `NPM_TOKEN` repository secret instead) |
| REL-MT-2 | After merge: Actions → Release to npm → Run workflow on main with dry run checked | All steps green; log shows the 0.16.0 dry-run tarball |
| REL-MT-3 | Run again without dry run | npm shows 0.16.0 with provenance; tag `fp-pack@0.16.0` exists |
| REL-MT-4 | Run once more | Ends with "already on npm"; nothing published |
| REL-MT-5 | Run from another branch | Fails at the main-branch step |
| REL-MT-6 | Merge PR #8; Actions → Deploy docs runs on main | gh-pages gets a `docs: deploy` commit; playground and curryN pages are live |
| REL-MT-7 | Settings → Pages still serves the gh-pages branch | Site updates within a few minutes of the deploy commit |

## Combined-branch review fix checks — 2026-10-23

| ID | Check | Pass criterion |
|---|---|---|
| RF-MT-1 | `pipe(zip(slowSource, failingSource), toArray)` in an app | Error appears at once, not after the slow source; the slow source's `finally` still runs |
| RF-MT-2 | Open `/compose` docs | Type Signature lists right-to-left overloads, no `any` catch-all |

## Interactive playground checks — 2026-10-23

| ID | Check | Pass criterion |
|---|---|---|
| PG-MT-1 | Open EN/KO playground, sidebar/search, return to docs | Correct route/language and full-width layout |
| PG-MT-2 | Change curryN presets, grouped/default/undefined/rest/reuse/zero | Real results and stages match independently expected values |
| PG-MT-3 | Order filters, optional profile, merge/evolve changes | Results update; input remains unchanged; empty/missing cases work |
| PG-MT-4 | Sync/async streams and early zip termination | Correct sequence, mapped-count trace and both cleanup markers |
| PG-MT-5 | Valid/blocked effect pipeline | Early exit prevents later steps; handled output is visible |
| PG-MT-6 | Edit TypeScript and check valid/invalid presets | Genuine inferred variable types and line diagnostics; no code execution |
| PG-MT-7 | Run all cases, random challenge, reset, switch while async pending | Repeatable results, no stale output, useful busy/error recovery |
| PG-MT-8 | Narrow viewport and keyboard navigation | No page overflow, labeled controls, visible focus, readable results |
| PG-MT-9 | Open deployed private demo | Default Korean playground, assets/worker load and presets work |

Status: automated scenario/compiler coverage passed (53 new tests); full suite
467 tests/167 files, source/docs types, lint, standard/standalone builds and
installed-package TS 5.9 consumer passed. Chromium against development and
production builds verified desktop 1440x1000/mobile 390x844: 21 batch checks,
worker positive/negative examples, edited code, async supersession, language/docs
navigation and optional-argument controls; no unexpected console/page errors or
horizontal overflow. Extended production browser checks passed order/profile/gate
controls, zip cleanup, curry reuse/zero, random/reset, a 320px viewport and an
intentionally blocked worker request followed by successful retry.

PG-MT-9 deployment to the owner-private demo host succeeded. The artifact defaults
to the Korean playground, has root-relative assets and correct metadata.
Authenticated interaction on the remote host remains owner sign-off. The same
application/worker was exercised locally in a production build.

## curryN checks — 2026-10-23

| ID | Check | Pass criterion |
|---|---|---|
| CN-MT-1 | Default and optional parameters, count 1 vs 2 | Execution follows chosen count; no added result generic/cast |
| CN-MT-2 | Required prefix plus rest and grouped final call | Correct argument order and return type; invalid rest values rejected |
| CN-MT-3 | Reuse partials, call an empty stage, pass undefined | Partials stay independent; empty call waits; defaults apply to undefined |
| CN-MT-4 | Count 0/32 and invalid count/argument values | No eager zero execution; correct upper-bound typing and clear errors |
| CN-MT-5 | Callback parameters, literal/Promise results and pipes | IDE types agree with source and installed-consumer regressions |
| CN-MT-6 | EN/KO curryN navigation and examples | Sidebar/search/route discover the page; rendered examples follow contract |

Status: implementation and automated coverage complete. Source types and all
414 runtime tests pass. Installed ESM/CJS execution and declaration emission on
TS 5.9.3 / 6.0.3 / 7.0.2 pass, including the new curryN corpus and 59 documentation
snippets (nine new curryN snippets). Library/declaration build and docs lint/build
pass. Route/sidebar/search registrations include both language pages.
Interactive editor/browser inspection remains unsigned and is separate from the
compiler/runtime evidence.

## Active checks — 2026-10-22

Use the installed package in an editor, with its workspace TypeScript selected.
Automation verifies types/runtime separately; do not mark IDE checks as performed
based solely on compiler results. See REQUIREMENTS IU-* and DESIGN IU-DC-*.

| ID | Check | Pass criterion |
|---|---|---|
| IU-MT-1 | Pipe an object through evolve changing number to string | Callback input is number, result property string; downstream numeric operation is rejected |
| IU-MT-2 | Merge conflicting property types and nested records | Output matches the right-hand runtime value, not an impossible intersection |
| IU-MT-3 | Read required/optional props; pick/omit optional keys | No added hints; exact optionality is retained |
| IU-MT-4 | Nullable arrays through getOrElse([]) and map | Element callback is the input model, with no never[] or corrective cast |
| IU-MT-5 | Path and flattenDeep inference | Hover comes from source/path; false expected output types are rejected |
| IU-MT-6 | Use readonly arrays and inferred type guards | Nonmutating operations accept input; narrowed values flow to next step |
| IU-MT-7 | Save stream.take(2), then use with sync/async sources | Both modes retain element type and correct iterator protocol |
| IU-MT-8 | Async predicate over toAsync([1,2,3]) | Result is [2,3]; invalid sync/async mixtures fail clearly |
| IU-MT-9 | Compose incompatible functions and use generic single pipe | Incompatible chain is rejected; supported generic relationship retained |
| IU-MT-10 | Curried branches and SideEffect matching | Inferred result union survives; no unknown at the handling boundary |
| IU-MT-11 | Read migration examples in README and EN/KO docs | Contracts and examples agree with installed declarations and runtime |

Status: implementation and automated coverage complete. Interactive editor hover
inspection and browser sign-off remain pending; they are not implied by compiler
or build success.

Hardening automation also checks optional transformer tables, enumerable symbols,
Promise-valued sync elements versus awaited async elements, and accumulator modes.

Automated evidence (2026-10-22, `feat/inference-usability`): 403/403 runtime tests
in 164 files; source types and generated-signature check; library/declaration
build; installed ESM/CJS execution; installed new type corpus plus 50 README/EN/KO
examples and declaration emission on TypeScript 5.9.3 / 6.0.3 / 7.0.2 with
exactOptionalPropertyTypes; docs lint/build; `git diff --check`. IU-MT-1–11 have
matching automated evidence; the interactive parts remain unsigned.

## Historical checks — Pipe Soundness Release (0.15.0)

Run these in a fresh consumer project that installs the packed tarball (`npm pack`), in VS Code, once with TS 5.9 and once with TS 7.0 (select the workspace TS version).
Pass = every row behaves as described. Any deviation fails the release.

| ID | Check | Steps | Pass criteria |
|----|-------|-------|---------------|
| MT-1 | Issue #5 reproduction | `const fn1 = (id: number) => id; const fn2 = (s: string) => s; pipe(1, fn1, fn2);` and the same with `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect`, `pipeSideEffectStrict` | Red squiggle on every call. Nothing resolves to `never` or `any` on hover |
| MT-2 | Error readability (data-first) | Hover or read the error for MT-1 `pipe` | Since 2026-12-22: the squiggle is on `fn2` and the message says `Type 'number' is not assignable to type 'string'` (before: `PipeError<number, string>`) |
| MT-3 | Error readability (function-first) | `pipe(fn1, fn2)` | It errors. The message text matches whatever DC-3 decided |
| MT-4 | Inline DX unchanged | `pipe(1, x => x + 1, x => \`${x}\`, s => s.length)` | No error. Every lambda param hover shows the concrete type. The result is `number` |
| MT-5 | Inline → predefined | `pipe(1, x => x.toString(), (s: string) => s.length)` | No error. The result is `number` |
| MT-6 | Subtype input (former bug) | `pipe({ a: 1, b: 2 }, (o: { a: number }) => o.a)` | No error. The result is `number` (it was `never` in 0.14) |
| MT-7 | Curried utils | `pipe([1, 2, 3], map(x => x * 2), filter(x => x > 2), sortBy(x => -x))` | No error. `x` hovers show `number`. The result is `number[]` |
| MT-8 | 11+ steps | An 11-step valid chain, then the same chain with one mismatched step | Valid: correct result type. Mismatched: error |
| MT-9 | Deprecated aliases | `pipeStrict(1, fn1, fn2)`, and `pipeStrict` on a valid chain | Same behavior as `pipe`. The IDE shows strikethrough with the `@deprecated` note |
| MT-10 | SideEffect precision | `pipeSideEffect` with two steps returning different `SideEffect.of(() => 'A' as const)` / `'B'`, and one with no effect-returning step | The first hover shows `T \| SideEffect<'A' \| 'B'>`; the effect-free one shows plain `T` |
| MT-11 | `pipeWithDeps` | `pipeWithDeps(pipe)`, `pipeWithDeps(pipeSideEffect)`, `pipeWithDeps(pipeAsyncSideEffectStrict)` with a deps-using step | Each returns the documented curried `(deps) => …` shape. Deps are intersected |
| MT-12 | Runtime unchanged | Run the README examples in Node (ESM and the UMD build) | Same outputs as 0.14.0. `Object.keys(pipe)` is empty (brands are non-enumerable) |
| MT-13 | `fp-pack/stream` entry | Import from `fp-pack/stream` and type-check a pipe using stream utils | No new errors |
| MT-14 | Docs site | `pnpm docs:dev`. Open the Pipe Choice Guide, pipe, pipeStrict, and pipeAsync pages (EN/KO) | The guidance matches the new model. No dead links |
| MT-15 | Function-first + generic helper | `pipe(double, tap((x) => x.toFixed()), addTen)` and `pipe(zip(timestamps(), events()), filter(([e]) => e.type === 'click'), toArray)` | No error. `x` hovers as `number`, `e` as the event type |
| MT-16 | `any` input | `pipe(anyValue, (v) => v.length as number)` | Result is `number`, not a function type |
| MT-17 | Generic-first function-first (migration) | `pipe(uniq, sort(...))` | Reports an error. The CHANGELOG fix (`(values: string[]) => pipe(values, uniq, …)`) compiles |

Sign-off: ______ (date / TS versions tested / commit SHA)

Inference-first follow-up gates (2026-10-02):

- [ ] Long unannotated chains retain concrete parameter/result hovers. Insert an incompatible operation late in the chain and verify it errors. Exercise the documented contextual-inference boundary and fallback separately.
- [ ] `pipeWithDeps` propagates unannotated value parameters through mixed sync/async steps and infers the intersection of declared dependency contracts.
- [ ] Replacing any Strict alias with its default variant preserves both accepted and rejected wrapper examples, including `from()`.
- [ ] Optional/default first parameters can still be omitted in short and long pipelines.
- [ ] No positive example needs a new assertion or redundant annotation merely to satisfy the redesigned signatures.

Automated evidence (working tree after `a00dcd7`): type regressions and packed-consumer declaration emission pass on TS 5.9.3 / 6.0.3 / 7.0.2; 388 runtime tests pass; ten updated EN/KO wrapper snippets compile against the tarball. IDE hover inspection and interactive release sign-off above remain manual.

Publication preparation checks:

- [x] `npm publish --dry-run` runs the release checks and builds version 0.15.0 without uploading it.
- [x] The installed tarball includes CHANGELOG.md and skills/addons labeled with the package version; type-test declaration fixtures are excluded.
- [x] Both `fp-pack` and `fp-pack/stream` work through ESM imports and CommonJS `require()`; browser UMD files remain present.
- [x] README and EN/KO migration guidance describe the same four pipes, deprecated aliases, effect precision and contextual inference boundary.

Publication evidence (2026-10-02): full hook dry run passed; 388/388 runtime tests, library/declaration build and docs lint/build passed. Installed 0.15.0 consumer checks passed on TS 5.9.3 / 6.0.3 / 7.0.2; eleven README/EN/KO snippets compiled against that tarball. Interactive IDE checks above have not been signed off by this automated run.
