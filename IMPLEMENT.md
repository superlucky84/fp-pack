# IMPLEMENT — Inference Usability

## 0.24.0 — second group of #48

The packed consumer reuses `predicate-calls.type-test.ts` for union arrays, saved generic mappers,
generic predicates, named callbacks, nested transforms and diagnostic locations. The generic guard
and promise cases also run in `guard-cond.type-test.ts`, `complement.type-test.ts` and `predicates.type-test.ts`.
Keep the negative tests for unsupported inline guards in `cond` alongside the named-guard examples.

## 0.23.0 — first group of #48

- #46 uses the Node 24 version of pnpm setup in all three workflows. The pnpm version stays at 10.
- #41 gives both branded side-effect pipes exported type names. The packed consumer exports the async pipe
  and a pair of pipes, then calls them through the emitted declarations. Both exports have the DECL-05 size limit.
- #29 resolves the GC-DC-7 follow-up below. The extra branch that retains `{}` uses `NoInfer` so a contextual
  result such as `const name: string = pipe(nickname, when(isNil, () => 'anonymous'))` still accepts nullable input.
- #31 covers both saved calls and misspelled property access in `predicate-calls.type-test.ts` and
  `guard-cond.type-test.ts`.
- #32 and #33 cover direct calls, pipes and generic array guards in `takeWhile.type-test.ts` and
  `complement.type-test.ts`.
- #42 documents the inference guarantees for strict TypeScript and the limitations of relaxed settings in README.

## Feature — `takeWhile` of arrays reads a type guard (2026-12-25)

Branch `feat/take-while-type-guard`, from main after 0.21.0 (`aa17465`).

### TW Phase 1 — Types: done

Refs: TW-01, TW-02, TW-03, TW-04, TW-DC-1, TW-DC-2, TW-DC-3

Entry: main passes `release:check` (588 tests).

- [x] The two signatures for type guards in front, as in `filter`.
- [x] `takeWhile.type-test.ts`: guards in every form, guards for more than the value next to the results of `filter`,
  functions with a type parameter, plain predicates, wrong uses, the known limits.
- [x] A test that runs: `takeWhile` stops at the first element that the guard rejects.

Exit: in `pipe(posts, takeWhile(complement(isNil)), map((post) => post.id))` `post` is a `Post`; existing type tests pass
without a change.

Files:
- `src/implement/array/takeWhile.test.ts` (modified)
- `src/implement/array/takeWhile.ts` (modified)
- `src/implement/array/takeWhile.type-test.ts` (added)

### TW Phase 2 — Test hardening: done

Refs: TW-02, TW-03, TW-04, TW-DC-1, TW-DC-4

Entry: phase 1 passes the type tests.

- [x] Generated calls: 23 kinds of values, 41 predicates, 30 forms and places. Each with the `takeWhile` of 0.21.0, with
  the new one, and with `filter`.
- [x] The same with `strict`, `strictNullChecks` and `strictFunctionTypes` off.
- [x] Deliberate changes to the new types, the cost, and the messages for wrong calls.

Exit: every call has the type and the errors of `filter`.

Evidence: in all 24,540 calls the result and the errors are those of `filter`, and in 3,500 calls for each of the three
loose settings. Compared with 0.21.0, 72 errors are gone and 610 are new, in three groups:

- 301 put a removed value back into the array;
- 171 have a guard that is never true for the value and use the result as a list of values;
- 138 are functions with a type parameter that declare a `T[]` and have a guard for another type.

In 52 calls an `any` is gone. 108 have a new one, each with `Array.isArray` (known limits). The type tests noticed all of
eight deliberate changes. A file with 1,000 calls goes from 102,900 to 107,400 type instantiations. Eleven wrong calls
give 14 messages, as in 0.21.0. Four of them are longer, as in `filter`: they start with "No overload matches this call".

Files: none

### TW Phase 3 — Integration test and documents: done

Refs: TW-05, TW-MT-1

Entry: phase 2 is done.

- [x] The new type tests in the packed consumer, and three exports with `takeWhile` in the declaration files.
- [x] CHANGELOG. The documentation has no page for `takeWhile` of arrays.
- [x] Records of the 0.21.0 release.

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass; the built JavaScript is that of 0.21.0.

Evidence: vitest 589 passed; types, build, docs lint and docs build passed; the packed check passed on TS 5.9.3, 6.0.3
and 7.0.2 with 87 documentation examples. No JavaScript file differs from the published 0.21.0, and of the declarations
only those of `takeWhile`.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `scripts/check-packed-pipe.mjs` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)

### TW Phase 4 — Findings of the review: done

Refs: TW-04, TW-DC-2, TW-DC-4

Entry: the review of `3bd5a8f` found no defect in the types and three gaps in the documents.

- [x] New errors that the CHANGELOG did not name: the array is joined with the whole list or searched for one of its
  elements. With type tests for the errors and for what to write instead.
- [x] The reason for the copied signatures. The declarations of `takeWhile` have a name from another file already.
- [x] What the look at the messages for wrong calls gave (phase 2).

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass. The types and the code are those of phase 1.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `src/implement/array/takeWhile.type-test.ts` (modified)

### TW Phase 5 — Documentation pages and dead links: done

Refs: TW-06, TW-DC-5

Entry: the pages of `take` and `drop` link to a page for `takeWhile` that does not exist. The site shows the home page
for an unknown address, so nothing reported it.

- [x] Every link of the site compared with its routes: 14 addresses without a page, in English and Korean pages.
- [x] Pages for `takeWhile`, `dropWhile`, `flatten` and `zipWith` of arrays, with their entries in the sidebar and the
  search. The entries for streams with the same name say `(stream)` now, as the others do.
- [x] Cards for functions that do not exist: `slice` is `head` now, `findIndex` is `partition`, and on the page of
  `filter` for streams `reject` and `partition` are `takeWhile` and `dropWhile`.
- [x] `/composition/pipeAsync` is `/async/pipeAsync`.

Exit: no link leads to an address without a page, and `release:check` passes.

Evidence: in a browser, all 150 cards of the 34 changed or linking pages open the page that they name, in the same
language. The 38 values in the examples of the new pages are what the code gives.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `REQUIREMENTS.md` (modified)
- `docs/src/components/Layout.tsx` (modified)
- `docs/src/components/Sidebar.tsx` (modified)
- `docs/src/data/apiData.ts` (modified)
- `docs/src/pages/Debounce.tsx` (modified)
- `docs/src/pages/Debounce_ko.tsx` (modified)
- `docs/src/pages/Delay.tsx` (modified)
- `docs/src/pages/Delay_ko.tsx` (modified)
- `docs/src/pages/DropWhile.tsx` (added)
- `docs/src/pages/DropWhile_ko.tsx` (added)
- `docs/src/pages/Find.tsx` (modified)
- `docs/src/pages/Find_ko.tsx` (modified)
- `docs/src/pages/Flatten.tsx` (added)
- `docs/src/pages/Flatten_ko.tsx` (added)
- `docs/src/pages/Retry.tsx` (modified)
- `docs/src/pages/Retry_ko.tsx` (modified)
- `docs/src/pages/StreamFilter.tsx` (modified)
- `docs/src/pages/StreamFilter_ko.tsx` (modified)
- `docs/src/pages/Take.tsx` (modified)
- `docs/src/pages/TakeWhile.tsx` (added)
- `docs/src/pages/TakeWhile_ko.tsx` (added)
- `docs/src/pages/Take_ko.tsx` (modified)
- `docs/src/pages/ZipWith.tsx` (added)
- `docs/src/pages/ZipWith_ko.tsx` (added)

Handoff:

- done: phases 1 to 5: code, tests, documents, a review with the fixes for it, and the documentation pages.
- next: release 0.22.0 (below), then TW-MT-1. The pull request (#27) is merged as `757213e`.
- blocked: nothing. Open, not started:
  - `ifElse`, `when`, `unless`, `partition` and `complement` rule out `{}` after a guard for `object`: for a value of
    the type `{} | null` the other side is `null`, but it can be a text (GC-DC-7). In 0.18.0 to 0.21.0 too.
  - In a function with a type parameter a predicate for `unknown` gives `unknown` (PC-DC-7), in `guard` too.
  - `append`, `prepend`, `concat` and `scan` of arrays have no page in the documentation. Nothing links to one.

## Feature — `when`, `unless` and `ifElse` take a predicate from another call (2026-12-25)

Branch `feat/predicates-from-calls`, from main after 0.20.0 (`04de0b5`).

### PC Phase 1 — Types: done

Refs: PC-01, PC-02, PC-03, PC-04, PC-DC-1, PC-DC-2, PC-DC-3, PC-DC-4, PC-DC-5, PC-DC-6, PC-DC-7, PC-DC-8, PC-DC-9

Entry: main passes `release:check` (588 tests).

- [x] New signatures in front of the old ones: two in `when` and `unless`, one in `ifElse`.
- [x] The old signatures answer before TypeScript knows the predicate.
- [x] `predicate-calls.type-test.ts`: made predicates in every kind of place, wrong uses, predicates for more than the
  value, everything that stays, the known limits.

Exit: in `pipe(posts, when(some((p) => p.done), map((p) => p.title)))` both `p` are a `Post`; existing type tests pass,
except the one line that says `any` for an inline `complement` in `when`.

Files:
- `src/implement/composition/complement.type-test.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicate-calls.type-test.ts` (added)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/when.ts` (modified)

### PC Phase 2 — Test hardening: done

Refs: PC-01, PC-03, PC-04, PC-DC-3, PC-DC-4, PC-DC-6, PC-DC-7, PC-DC-8, PC-DC-10, PC-DC-11

Entry: phase 1 passes the type tests.

- [x] Generated calls compared with 0.20.0: plain calls in every form, predicates and callbacks from calls, 50 kinds of
  places, functions with a type parameter, the last function of `compose`, and `compose` with a first step that takes
  a member away.
- [x] The same with `strict`, `strictNullChecks` and `strictFunctionTypes` off.
- [x] Real results compared with their types.
- [x] The form in a pipe compared with the form with the value as the last argument.
- [x] Deliberate changes to the new types. Parts that no call needs were taken out.
- [x] Defects of phase 1 that were found here and fixed:
  - `compose(trim, unless(isText, String))` took only a `string` (PC-DC-3);
  - a literal of a callback became a `string` in `compose` (PC-DC-4);
  - a wrong signature gave `never`, which fits everywhere, and hid the error (PC-DC-2).

Exit: no new error that is not a mistake in the call or a known limit.

Evidence: 23,000 calls against 0.20.0: 1,136 errors less, 131 results without the `any` that they had, one new `any`
(`Post & any[]` for `Array.isArray` on a value that is no array). 52 new errors, all read:

- 16 calls with a predicate for `any` and 34 with an inline `complement((v) => ...)`. The value was `any` behind both, and
  the call does something wrong with it: a property that is not there, or a result that does not fit where it goes.
- one is the `map` over two kinds of arrays and one the branch that no value reaches, both in the known limits.

Without `strict` 66 new errors in 6,200 calls, without `strictNullChecks` 3 and without `strictFunctionTypes` 8. With
`strict: false` the result of `when((v) => ...)` in a pipe was `any` and has its type now; the errors are of the kinds
above.

Real results: 7,312 checked. 28 do not fit their type, each because of a type parameter that stays in the result of a
generic predicate, and 0.20.0 has the same 28. The call in a pipe and in `map` has the type of the call with the value in
4,442 of 4,632 comparisons, 3,164 in 0.20.0. Of 74 deliberate changes the type tests noticed 67; the other seven
mean the same.

Files:
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicate-calls.type-test.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/when.ts` (modified)

### PC Phase 3 — Integration test and documents: done

Refs: PC-04, PC-05, PC-DC-9, PC-DC-11, PC-MT-1, PC-MT-2

Entry: phase 2 is done.

- [x] The new type tests in the packed consumer, and five exports with such predicates in the declaration files.
- [x] The page of `when` in English and Korean, with an example that the packed check compiles; CHANGELOG.
- [x] Records of the 0.20.0 release.

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass; the built JavaScript is that of 0.20.0.

Evidence: vitest 588 passed; types, build, docs lint and docs build passed; the packed check passed on TS 5.9.3,
6.0.3 and 7.0.2 with 86 documentation examples; no JavaScript file differs from the published 0.20.0. The 77 examples
of the documentation with `when`, `unless` or `ifElse` have no new error. The new section was looked at in a browser, on
a desktop and a phone size.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `docs/src/pages/When.tsx` (modified)
- `docs/src/pages/When_ko.tsx` (modified)
- `scripts/check-packed-pipe.mjs` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)

### PC Phase 4 — Findings of the review: done

Refs: PC-01, PC-04, PC-DC-2, PC-DC-10, PC-MT-1

Entry: the review of `cdae86e` found no defect in the types, three gaps in the documents and two names to improve.

- [x] Where the error is for a predicate from another call with a wrong annotation. The text said that no first message
  changes.
- [x] PC-MT-1 did not work in an editor that closes brackets: with one argument in `when` there are no suggestions.
- [x] `evolve` without its value in the known limits, with type tests, and a type test for `evolve` with its value.
- [x] The parameter that an editor lists outside of a pipe has a name that says what it is for.
- [x] A comment on `Given`: the index is 0 either way, but without the question TypeScript reports 147 errors in this repository.

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass; the built JavaScript is that of 0.20.0, and the
generated calls have the results of phase 2.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicate-calls.type-test.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/when.ts` (modified)

Handoff:

- done: phases 1 to 4: code, tests, documents, a review and the fixes for it.
- next: PC-MT-1 and PC-MT-2. The pull request (#25) is merged as `0f581bf` and released in 0.21.0.
- blocked: nothing. The open points are in the handoff of the TW phases above.

## Feature — `guard` and `cond` read a type guard (2026-12-24)

Branch `feat/guard-cond-type-guard`, from main after 0.19.0 (`f9f1f46`).

### GC Phase 1 — `guard`: done

Refs: GC-01, GC-03, GC-05, GC-DC-1, GC-DC-2, GC-DC-3, GC-DC-8, GC-DC-9, GC-DC-10

Entry: main passes `release:check` (585 tests).

- [x] Three new signatures in front of the old ones: predicate, predicate and default, and all three arguments.
- [x] `guard-cond.type-test.ts`: in a pipe, value last, saved, one argument at a time, in a function with a type
  parameter.

Exit: `guard(complement(isNil), 'anon')` on a `string | null` is a `string`; existing type tests pass, except the
lines that say what `guard` leaves.

Files:
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/guard.test.ts` (modified)
- `src/implement/control/guard-cond.type-test.ts` (added)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/composition/complement.type-test.ts` (modified)

### GC Phase 2 — `cond`: done

Refs: GC-02, GC-03, GC-04, GC-05, GC-DC-4, GC-DC-5, GC-DC-6, GC-DC-7, GC-DC-8, GC-DC-9, GC-DC-11, GC-DC-12

Entry: phase 1 passes the type tests.

- [x] One signature that follows the first sixteen branches.
- [x] One signature for a saved list whose first predicate does not say what the value is.

Exit: in `cond([[isNil, ...], [() => true, (p) => p.title]])` on a `Post | null`, `p` is a `Post`; lists from a
variable and explicit type arguments keep their types.

Files:
- `src/implement/control/cond.ts` (modified)
- `src/implement/control/cond.test.ts` (modified)
- `src/implement/control/guard-cond.type-test.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)

### GC Phase 3 — Test hardening: done

Refs: GC-01, GC-02, GC-03, GC-04, GC-05, GC-DC-4, GC-DC-5, GC-DC-7, GC-DC-8, GC-DC-11, GC-DC-12, GC-DC-13

Entry: phases 1 and 2 pass the type tests.

- [x] Generated calls compared with 0.19.0: `guard` in every form, `cond` in a pipe and with a value, lists with a
  declared result, long lists, and lists that are saved and called later.
- [x] Real results compared with their types, and the values in the branches of `cond` compared with the same list
  written with `if`.
- [x] Deliberate changes to the new types; the modes without `strict`, `strictNullChecks` and
  `strictFunctionTypes`.
- [x] Defects of phases 1 and 2 that were found here and fixed:
  - a list longer than the branches that `cond` follows lost the literals of a declared result (GC-DC-5);
  - a saved list that starts with `isNil` lost the type of the value (GC-DC-12);
  - `isNil` in the second branch or later took nothing from the branches behind it (GC-DC-11);
  - an exported function with a type parameter and a pipe inside a branch had no declaration file (GC-DC-8).

Exit: every known limit is in REQUIREMENTS and pinned by a test; no new error in the generated calls that is not a
mistake in the call or a known limit.

Evidence, before phase 5: 66,799 generated calls against 0.19.0 in strict mode, 16,399 for `guard`. `guard`: no new error,
1,701 errors less. `cond`: 370 new errors, about 6,100 less. Of the 370:

- 308 are a comparison that is always true or always false, with a member that an earlier branch took (TS2367);
- 45 are saved lists with a first predicate for `unknown` and generic callbacks, where 0.19.0 gave the type of the
  value or `unknown`, depending on the code in front of the list;
- 17 are other calls: `complement` of a guard with a narrower parameter written inside a list, a later predicate
  with a parameter of type `any`, and results with a type that does not fit.

Without `strictNullChecks` 25 to 26 of 2,500 calls of `cond` are new errors: that comparison, or a callback that
uses the value of an `isNil` branch. Without `strictFunctionTypes` it is only the comparison.

Real results: `guard` 15,092 checked, none outside of its type; `cond` 13,938 checked, 229 have a type with a name T
that TypeScript left there, which is a known limit, and none is wrong otherwise. The value in 14,277 branches
against `if`: 8,017 have the same type and 406 an equal one, 5,270 are never reached for TypeScript and keep the
type (GC-DC-6), 24 are narrower (`{} | null` for an `unknown`), and 560 are wider, nearly all because an inline
condition such as `(v) => v === 'a'` is not a type guard for TypeScript, or because `Array.isArray` gives
`readonly unknown[]` and not `any[]`. 92 deliberate changes: 89 noticed by the type tests and one by the
declaration files in the packed check; the other two mean the same. The comparison scripts are not part of the
repository.

Files:
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/cond.ts` (modified)
- `src/implement/control/guard-cond.type-test.ts` (modified)
- `src/implement/control/predicates.loose.type-test.ts` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)

### GC Phase 4 — Integration test and documents: done

Refs: GC-05, GC-06, GC-DC-13, GC-MT-1, GC-MT-2

Entry: phase 3 is done.

- [x] The new type tests and declaration files with both functions in the packed consumer.
- [x] The pages of `guard` and `cond` in English and Korean, each with an example that the packed check compiles;
  CHANGELOG.
- [x] Records of the 0.19.0 release.

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass; the built JavaScript is that of 0.19.0.

Evidence: vitest 588 passed; types, build, docs lint and docs build passed; the packed check passed on TS 5.9.3,
6.0.3 and 7.0.2 with 83 documentation examples; no JavaScript file differs from the published 0.19.0. The new parts
of the four pages were looked at in a browser, on a desktop and a phone size. Compile cost: GC-DC-13.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `docs/src/pages/Cond.tsx` (modified)
- `docs/src/pages/Cond_ko.tsx` (modified)
- `docs/src/pages/Guard.tsx` (modified)
- `docs/src/pages/Guard_ko.tsx` (modified)
- `scripts/check-packed-pipe.mjs` (modified)

### GC Phase 5 — Findings of the first review: done

Refs: GC-01, GC-05, GC-DC-4, GC-DC-9, GC-DC-13, GC-DC-14, GC-DC-15, GC-DC-16

Entry: the review of `7eb274e` asked for changes. The generated calls of phase 3 had no callbacks from another
function, no explicit type arguments with literal results and few kinds of places around the call, so its claim of no
new errors for `guard` did not hold for those.

- [x] Reported by the review, code that 0.19.0 took:
  - `cond<string, 'a' | 'b'>([...])`, also with tuples and objects as results, was rejected (GC-DC-9);
  - a callback from another function in `cond`, `map((p) => ...)`, had `unknown` for `p` (GC-DC-14);
  - the same for a predicate from another function, `some((p) => ...)`, in `guard` and `cond` (GC-DC-14).
- [x] Found while fixing these, also code that 0.19.0 took:
  - behind a `guard` with a type guard, a default without an optional property hid that property, and `map` could not
    read `Shape[] | Circle[]` (GC-DC-15);
  - `compose(trim, guard(...))` was rejected (GC-DC-16).
- [x] Type tests for all of them, written first for the reported ones, and generated calls for each of these forms.

Exit: no call in the generated sets, the examples of the documentation or the written ones has a new error that is
not a mistake in the call or a known limit.

Evidence: the calls of phase 3 again, with the same counts. 32,000 more against 0.19.0: callbacks and predicates from
other functions, steps behind `guard`, function references and lists from elsewhere, 50 kinds of places around a call,
functions with a type parameter, and `compose`. 4,274 errors less and 440 new ones, read by group:

- most ask again for something that an earlier branch or the guard has ruled out: a comparison (TS2367), `instanceof`,
  or a property of a value that cannot be there;
- the others are a predicate with a parameter of type `any`, whose `any` hid the mistake, the one form of `compose` in
  the known limits, and a result that does not fit where it is used.

All 56 examples of the documentation with `guard` or `cond` have the errors that they have with 0.19.0 and no other.
Real results: `guard` 15,092 checked, none outside of its type; `cond` 18,478 checked, 363 with the stray name T of
the known limit, none wrong otherwise. The values in the branches against `if`: the counts of phase 3. 121 deliberate
changes: 117 noticed by the type tests, one by the declaration files in the packed check, and three that mean the same.
vitest 588 passed; the packed check passed on TS 5.9.3, 6.0.3 and 7.0.2; no JavaScript file differs from the
published 0.19.0. Compile cost: GC-DC-13.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `REQUIREMENTS.md` (modified)
- `src/implement/control/cond.ts` (modified)
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/guard-cond.type-test.ts` (modified)

### GC Phase 6 — Findings of the second review: done

Refs: GC-02, GC-03, GC-05

Entry: the review of `cb8ccd6` found no defect in the types and three gaps in the documents.

- [x] What a predicate with a parameter of type `any` gives: a saved `cond` keeps `any`, and `guard` and a `cond` in a
  pipe keep the type of the value. The text said `unknown` for all.
- [x] When a saved list with an inline `complement` is rejected: only behind a generic first predicate.
- [x] A new entry in the known limits: a callback by name, `[(v) => v !== null, trim]`. Not a change against 0.19.0.
- [x] A type test for each of these and for the limit of `compose`.

Exit: every known limit in REQUIREMENTS is pinned in `guard-cond.type-test.ts`. The types and the code are those of
phase 5.

Files:
- `CHANGELOG.md` (modified)
- `IMPLEMENT.md` (modified)
- `REQUIREMENTS.md` (modified)
- `src/implement/control/guard-cond.type-test.ts` (modified)

Handoff:

- done: phases 1 to 6: code, tests, documents and the findings of two reviews.
- next: GC-MT-1 and GC-MT-2. The pull request (#23) is merged as `9c85c1b` and released in 0.20.0.
- blocked: nothing. The open points are in the handoff of the TW phases above.

## Feature — `complement` keeps a type guard (2026-12-24)

Branch `feat/complement-type-guard`, from main after 0.18.0 (`76a8ff3`).

### CPL Phase 1 — `complement`: done

Refs: CPL-01, CPL-03, CPL-04, CPL-05, CPL-DC-1, CPL-DC-2, CPL-DC-3, CPL-DC-6

Entry: main passes `release:check` (582 tests).

- [x] One new signature in front of the old ones.
- [x] `complement.type-test.ts`: elements, members of a union, guards without an opposite, callbacks in place.

Exit: `filter(complement(isNil))` drops `null` from the type; existing type tests pass, except the one line that
says what `when(complement(isNil), ...)` leaves.

Files:
- `src/implement/composition/complement.ts` (modified)
- `src/implement/composition/complement.type-test.ts` (added)
- `src/implement/composition/complement.test.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)

### CPL Phase 2 — `when`, `unless`, `ifElse`: done

Refs: CPL-02, CPL-05, CPL-DC-4, CPL-DC-5, CPL-DC-7, CPL-DC-10, CPL-DC-11

Entry: phase 1 passes the type tests.

- [x] A third answer of `Names<P>`: everything but `null` and `undefined`.
- [x] The same for the two ways to write such a guard yourself, also in a function with a type parameter for
  `value is NonNullable<T>`.

Exit: both sides are known in all three helpers, and for the callers of a generic function. One known limit of
0.18.0 is gone: a saved `ifElse(isDefined, ...)` gave its last callback the whole value.

Files:
- `src/implement/control/when.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/composition/complement.type-test.ts` (modified)

### CPL Phase 3 — Test hardening: done

Refs: CPL-01, CPL-02, CPL-04, CPL-05, CPL-DC-1, CPL-DC-3, CPL-DC-7, CPL-DC-8, CPL-DC-9, CPL-DC-10, CPL-DC-11

Entry: phases 1 and 2 pass the type tests.

- [x] Generated calls compared with 0.18.0. New sets: `complement` around 34 predicates, the same guards without
  `complement`, callbacks inside of another call, and results with a declared type.
- [x] Real results compared with their types: 26 guards inside `complement`, in every helper.
- [x] Deliberate changes to the new types; the modes without `strict`, `strictNullChecks` and
  `strictFunctionTypes`.
- [x] Defects of phases 1 and 2 that were found here and fixed:
  - a callback inside of another call, `filter(complement(some((v) => v.done)))`, lost its type (CPL-DC-1);
  - a guard for only `undefined` took the `null` out of the type too (CPL-DC-3);
  - `filter(complement(untyped))` and `posts.filter(complement(isPost))` gave `never[]` (CPL-DC-8);
  - calls in a function with a type parameter stopped compiling without `strictNullChecks` (CPL-DC-9), and
    `unless((v) => v == null, (v) => v.id, x)` in strict mode too (CPL-DC-7);
  - `unless(complement(isNil), ...)` was rejected when the result has a declared type (CPL-DC-10);
  - `unless(isDefined, (v) => String(v))` was rejected for a value that is never `undefined` (CPL-DC-11).

Exit: every known limit is in REQUIREMENTS; no new error in the generated calls that is not a real mistake. The
sets had no guard whose parameter is wider than the value and none with a parameter that can be left out: see
phase 5.

Evidence: 183,084 generated calls against 0.18.0 in strict mode: 10 new errors, all of them mistakes in the call
(`when(isDefined, prop('id'))` for a number, or a condition that is always true), and a new `any` only for values of
type `any`. The sets that were repeated without `strict`, `strictNullChecks` or `strictFunctionTypes`: no new error
in the first two, and the same 10 in the last one. Real results: 10,384 checked, none outside of its type. 43
deliberate changes: 42 noticed; the other one is `Guard<{}>` written as `Guard<any>`, which means the same there.
The comparison scripts are not part of the repository.

Files:
- `src/implement/composition/complement.ts` (modified)
- `src/implement/composition/complement.type-test.ts` (modified)
- `src/implement/control/predicates.loose.type-test.ts` (modified)
- `src/implement/control/when.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)

### CPL Phase 4 — Integration test and documents: done

Refs: CPL-05, CPL-06, CPL-MT-1, CPL-MT-2

Entry: phase 3 is done.

- [x] Declaration files that contain `complement` and its result, in the packed consumer.
- [x] The page of `complement` in English and Korean, with an example that the packed check compiles; CHANGELOG;
  upgrade note in the README.
- [x] Records of the 0.18.0 release.

Exit: `release:check` and the packed check on TS 6.0.3 and 7.0.2 pass; the built JavaScript is that of 0.18.0.

Evidence: vitest 585 passed; types, build, docs lint and docs build passed; packed check passed on TS 5.9.3, 6.0.3
and 7.0.2 with 78 documentation examples; no JavaScript file differs from the published 0.18.0. The main cases also
compile on TS 5.4.5; there `(v) => v === null` is not a type guard yet. 2% more type instantiations than 0.18.0 in a
file with 500 calls.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `docs/src/pages/Complement.tsx` (modified)
- `docs/src/pages/Complement_ko.tsx` (modified)
- `scripts/check-packed-pipe.mjs` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)

### CPL Phase 5 — Findings of the review: done

Refs: CPL-05, CPL-06, CPL-07, CPL-DC-3, CPL-DC-12, CPL-DC-13, CPL-DC-14, CPL-MT-1

Entry: a review of phases 1 to 4 (`b60e893`) found correct code of 0.18.0 that no longer compiled.

- [x] Failing first: `complement.type-test.ts` has 7 errors with the code of `b60e893`.
- [x] A guard whose parameter is wider than the value: `filter(complement(isText), values)` on a
  `(string | number)[]` was a `(number | null)[]`. The same in `find`, `partition`, `when` and `ifElse`, and in a
  pipe with the `filter`, `find` and `takeWhile` of a stream, which the review had not seen.
- [x] A guard for `string` on a `'draft' | 5` gave `string`. Found while fixing the first one.
- [x] A parameter that can be left out stayed so in 0.18.0 and was required now.
- [x] CHANGELOG: the new errors that are most likely, `rest.push(null)` and `.includes('draft')`.
- [x] An editor shows `(string | number)[]` and not `NonNullable<...>[]` after `filter(complement(isNil))`.
- [x] Two suggestions of the review were not followed. The helper types of `when`, `unless` and `ifElse` stay
  copied, as PRED-DC-7 decided. The message for a wrong argument, which starts with `never`, stays too: the other
  form that was tried is three lines longer, and the second part of the message names the mistake.

- [x] Second review: of a `(Post | Page)[]` and a guard for a `Post` that also takes `null`, an editor showed
  `(Page | (Post & Page))[]` and now shows `Page[]`. CHANGELOG: the new errors with a guard that is used without
  `complement`.

Exit: no new error in a call that makes sense, except for the known limit in a function with a type parameter.

Evidence: 225,197 generated calls against 0.18.0 in strict mode. The sets of phase 3 give the same 10 new errors as
before. Two new sets, 42,113 calls: guards that are wider than the value or can be called without an argument, and
arrays and iterables of every form. Of their 449 new errors 428 are in a condition that is always true or always
false for the value, decided by running the guard on sample values, or in an array that has no such element, and 21
are the known limit in a function with a type parameter. A first version of the fix turned
`filter(isString, either)` for a `string[] | number[]` into an `unknown[]`; the second new set was written for that.
After the change of the second review the seven sets that it can affect, 135,291 calls, were run again: the same result.
Real results: the checks of phase 3 pass again. Of 13,891 new ones 6 are outside of their type, as in 0.18.0: a
guard for `object` on a `{}`. 71 deliberate changes: 70 noticed; the other one is that of phase 3.
Without `strictNullChecks` the two new sets reject 36 calls more that find only a `null` or `undefined`, which that
mode does not know, and 2 with a stream of one kind of array or another, a known limit. Without
`strictFunctionTypes` the first new set rejects only conditions that are always false. vitest 585 passed; types, build, docs lint and docs build passed; the packed check passed on TS 5.9.3,
6.0.3 and 7.0.2; no JavaScript file differs from the published 0.18.0. 5% more type
instantiations than 0.18.0 in a file with 500 calls with such guards, and less than 1% in one with other calls.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `src/implement/array/filter.ts` (modified)
- `src/implement/array/find.ts` (modified)
- `src/implement/array/partition.ts` (modified)
- `src/implement/composition/complement.ts` (modified)
- `src/implement/composition/complement.type-test.ts` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)
- `src/implement/composition/index.ts` (modified)
- `src/implement/composition/kept.ts` (added)
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/when.ts` (modified)
- `src/stream/filter.ts` (modified)
- `src/stream/find.ts` (modified)
- `src/stream/index.ts` (modified)
- `src/stream/takeWhile.ts` (modified)

Handoff:

- done: phases 1 to 5: code, tests, documents, two reviews and the fixes for them.
- next: nothing. The pull request (#21) is merged as `58a851e` and released in 0.19.0 (below).
- blocked: nothing. `guard` and `cond` read a type guard since the work above.

## Fix — predicates keep the type of the value (2026-12-23)

Branch `fix/predicate-narrowing`.

### PRED Phase 1 — Predicates: done

Refs: PRED-01, PRED-04, PRED-DC-1, PRED-DC-2, PRED-DC-3

Entry: baseline of 0.17.4 passes (`test:types`, 575 tests).

- [x] Failing first: `predicates.type-test.ts` with the five predicates in the nine helpers, and
  their use outside a pipe.
- [x] Generic `isEmpty`, `isType`, `hasPath` and `equals`; `isNil` as a type guard.

Exit: no `any` in the results; existing type tests pass unchanged.

Files:
- `src/implement/equality/isNil.ts` (modified)
- `src/implement/equality/isEmpty.ts` (modified)
- `src/implement/equality/isType.ts` (modified)
- `src/implement/equality/equals.ts` (modified)
- `src/implement/object/hasPath.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (added)

### PRED Phase 2 — `when`, `unless`, `ifElse`: done

Refs: PRED-02, PRED-03, PRED-05, PRED-DC-4, PRED-DC-5, PRED-DC-6

- [x] Failing first: early exit, default value, annotated callbacks.
- [x] Narrower results; callbacks that do not decide T; the signature for generic guards.

Exit: the example of REQUIREMENTS reports the misspelled property; existing type tests pass unchanged.

Files:
- `src/implement/control/when.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)

### PRED Phase 3 — Test hardening: done

Refs: PRED-04, PRED-05, PRED-07, PRED-08, PRED-DC-6, PRED-DC-9, PRED-DC-10

- [x] `any`, `unknown`, `never`, literal unions, optional properties, native `filter`, explicit type
  arguments, function-first pipelines, inline generic callbacks, functions with a type parameter.
- [x] Runtime tests for the combinations of the example; type-checking cost.
- [x] Two defects of phase 1 and 2 found here and fixed: callers of a function with a type parameter
  got a type that nothing accepts (PRED-DC-9), and a saved SideEffect pipeline could not be called
  when a predicate helper is its first step (PRED-DC-10).

Exit: every known limit is in REQUIREMENTS and pinned by a test.

Evidence: 13 deliberate changes to the new types each fail the type tests. 17 generic functions
with `isNil` that do not declare their result are still accepted, now with a type instead of `any`.
(Corrected in phase 6: functions that declare it were not checked, and many of them did not compile.)
Type instantiations without the new tests: 485,596 to 488,060 (+0.5%).

Files:
- `src/implement/control/when.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/composition/savedPipeline.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/control/predicates.test.ts` (added)

### PRED Phase 4 — Integration test: done

Refs: PRED-05, PRED-06, PRED-07, PRED-DC-7, PRED-MT-1, PRED-MT-2

- [x] Packed consumer on TS 5.9, 6.0 and 7.0 with the new file; declaration files that contain a
  predicate.
- [x] Built JavaScript compared with 0.17.4; docs lint and build; CHANGELOG.

Exit: the parts of `release:check` pass.

Evidence: 580 tests; the packed consumer on TS 5.9.3, 6.0.3 and 7.0.2; docs lint and build. All 160
JavaScript files in `dist` are identical to the published 0.17.4. On TS 5.4, checked by hand, the
older type tests give the same errors as before, and four lines of the new file differ: 5.4 does not
read `(v) => !isNil(v)` as a type guard, and `() => 's'` becomes `string`, as in 0.17.4. PRED-MT-1 is
checked with the language service; PRED-MT-2 is open.

Files:
- `scripts/check-packed-pipe.mjs` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)
- `CHANGELOG.md` (modified)
- `REQUIREMENTS.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)

### PRED Phase 5 — Findings of the first review: done

Refs: PRED-01, PRED-05, PRED-06, PRED-DC-4, PRED-DC-11, PRED-DC-12

The review of phases 1 to 4 asked for changes. `unless` gave the type of a guard instead of that of the
value, `guard` was missing from the list of helpers and rejected valid code, and three kinds of new
compile errors were not documented. The exit criterion of phase 3 was therefore not met until now.

- [x] Failing first: guards that name more than the value can be, and `guard` with every predicate.
- [x] `unless` returns the part of T that the guard names; a signature of `guard` for a saved call.
- [x] Every function that takes a predicate, listed from the source, not from memory: thirteen, of
  which only `guard` was missing. `some`, `every` and `complement` do not return the value.
  The six of `fp-pack/stream` had no `any` in 0.17.4 and have none now.
- [x] CHANGELOG and REQUIREMENTS: saved helpers without a value, `isNil` outside of the helpers, the
  default value of `guard`. The documentation page of `isNil`.

Exit: no generated call has a wider type or a new `any` compared with 0.17.4; the parts of
`release:check` pass.

Evidence: 10,659 generated calls of `when`, `unless`, `ifElse` and `guard` (17 types, 19 predicates),
compared with 0.17.4: no new `any`, no wider type. 120 calls do not compile any more, all of them a
`guard` whose default does not fit the value. In 1,716 calls every type that TypeScript itself gives to
`isX(v) ? v : fn(v)` is accepted. 12 deliberate changes to the new types each fail the type tests.
582 tests; the packed consumer on TS 5.9.3, 6.0.3 and 7.0.2; docs lint and build; the 160 JavaScript
files in `dist` are identical to the published 0.17.4. Type instantiations without the new tests:
436,778 in 0.17.4 and 439,652 now (+0.7%).

Files:
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/control/predicates.test.ts` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)
- `docs/src/pages/IsNil.tsx` (modified)
- `docs/src/pages/IsNil_ko.tsx` (modified)
- `CHANGELOG.md` (modified)
- `REQUIREMENTS.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)

### PRED Phase 6 — Findings of the second review: done

Refs: PRED-05, PRED-06, PRED-07, PRED-DC-9, PRED-DC-12, PRED-DC-13, PRED-DC-14, PRED-DC-15, PRED-DC-16

Entry: the second review found valid 0.17.4 code that did not compile any more: generic functions that
declare their result, and `guard` one argument at a time.

- [x] Wider comparisons before the fix. They found more of the same: generic `filter`, `find`,
  `takeWhile` and `dropWhile`; `T extends string` in a pipe; `evolve` with `complement(isNil)`; saved
  helpers whose callback has an annotation; projects without `strictNullChecks`.
- [x] Failing first: 38 errors in the new tests with the code of phase 5.
- [x] `isNil`, `when`, `unless`, `ifElse`, `guard` and `evolve`.
- [x] A test file for projects without `strictNullChecks` in the packed check.
- [x] The false statement in the evidence of phase 3.
- [x] A check of the first commit of this phase, `d39c0ca`, with other kinds of calls. It had broken
  `when<Post | null, number>(complement(isNil), ...)`, with explicit type arguments; fixed.

Exit: every generated call that 0.17.4 accepts is accepted, or its error is in the CHANGELOG or in the
known limits; the parts of `release:check` pass. (Corrected in phase 7: the exit was not met. The generated
calls had one helper in a pipe and no async callbacks, and a result that was no longer `any` counted as
better, also when the callback returns `any`.)

Evidence: 100,795 generated expressions compared with 0.17.4, among them 17,088 generic functions, 16,830
calls with annotated callbacks and 11,700 with callbacks of type `any`. 383 do not compile any more:

- 120 defaults of `guard` that do not fit, and 119 calls of `prop('id')` for a value that can be `null` or
  has no `id`;
- 78 comparisons that can never be true, 32 `instanceof` on a `string` or a `number`, and 3 conditions that
  are always true;
- 6 with `v['a']`, and 25 with a value that is only `null` and a guard of your own (known limits).

51 have a wider type: 44 with such a guard in a saved `ifElse` (235 kinds of calls had one before this
phase), and 7 times `when(isNil, (v) => (v ? v : 'z'), value)`, where `'z'` is now `string`. Without
`strictNullChecks`, 34,901 expressions: no new error and no wider type. With `strict: false` only saved
helpers without a value lose something (known limits). In 1,716 calls every type that TypeScript itself
gives to `isX(v) ? v : fn(v)` is accepted.

40 of 41 deliberate changes to the new types fail the type tests; the order of the type parameters of `ifElse`
was not tested. 582 tests; the packed consumer on TS
5.9.3, 6.0.3 and 7.0.2; docs lint and build; the 160 JavaScript files in `dist` are identical to the
published 0.17.4. Type instantiations without the new tests: 485,596 in 0.17.4 and 489,398 now (+0.8%). A
file with 300 pipes of twelve steps and 300 generic ones, all with these helpers, is checked in 7 to 8 s; 1.8 s
in 0.17.4, where most of the types were `any`, and 4.4 s after phase 5. With `declaration: true` it needed
more than 5 GB of memory (added in phase 7). On TS 5.4, checked by hand, the new
tests differ only for the two reasons of phase 4.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `scripts/check-packed-pipe.mjs` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)
- `src/implement/control/guard.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicates.test.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/when.ts` (modified)
- `src/implement/equality/isNil.ts` (modified)
- `src/implement/object/evolve.ts` (modified)
- `src/implement/control/predicates.loose.type-test.ts` (added)

### PRED Phase 7 — Findings of the third review: done

Refs: PRED-02, PRED-05, PRED-06, PRED-07, PRED-DC-7, PRED-DC-17, PRED-DC-18, PRED-DC-19, PRED-DC-20, PRED-DC-21, PRED-DC-22

Entry: the third review found that a second `isNil` step in a pipe of a generic function did not compile, and
that written types grew with every step: 660,000 characters for four early exits, and an error for five.

- [x] Comparisons of what the earlier ones left out: chains of helpers, all async pipes and `pipeWithDeps`,
  callbacks that return `any`, what a callback can do with a generic value (against the same code without a
  helper), and the types against the values at runtime. They found four more defects that 0.17.4 does not
  have: the same rejected step in the SideEffect and async pipes and in `pipeWithDeps`; async callbacks that
  return another type; `v[key]` with a key of T, and a call of a T that is a function; and a wrong type after
  a callback that returns `any`, such as `JSON.parse`. The last one is as old as the first commit, `f333028`.
- [x] A comparison of type arguments and results that are written at a pipe. The first commit of this phase
  rejected `pipeAsync<number, Post>(1, load)`; no earlier comparison and no test had a type argument at an
  async pipe with a step that returns a Promise.
- [x] Failing first: 48 errors in the new tests with the code of phase 6.
- [x] `isNil`, `when`, `unless`, `ifElse`, `Received`, `Head`, `IsFn` and the async pipes.
- [x] A limit for the written type of a pipe with several helpers; the loose test file is compiled with
  `strict: false` as well.
- [x] Statements of phase 6 and of the known limits that were wrong.

Exit: every generated call that 0.17.4 accepts is accepted, or its error is in the CHANGELOG or in the
known limits, also for chains, async pipes and callbacks that return `any`; no type excludes a value that the
call returns at runtime; the parts of `release:check` pass.

Evidence: 129,277 generated expressions compared with 0.17.4. 705 do not compile any more:

- 377 of the 100,795 of phase 6, where it was 383: the six with `v['a']` compile again;
- 96 chains with `guard(..., 0)`, whose default does not fit, and 13 async pipes with a step that does not
  fit after `isEmpty`;
- 130 with `when(isNil)(JSON.parse)(value)`, one argument at a time (known limit);
- 87 generic functions whose written result leaves out what `when(isNil, () => null)` returns: the `null`,
  the Promise of a synchronous pipe, or the SideEffect that a type parameter can be; and 2 with an awaited
  synchronous `pipe` (known limit). They are among 7,308 calls with type arguments, written results and
  every kind of asynchronous step.

None of them is among the 3,939 generic functions that use the value in a callback. Those that TypeScript
accepts without a helper are all accepted.

The wider types are the 51 of phase 6 and 138 calls with a callback of the type `(...args: any[]) => any`.
3,360 calls were compiled and run; 32 do not compile, also in 0.17.4, and no type excludes the result of the
others. Without `strictNullChecks`, 50,378 expressions: 14 new errors that strict mode has too, and 33 with the
two known limits of that mode. With `strict: false` or `strictFunctionTypes: false`, 100,600: new errors that
strict mode does not report are only the known limits of these modes.

76 deliberate changes to the new types: 73 fail the type tests or the packed check, and 3 change no call. 582
tests; the packed consumer on TS 5.9.3, 6.0.3 and 7.0.2; docs lint and build; the 160 JavaScript files in
`dist` are identical to the published 0.17.4. Type instantiations without the new tests: 485,596 in 0.17.4 and
507,064 now (+4.4%). The file with 600 pipes, now with `declaration: true`: 7.9 s and 0.4 GB, against 4.2 s
and 0.2 GB in 0.17.4. Five early exits are written in 4,196 characters. On TS 5.4, checked by hand, the new
tests differ only for the two reasons of phase 4.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)
- `scripts/check-packed-pipe.mjs` (modified)
- `scripts/generate-pipe-overloads.mjs` (modified)
- `src/implement/async/pipeAsync.ts` (modified)
- `src/implement/async/pipeAsyncSideEffect.ts` (modified)
- `src/implement/composition/declarations.type-test.ts` (modified)
- `src/implement/composition/declarations.use.type-test.ts` (modified)
- `src/implement/composition/index.ts` (modified)
- `src/implement/composition/pipeCheck.ts` (modified)
- `src/implement/composition/pipeSideEffect.ts` (modified)
- `src/implement/composition/pipeWithDeps.ts` (modified)
- `src/implement/control/ifElse.ts` (modified)
- `src/implement/control/predicates.loose.type-test.ts` (modified)
- `src/implement/control/predicates.type-test.ts` (modified)
- `src/implement/control/unless.ts` (modified)
- `src/implement/control/when.ts` (modified)
- `src/implement/equality/isNil.ts` (modified)

Handoff:

- done: phases 1 to 7: code, tests, documents. Phase 6 is `d39c0ca` and `5f9a5a7`; phase 7 is `47fcd7a`,
  `3b51bee` and `66f60f2`. The fourth review found nothing critical.
- next: nothing. The pull request (#19) is merged as `735f57e` and released in 0.18.0.
- blocked: PRED-MT-2 needs a project that uses these predicates.

## Checks on pull requests (2026-12-24)

Branch `fix/predicate-narrowing`, in the pull request of the PRED work (#19).

### CI Phase 1 — Workflow: done

Refs: CI-01, CI-02, CI-03, CI-DC-1, CI-DC-2, CI-DC-3, CI-MT-1

- [x] `check.yml`: the release gate, then the packed check on TypeScript 6.0.3 and 7.0.2.
- [x] The first item of "Phase 5 — Toolchain & TS matrix" below.

Exit: the workflow passes on the pull request.

Evidence: actionlint passes for all three workflows. The steps were run in a fresh clone with
`--frozen-lockfile`: `release:check` 1 min 19 s with 582 tests, the packed check on three compilers 46 s. The
first run on the pull request (#19) passed in 2 min 30 s, and so did the run on main after the merge.

Files:
- `.github/workflows/check.yml` (added)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `REQUIREMENTS.md` (modified)

Handoff:

- done: the workflow and its documents.
- next: CI-MT-1, the owner's decision.
- blocked: nothing.

## Fix — declaration files of libraries (2026-12-23)

Branch `fix/generic-declarations`.

### DECL Phase 1 — Export the types and keep their names: done

Refs: DECL-01, DECL-02, DECL-03, DECL-04, DECL-DC-1, DECL-DC-2, DECL-DC-3, DECL-DC-4, DECL-DC-5

- [x] Failing first: 69 exports that use fp-pack, and the guard for types that are not public.
- [x] Public names for the types of the pipes, `merge`, `path`, `flattenDeep`, `curry` and
  `runPipeResult`.
- [x] New order of conditions in the recursive types; one alias for each side of `merge`.
- [x] CHANGELOG.

Files:
- `src/implement/composition/index.ts`
- `src/implement/composition/curry.ts`
- `src/implement/composition/sideEffect.ts`
- `src/implement/composition/declarations.type-test.ts`
- `src/implement/composition/declarations.use.type-test.ts`
- `src/implement/object/index.ts`
- `src/implement/object/merge.types.ts`
- `src/implement/object/path.types.ts`
- `src/implement/array/flattenDeep.ts`
- `src/implement/array/index.ts`
- `src/stream/flattenDeep.ts`
- `src/stream/index.ts`
- `src/index.ts`
- `src/publicTypes.test.ts`
- `scripts/check-packed-pipe.mjs`

Evidence: on 0.17.3 the new file does not build (TS2742 and TS7056) and the guard lists 21 types.
Now 575 tests, the packed consumer on TS 5.9.3, 6.0.3 and 7.0.2, and docs lint and build pass. On TS
5.4 the new files pass; the packed check as a whole stops there at eight older type tests, on main
too. 5,370 generated calls of `path`, `assocPath`, `merge`, `mergeDeep`, `flattenDeep` and `curry`
compared with 0.17.3: the results differ only for eight keys and sixteen levels (CHANGELOG), and a
`curry` call that still waits for arguments is written as `CurryVariadic`. All 156 JavaScript files in
`dist` are identical. Type instantiations without the new tests: 433,049 to 436,399 (+0.8%).

### DECL Phase 2 — Review fixes: done

Refs: DECL-01, DECL-03, DECL-05, DECL-DC-4

- [x] The type on the `flattenDeep` pages (EN/KO) is the one in the source again.
- [x] The packed check fails when a written type gets too long. Undoing the alias for each side of
  `merge` passed every check before.
- [x] The guard for public types finds its files on Windows too, and fails when it finds none.
- [x] TS 5.4 is described as checked by hand; editor checks recorded.

Files:
- `docs/src/pages/FlattenDeep.tsx`
- `docs/src/pages/FlattenDeep_ko.tsx`
- `scripts/check-packed-pipe.mjs`
- `src/publicTypes.test.ts`
- `src/implement/object/merge.types.ts`
- `src/implement/composition/declarations.type-test.ts`
- `src/implement/composition/declarations.use.type-test.ts`

Evidence: with the old `merge` types the packed check now fails ("The written type of
mergedDeepInPipe has 31140 characters"). 575 tests, the packed consumer on TS 5.9.3, 6.0.3 and
7.0.2, docs lint and build pass; the two files on TS 5.4 by hand. The runtime files are still those
of 0.17.3. The review also exported all 157 public functions from declaration builds on four
versions, and compared 53 generic function bodies and unusual inputs with 0.17.3: same errors.

Handoff:

- done: code, tests, documents, review.
- next: release 0.17.4 (below).
- blocked: nothing.

Merged on 2026-12-23 (PR 17).

## Active feature — agent check with Claude (2026-12-23)

Branch `feat/agent-benchmark`, in place of part 4 of issue #9. Code: `research/agent-benchmark/`.

### CHECK Phase 1 — Tasks and grader: done

Refs: CHECK-03, CHECK-04, CHECK-05, CHECK-DC-3, CHECK-DC-4, CHECK-DC-5

- [x] Six specifications, services, tests and fp-pack reference solutions.
- [x] Grader: type check, injected failures, pipe choice, casts, review size.
- [x] Tests: references pass; an empty answer fails; every planted mistake is found.

Files:
- `research/agent-benchmark/`

Evidence: `npm test` in that folder: 24 tests before the first answer, 33 now.

### CHECK Phase 2 — Answers and report: done

Refs: CHECK-01, CHECK-02, CHECK-06, CHECK-DC-1, CHECK-DC-2, CHECK-DC-6, CHECK-DC-7

- [x] 6 tasks x 2 models: 12 first answers.
- [x] 6 planted mistakes, repaired by Haiku with and without the skill: 12 answers.
- [x] Read every answer next to its grade. Report, and one change to the skill.
- [x] Review of PR 15: skill text, three faults of the grader, two claims of the report. All 24
  answers graded again, same grades.

Files:
- `research/agent-benchmark/`
- `skills/fp-pack/SKILL.md`
- `skills/fp-pack/constraints/troubleshooting.md`
- `src/implement/composition/pipeDiagnostics.test.ts`

Result: `research/agent-benchmark/results/2026-12-23/README.md`. With the skill, 18 of 18 answers
compile and work, and all 13 that had to choose a pipe chose the right one. Without it, 6 of 6
repairs work and 2 of 6 keep fp-pack.

Handoff:

- done: check with Claude, report, skill.
- next: the owner decides whether to try to show the `PipeError` text also when a step is a lambda
  without a parameter type (AX-DC-3).
- blocked: nothing.

Merged on 2026-12-23 (PR 15).

## Feature on hold — agent benchmark (2026-12-23): designed, needs API keys

Part 4 of issue #9 as the issue describes it. On hold: no API keys and no budget. Phases 1 to 4
cost nothing; phases 5 and 6 call paid APIs and each needs the owner's yes. Tasks and grader of
the check above can be the start of phases 1 and 2.

### BENCH Phase 1 — Tasks and reference solutions: planned

Refs: BENCH-01, BENCH-07, BENCH-DC-7, BENCH-DC-8, BENCH-DC-10

Entry: the owner agrees with the design. The prompt builder also needs BENCH-DC-1.

- [ ] Specification, `services.ts` and hidden tests for W1 to W6.
- [ ] One reference solution per task and style (24), each in the style of the library's own guide.
- [ ] Prompt builder; a snapshot shows that only the style paragraph and the guide differ.

Tests: all 24 reference solutions pass the type check and the tests.
Exit: no task needs knowledge that its specification does not state.

### BENCH Phase 2 — Grader and report: planned

Refs: BENCH-02, BENCH-03, BENCH-04, BENCH-05, BENCH-06, BENCH-11, BENCH-DC-6, BENCH-DC-9

Entry: phase 1.

- [ ] Type check, tests, fault injection, style check, review size.
- [ ] Table per model and per style, with intervals and the number of excluded answers.

Tests: BENCH-T1 to BENCH-T4, on reference solutions and on copies with one planted mistake
(swallowed failure, wrong code, escaped rejection, cast, wrong pipe).
Exit: every planted mistake is found and no reference solution is marked.

### BENCH Phase 3 — Asking the models: planned

Refs: BENCH-01, BENCH-05, BENCH-10, BENCH-DC-2, BENCH-DC-5

Entry: phase 2; BENCH-DC-2 is decided.

- [ ] One adapter per company; raw answer, usage, served model and stop reason are saved.
- [ ] `--dry-run` prints the number of requests and the estimated price; a spending limit stops
  the run; an interrupted run continues where it stopped.

Tests: against a local fake server only.
Exit: a full dry run, no request sent.

### BENCH Phase 4 — Test hardening: planned

Refs: BENCH-03, BENCH-09, BENCH-DC-9

Entry: phase 3.

- [ ] Empty, cut off, refused and unparseable answers; an endless loop; an answer that writes
  files, reads the environment or uses the network.
- [ ] An empty answer fails everything; the reference solutions pass everything.

Exit: `grade` gives the same table twice, without a key and without network.

### BENCH Phase 5 — Pilot (paid): planned

Refs: BENCH-08, BENCH-10, BENCH-DC-3

Entry: the owner's yes to the estimate; API keys.

- [ ] 2 tasks x 4 styles x 1 repetition for each model (about $2 to $10 in total).
- [ ] Read all answers. Replace the assumed token numbers with the measured ones. If nearly
  everything passes, make the tasks harder and repeat. Pilot answers are not part of the result.

Exit: tasks, prompts and metrics are final and committed.

### BENCH Phase 6 — Integration test, full run and report (paid): planned

Refs: BENCH-02, BENCH-08, BENCH-09, BENCH-11, BENCH-DC-3, BENCH-DC-4, BENCH-MT-1, BENCH-MT-2

Entry: phase 5; the owner's yes to the new estimate.

- [ ] Full run, report in `research/agent-benchmark/README.md`.
- [ ] Grade the saved answers again from a clean clone.

Exit: both tables are identical; the owner has read the report.

On hold:

- done: requirements, design proposal, price estimate.
- next, once there are API keys: BENCH-DC-1, then BENCH-DC-2 to BENCH-DC-4, one at a time.
- blocked: API keys and budget.

## Active feature — error pipeline comparison (2026-12-22)

Branch `feat/readme-comparison`, part 3 of issue #9. Merged on 2026-12-23 (PR 14).

1. [x] **CMP Phase 1 — Four versions.** `examples/order-workflow` with neverthrow 8.2.0 and
   Effect 4.2.1. Gate: CMP-01, CMP-05.
2. [x] **CMP Phase 2 — README and home page.** Shared `OrderWorkflow` component; older cards
   that presented `pipeAsync` first now follow the pipe rule. Gate: CMP-02 to CMP-04.

Handoff:

- validation: 21 example tests; packed consumer on TS 5.9.3, 6.0.3 and 7.0.2; docs lint and
  build; home page at 1280 and 390 px; the README check fails when a block is changed.
- update: after changing an example file, copy it into its README block. After changing a
  version, run `npm run measure` and update the table in README and `OrderWorkflow.tsx`.
- found while writing it, fixed before this branch was merged: the types did not resolve with
  `moduleResolution` `Node16` and `NodeNext` (0.17.1), and a saved pipeline used as a step
  lost its failure types (0.17.2). The example uses 0.17.2.

## Active release — 0.22.0 (2026-12-25)

Branch `release/0.22.0`.

### REL Phase 14 — Version 0.22.0: done

Refs: REL-16, TW-DC-6, REL-MT-22, REL-MT-23

- [x] Version, CHANGELOG, upgrade notes in the README, records of PR 27.
- [x] The steps of `release:check`; comparison with the 0.21.0 package.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `package.json` (modified)

Handoff:

- done: the release branch.
- next: merge; then the owner starts "Release to npm" on main (REL-MT-22).
- blocked: nothing.

## Release — 0.21.0 (2026-12-25)

Branch `release/0.21.0`.

### REL Phase 13 — Version 0.21.0: done

Refs: REL-15, PC-DC-12, REL-MT-20, REL-MT-21

- [x] Version, CHANGELOG, upgrade notes in the README, records of PR 25.
- [x] `release:check`; comparison with the 0.20.0 package.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `package.json` (modified)

Handoff:

- done: merged as `aa17465` (#26) and released on npm on 2026-12-25, with the tag `fp-pack@0.21.0` and the GitHub
  release (REL-MT-20).
- next: REL-MT-21.
- blocked: nothing.

## Release — 0.20.0 (2026-12-25)

Branch `release/0.20.0`.

### REL Phase 12 — Version 0.20.0: done

Refs: REL-14, GC-DC-17, REL-MT-18, REL-MT-19

- [x] Version, CHANGELOG, upgrade notes in the README, records of PR 23.
- [x] `release:check`; comparison with the 0.19.0 package.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `package.json` (modified)

Handoff:

- done: merged as `04de0b5` (#24) and released on npm on 2026-12-25, with the tag `fp-pack@0.20.0` and the GitHub
  release (REL-MT-18).
- next: REL-MT-19.
- blocked: nothing.

## Release — 0.19.0 (2026-12-24)

Branch `release/0.19.0`.

### REL Phase 11 — Version 0.19.0: done

Refs: REL-13, CPL-DC-15, REL-MT-16, REL-MT-17

- [x] Version, CHANGELOG, upgrade notes in the README, records of PR 21.
- [x] `release:check`; comparison with the 0.18.0 package.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `package.json` (modified)

Handoff:

- done: merged as `f9f1f46` (#22) and released on npm on 2026-12-24, with the tag and the GitHub release
  `fp-pack@0.19.0` (REL-MT-16).
- next: nothing.
- blocked: nothing.

## Release — 0.18.0 (2026-12-24)

Branch `release/0.18.0`.

### REL Phase 10 — Version 0.18.0: done

Refs: REL-12, PRED-DC-8, REL-MT-14, REL-MT-15

- [x] Version, CHANGELOG, upgrade notes in the README, records of PR 19.
- [x] `release:check`; comparison with the 0.17.4 package.

Files:
- `CHANGELOG.md` (modified)
- `DESIGN.md` (modified)
- `IMPLEMENT.md` (modified)
- `MANUAL_TEST_CHECKLIST.md` (modified)
- `README.md` (modified)
- `REQUIREMENTS.md` (modified)
- `package.json` (modified)

Handoff:

- done: merged as `76a8ff3` (#20) and released on npm on 2026-12-24, with the tag and the GitHub release
  `fp-pack@0.18.0` (REL-MT-14).
- next: nothing.
- blocked: nothing.

## Release — 0.17.4 (2026-12-23)

Branch `release/0.17.4`.

### REL Phase 9 — Version 0.17.4: done

Refs: REL-11

- [x] Version, CHANGELOG, records of PR 17.
- [x] `release:check`; comparison with the 0.17.3 package.

Files:
- `package.json`
- `CHANGELOG.md`
- `REQUIREMENTS.md`
- `IMPLEMENT.md`
- `MANUAL_TEST_CHECKLIST.md`

## Release — 0.17.3 (2026-12-23)

Branch `release/0.17.3`.

### REL Phase 8 — Version 0.17.3: done

Refs: REL-10

- [x] Version, CHANGELOG, records of PR 15.
- [x] `release:check`; comparison with the 0.17.2 package.

Files:
- `package.json`
- `CHANGELOG.md`
- `REQUIREMENTS.md`
- `IMPLEMENT.md`
- `MANUAL_TEST_CHECKLIST.md`

## Release — 0.17.2 (2026-12-22)

Branch `fix/nested-pipe-types`, on top of `fix/node-types` (0.17.1). The bug is older than
0.17.0; 0.16.0 has it too.

1. [x] **NEST Phase 1 — Types of saved pipelines, tests, docs.** `savedPipeline.ts` holds the
   shared types. 29 assertions that compared the two overloads now compare the one
   signature. Gate: NEST-01, NEST-02, NEST-03. The skill, README and pipe guide say that a
   nested pipeline adds its failures to the result; the skill has a compiled example.
2. [x] **REL Phase 7 — Version 0.17.2.** Gate: REL-09, every part of `release:check`,
   publish dry run.

Handoff:

- validation: 3,200 random pipelines with a computed expected type, a quarter of them with
  one wrong step; before the change most of the valid ones had the wrong type. TS 5.4,
  5.9.3, 6.0.3 and 7.0.2. Type instantiations for 400 pipelines grow by 10%, the check
  time stays the same.
- known, older than 0.17.2 and not changed: an effect that only throws has the type
  `SideEffect<never>` and does not appear in the result type.

Released on npm on 2026-12-23.

## Active release — 0.17.1 (2026-12-22)

Branch `fix/node-types`. The bug is older than 0.17.0; 0.14.0 has it too.

1. [x] **NODE Phase 1 — Declarations, `exports`, packed check.** Gate: NODE-01, NODE-02.
2. [x] **REL Phase 6 — Version 0.17.1.** Gate: REL-08, every part of `release:check`,
   publish dry run.

Handoff:

- validation: Bundler, Node10, Node16, Node18, Node20 and NodeNext, each as ES module and
  CommonJS where both exist, on TS 5.9.3, 6.0.3 and 7.0.2; Bundler, Node10, Node16 and
  NodeNext on TS 5.4. `attw` and `publint` report no error. The packed check fails when
  the CommonJS types or one extension are taken out.
- review of PR 11: `node-types.mjs` can run twice and accepts imports that already have an
  extension; the packed check also emits declarations with Node16 and NodeNext, and works
  with npm 12. The published files did not change.
- known: TypeScript below 5.4 cannot read the types, because they use `NoInfer`. This is
  older than 0.17.1.

Not published on its own: npm goes from 0.17.0 to 0.17.2, which contains it.

## Active release — 0.17.0 (2026-12-22)

1. [x] **REL Phase 5 — Version 0.17.0.** package.json, CHANGELOG heading and README
   upgrade section. Gate: REL-07, every part of `release:check`, publish dry run.

PR 10 was merged and 0.17.0 published on 2026-12-22 (REL-MT-8).

## Active feature — golden path (2026-12-22)

Branch `feat/ax-dx`, part 1 of issue #9, after part 2 below. Parts 3 (README comparison)
and 4 (agent benchmark) have not started.

1. [x] **GP Phase 1 — Rule and skills.** Decision table, five rules and one example in
   SKILL.md; split skill files and the agent add-on follow it. Gate: GP-01, GP-03.
2. [x] **GP Phase 2 — Docs.** README, `fp-pack-full.md`, Pipe Choice Guide, Guide,
   SideEffect Guide, the pipe pages and the AI agent pages, EN and KO. Gate: GP-02.
3. [x] **GP Phase 3 — Diagnostics and guard.** Promise message; table and add-on
   comparison in `check-packed-pipe.mjs`. Gate: GP-04, guard failing on a changed copy.

Handoff:

- validation: 569 tests; type tests; packed consumer on TS 5.9.3, 6.0.3 and 7.0.2 with 68
  doc examples; docs lint and build; the example gives the documented value in all eight
  places; both guards fail when a copy is changed.
- not measured: whether agents follow the rule. That is part 4.
- left for part 3: the top of the README and the home page still present `pipe` and
  `pipeAsync` first. API pages for other functions keep their `pipeAsync` examples.

## Active feature — pipe diagnostics (2026-12-22)

Branch `feat/ax-dx`, part 2 of issue #9.

1. [x] **AX Phase 1 — Measure.** 71 broken pipelines on main: where the error starts and
   what it says.
2. [x] **AX Phase 2 — Fix.** Shared `pipeCheck.ts`, regenerated signatures, new fallback
   in the four pipes and `pipeWithDeps`. Gate: AX-01 to AX-04 and AX-07 tests, failing on
   main.
3. [x] **AX Phase 3 — Compatibility.** `any`/`unknown`/union steps, random calls and docs
   examples compared with main. Gate: AX-05, AX-06.
4. [x] **AX Phase 4 — Docs.** README, Pipe Choice Guide (EN/KO), skills, CHANGELOG.
5. [x] **AX Phase 5 — Silent async misuse.** `runPipeResult` takes a Promise;
   `isSideEffect`/`matchSideEffect` reject one that can hold a `SideEffect`. Gate: AX-08
   and AX-09 tests, failing before the change.
6. [x] **AX Phase 6 — Review fixes.** Type parameters as input, Promise input messages,
   `pipeWithDeps` argument count, nested Promises in `runPipeResult`, wording for
   `pipeAsync`. Gate: AX-10 and AX-11 tests, failing before the change.

Handoff:

- result: the error starts at the failing step in 71 of 71 cases (main: 3); average
  message length 629 → 337 characters. All 92 cases of `pipeDiagnostics.test.ts` fail on
  main's source.
- validation: 569 tests; packed consumer on TS 5.9.3, 6.0.3 and 7.0.2; docs lint and
  build; 3,000 random calls with no wrong verdict and no changed result type; 1,500 random
  calls with a type parameter as input, no wrong verdict (0.16.0 rejects all 624 correct
  ones); 1,681 docs and skills examples from main with the same 425 failing on both. 36 of
  8,415 variables in those failing examples get another type; all depend on undeclared names or implicit `any`.
- cost: type instantiations 333,094 → 380,888 (+14%, new tests included).
- async misuse: `await runPipeResult(pipeAsyncSideEffect(...))` returned the raw
  `SideEffect`, although the docs recommended exactly that call, and the form example in
  `fp-pack-full.md` never showed its validation errors. Owner decision on
  2026-12-22: `runPipeResult` accepts the Promise, the other two reject it in the types.
- known: `SideEffect.of(() => ({ code: 'INVALID' }))` widens `code` to `string`;
  `runPipeResult` as a pipeline step gives `unknown`.

## Active revision — pre-release review fixes (2026-11-07)

1. [x] **RF Phase 4 — Reproduce.** Case matrix on main and branch; add failing
   type regressions for the conditional shapes.
2. [x] **RF Phase 5 — Fix.** ifElse/when/unless declarations. Gate: regressions,
   existing type tests, case matrix.
3. [x] **RF Phase 6 — Docs.** Rewrite failing EN/KO examples; CHANGELOG/README
   migration note. Gate: example corpus comparison.
4. [x] **RF Phase 7 — Integration.** `pnpm release:check`; commit, push to PR #8.

Handoff (complete):

- done: guard overloads of ifElse/unless use `Rest<T, S>` for the false side;
  same-type when/unless overloads take `T` from the input (`NoInfer` result).
  Five regressions in `boundary-inference.type-test.ts` failed first and pass now.
  Rewrote 0.16-breaking examples on 20 EN/KO pages (saved stream pipelines,
  `path` generics, async flatMap/takeWhile sources) and fixed examples that were
  already wrong at runtime (stream flatten inputs, zip row index, append EOF
  check). AI guide: value-first cond example, `ifElse` given a function.
  CHANGELOG/README name the saved stream pipeline change.
- validation: case matrix 12/12, and seven probe result types equal main's;
  `pnpm release:check` (468 tests, build, packed consumer, docs lint/build);
  packed consumer on TS 5.9.3, 6.0.3 and 7.0.2. Example corpus: no example that
  compiled on main fails and no failing example gained an error; failing
  examples 535 → 511 (main 611). The two changed AI guide examples are pseudo
  code with undefined names and fewer errors than on main.
- known: 511 examples still fail on both main and this branch, mostly fragments
  with undefined names; older mistakes such as TypeUsage's explicit
  `curriedFilter<User>` are outside this revision.

## Active revision — 0.15 parity for inference (2026-11-07)

1. [x] **RF Phase 8 — Measure.** Compile the 1,802 examples from main's docs on
   0.15 and 0.16 source; compare compile results and every top-level variable type.
2. [x] **RF Phase 9 — Conditionals.** One overload family (RF-DC-5); RF-06
   regressions failed on the old declarations first.
3. [x] **RF Phase 10 — Saved stream pipelines.** FirstOutput in all pipes
   (RF-DC-6), public stream types (RF-DC-7); RF-07 regressions failed first.
4. [x] **RF Phase 11 — Integration.** release:check, TS 6.0/7.0 consumer, both
   example corpora, docs for iterator-ending saved pipelines.

Handoff (complete):

- result: 0.15 examples on 0.16 keep 3,728 variable types and improve or
  correct the rest; the 17 that gain `unknown` are generic partials shown with
  their constraint, intended rejections (async callbacks on sync sources, `path`
  output generics) or explicit `any` inputs. Compile results: 4 intended
  rejections, 17 examples that only compile on 0.16.
- before this revision: exporting a saved stream step such as
  `filter((n: number) => ...)` failed declaration emit with TS2742 in consumers.
- validation: release:check (468 tests, build, packed consumer with 59 examples,
  docs), packed consumer on TS 6.0.3/7.0.2, case matrix 12/12, inline tap
  probes 8/8 equal to 0.15, branch example corpus with no new failures.
  Type-check instantiations 327,523 → 333,083 (+1.7%, new fixtures included).

## Active release — 0.16.0 (2026-11-07)

Branch `ccr-80cfc3e1-vwp61m`, baseline `5ba6b88`.

1. [x] **REL Phase 0 — Contracts.** REL-* sections in the four documents.
2. [x] **REL Phase 1 — Version.** package.json, CHANGELOG, README, guides and
   playground labels; remove private hosting details. Gate: grep.
3. [x] **REL Phase 2 — Workflow.** release.yml and the version check. Gate:
   actionlint; version check against npm for new, published, lower and
   prerelease versions.
4. [x] **REL Phase 3 — Integration.** `pnpm release:check`; commit, push, PR to main.
5. [x] **REL Phase 4 — Docs deployment.** docs.yml (REL-06). Gate: actionlint;
   rehearse build, replace and commit against a local gh-pages checkout.

Handoff (complete):

- done: version 0.16.0 in package.json, CHANGELOG, README (new upgrade section
  holding the former unreleased notes), AI guides and playground labels.
  `.github/workflows/release.yml` (manual dispatch, main only) and
  `scripts/release-version-check.mjs`. Private demo host details removed.
- validation: `pnpm release:check` (468 tests, build, packed 0.16.0 consumer with
  59 examples and ESM/CJS, docs lint/build); `npm publish --dry-run` shows
  fp-pack@0.16.0; actionlint 1.7.12 clean. The version check against the live
  registry: 0.16.0 publishes, 0.15.0 is a no-op notice, 0.14.9 and
  0.16.0-beta.1 fail, an unpublished package publishes.
- manual: REL-MT-1 to REL-MT-6 need the owner (npm setting, GitHub runs, docs).

## Active revision — combined-branch review fixes (2026-10-23)

Branch `ccr-80cfc3e1-vwp61m`, baseline `2958e5d` (467 tests, types pass).

1. [x] **RF Phase 0 — Contracts.** Add RF-* sections. Gate: baseline green.
2. [x] **RF Phase 1 — Reproduce and fix.** Add zip/zipWith pending-read rejection
   regressions and confirm they time out first; add the shared cleanup helper.
   Gate: new and existing stream tests.
3. [x] **RF Phase 2 — Docs.** Compose signature block and CHANGELOG. Gate:
   compiler probe of the documented alternatives.
4. [x] **RF Phase 3 — Integration.** Types, full tests, build, packed consumer,
   docs lint/build; commit and push.

Handoff (complete):

- done: `closeAsyncPair` in `src/stream/utils.ts` (internal) serves zip/zipWith.
  The new regression timed out at 2s before the fix and passes after it; existing
  early-termination and cleanup-failure tests are unchanged. EN/KO compose pages
  show the checked right-to-left signatures and the dynamic-list replacement;
  the KO page gained the Type Signature section the EN page already had.
- validation: source types and generated-signature check; 468 tests in 167
  files; library build; packed TS 5.9.3 consumer with 59 marked examples and
  ESM/CJS runtime; docs lint and build; `git diff --check`. Compiler probe: a
  mutable tuple, an `as const` tuple and `reduceRight` all type-check.
- manual: RF-MT-1/2 are not signed off; automated coverage above only.

## Active feature — interactive playground (2026-10-23)

Branch `feat/inference-playground`, baseline `3e46200`.

1. [x] **PG Phase 0 — Contracts/baseline.** Align PG-* docs. Entry: clean curryN
   branch. Gate: inherited source types/runtime and docs type-check.
2. [x] **PG Phase 1 — Implementation.** Build typed scenario engine, six-lab UI,
   presets/challenges, real compiler worker and docs discovery. Gate: source
   baseline plus docs types, deterministic expected runtime and compiler cases.
3. [x] **PG Phase 2 — Test Hardening.** Cover default/undefined/zero/rest/reuse,
   empty collections, optional reads, streams/cleanup, effect early exit,
   positive/negative compiler examples, async supersession and recovery.
   Gate: source baseline, scenario/compiler suite, accessible responsive browser
   interaction when available.
4. [x] **PG Phase 3 — Integration Test.** Docs lint/type/build, packed consumer
   baseline, root-relative hosted build, browser/asset smoke, commit/push,
   private Site deployment and ctxbin handoff readback. Gate: evidence recorded,
   remote HEAD verified, ready-to-open URL and known limitations documented.

Handoff (complete):

- done: all PG phases. Six labs, 21 independent runtime presets, random/reset,
  eight editable positive/negative examples, the actual compiler worker,
  supersession protection and cleanup are implemented. Baseline 414 tests/types
  passed; 23 new scenario/session and 30 real compiler tests were added.
- validation: all 467 tests in 167 files, source types, docs types/lint pass.
  Standard `/fp-pack/` docs build and standalone `/` build pass. Installed ESM/CJS
  metadata/runtime and TS 5.9.3 consumer/declaration emission pass with 59 existing
  marked documentation examples. No library behavior or dependency changes.
- browser: Chromium against dev and production builds passed desktop 1440x1000,
  mobile 390x844 and narrow 320px: all 21 UI checks, actual worker valid/invalid
  examples and edited code, sliders/toggles, zip cleanup, curry reuse/zero,
  random/reset, async supersession, language/docs navigation and worker network
  failure followed by successful retry. No unexpected console/page errors or
  horizontal overflow.
- deployment: a standalone build (`npm run demo:build`) of implementation
  `bf7212c` was deployed to an owner-private demo host for sign-off. Its address
  and hosting identifiers live in the private handoff, not in this repository.
- next: owner can exercise the private demo; implementation is complete. This
  documentation checkpoint follows the implementation commit. Final pushed HEAD
  and continuation are saved/read back under ctxbin
  `fp-pack/feat/inference-playground`; parent `fp-pack/feat/curry-n` points there.
- blockers: none. On-demand compiler worker is 7.1 MB uncompressed; first check
  may take longer. Existing docs chunk warning remains. No release, main merge,
  PR, version or dependency changes. Parent is curryN `3e46200` (still unmerged).

## Active feature — curryN (2026-10-23)

Branch `feat/curry-n`, baseline `6727836` (completed inference feature).
Follow REQUIREMENTS CN-* and DESIGN CN-DC-*. Every phase runs
`npm run test:types` and `node_modules/.bin/vitest run` as baseline gates.

1. [x] **CN Phase 0 — Contracts/baseline.** Read ctxbin handoff and requested
   doc-driven skill/rule. Resolve the four documents and verify inherited tests.
   Exit: documented call policy and baseline 403 tests/types pass.
2. [x] **CN Phase 1 — Implementation.** Add failing runtime/type cases, then
   collector, checked tuple types and exports. Exit: CN-01–07 regressions and
   baseline pass; library/declaration build and installed consumer pass.
3. [x] **CN Phase 2 — Test Hardening.** Exercise 0/32, optional+rest combinations,
   empty/grouped/reused calls, explicit undefined, literal/Promise/callback types,
   invalid/union counts, uncertain spreads and all pipe modes. Exit: paired
   positive/negative cases and baseline pass; type-cost evidence recorded.
4. [x] **CN Phase 3 — Integration Test.** Add the fixture and marked documentation
   examples to the installed consumer; update EN/KO routes/search/sidebar,
   README/changelog and authoring guidance. Exit: baseline, build, ESM/CJS,
   TS 5.9/6.0/7.0 installed declaration checks and docs lint/build pass. Commit,
   push feature branch, then save and read back ctxbin handoff.

Handoff:

- done: all CN phases. The inherited 403 tests/types passed before the new
  regressions failed on the missing API. Final source types, generated-signature
  check and all 414 runtime tests (165 files) pass. Library/declaration build,
  installed ESM/CJS execution, exported inferred partials and 59 marked README/
  EN/KO examples pass consumer type/declaration checks on TS 5.9.3 / 6.0.3 / 7.0.2
  with exact optional properties. Docs lint/build and git diff --check pass.
- decisions validated: a never[] callable constraint retains default parameter
  inference without contextual any. A public stage interface fixes TS4023 for
  exported inferred partials. Function unions intersect their valid prefixes and
  consume each possible remaining signature; applying NoInfer to the completed
  guard preserves branch distribution. Arbitrary generic extraction and
  uncertain-length spreads retain unknown instead of inventing a precise result.
- cost: whole-corpus instantiations 275,788 → 326,411 (+18.4%, new fixture included).
- next: optional interactive IDE/browser checks and owner review. Implementation
  is complete. Final pushed HEAD and continuation notes are recorded in ctxbin
  `fp-pack/feat/curry-n`; the parent context points to this follow-up.
- blockers: none. Latest implementation commit `343f12e` (hardening), original
  implementation `b149416`; this integration/documentation checkpoint follows.
  Parent is `feat/inference-usability` at `6727836`; main remains unmerged.
- environment: ctxbin credentials remain outside git; use NODE_USE_ENV_PROXY=1
  here. No version or dependency changes, main merge, publication or PR creation.

## Active work — 2026-10-22

Branch `feat/inference-usability`, baseline `b9a92e0`. Follow REQUIREMENTS IU-* and
DESIGN IU-DC-*. The root four-document set is canonical; dated sections below are
historical and do not prescribe changes to the current implementation.

Baseline for every phase: `npm run test:types` and `node_modules/.bin/vitest run`.
Build/consumer gate for each implementation phase: `npm run build` then
`npm run test:package`. These run the same underlying scripts as the pnpm commands
without pnpm 11's environment-specific automatic dependency reinstallation.

1. [x] **IU Phase 0 — Baseline and contracts.** Entry: clean baseline, review
   reproduced failures. Align the four documents, record decisions, add regression
   cases before their fixes. Exit: baseline verified; failing cases attributable
   to the documented contracts. Baseline: types/runtime and existing build/consumer evidence.
2. [x] **IU Phase 1 — Data transformations.** Fix evolve/merge/path/flatten,
   optional property access, defaults, readonly inputs and narrowing. Entry:
   decisions resolved and regression failures recorded. Exit: IU-01–05 and
   baseline plus build/consumer pass with precise inferred output checks.
3. [x] **IU Phase 2 — Stream contracts.** Repair deferred generics/returned
   overloads, async-mode declarations and guards, iterable detection and guard
   narrowing. Entry: Phase 1 green. Exit: IU-06–07 and baseline plus build/consumer
   pass, including sync/async and stored-step tests.
4. [x] **IU Phase 3 — Composition and boundaries.** Repair compose validation,
   staged branch/curry declarations, supported generic pipe entry and effect
   matching. Entry: Phase 2 green. Exit: IU-08–10 and baseline plus build/consumer
   pass; inference boundaries documented without unchecked overloads.
5. [x] **IU Phase 4 — Test Hardening.** Entry: implementation phases green.
   Exercise cross-mode combinations, optional/readonly/union/defaults, iterator
   cleanup, invalid calls, callback types and source test cost. Remove corrective
   casts from the newly covered usability scenarios. Exit: IU-11 and baseline
   pass; no unexplained any/unknown/never in positive examples.
   Include optional transformation tables, symbol merge keys, saved callbacks on
   Promise elements, accumulator mode rejection and both zip cleanup paths.
6. [x] **IU Phase 5 — Integration Test.** Entry: hardening green. Add packed
   consumer checks, run library/declaration build, ESM/CJS package checks, docs
   lint/build and supported compiler matrix when available. Update README,
   changelog and affected EN/KO guidance. Exit: IU-12; all executed results and
   remaining manual checks recorded; working tree review completed.

### Current handoff

- done: Phase 0 baseline (388 runtime tests/types); Phase 1 regression failures
  reproduced before fixes, then types, 393 runtime tests, build and installed
  consumer passed. Required property reads and readonly function inputs required
  corresponding precise expectation updates in historical tests. Removed unsafe
  explicit path-output type arguments from their consumers. `drop(0)` retains
  reference identity, so its readonly input overload returns a readonly array.
- done: Phase 2 source-derived stream signatures preserve inline inference and
  stored partial applications across sync/async inputs. Async predicates and
  accumulators require async input; untyped sync misuse throws a clear error.
  Strings are iterable, deep flattening keeps string leaves atomic, and zip closes
  both inputs. Types, 398 runtime tests, build and installed consumer passed.
- done: Phase 3 regression cases failed before fixes. Staged branch results,
  guard narrowing, heterogeneous cond/fold results, grouped curry calls, checked
  compose fallbacks and effect matching now infer precisely. Tuple-constrained
  unary signatures preserve generic relationships in pipe/pipeAsync while
  retaining optional/zero/from entries. Effect pipes retain their existing
  overloaded effect-input protocol. Types, 399 runtime tests, build and installed
  consumer passed.
- done: Phase 4 added cross-mode, readonly/default, optional/union/path, symbol,
  negative callback/accumulator and iterator cleanup regressions. Fixed absent
  evolve transforms, readonly array defaults, required array-property paths and
  symbol deep merge. Homomorphic deep-value mapping preserves symbol names during
  declaration emission. Types, 403 runtime tests, build and installed consumer pass.
- done: Phase 5 expanded the packed consumer to all four new inference fixtures
  plus 50 marked README/EN/KO examples, compiled verbatim. TS 5.9.3 / 6.0.3 /
  7.0.2 pass consumer checks and declaration emission with exact optional types;
  source checks on all three also passed during integration. Optional-merge
  assertions check readable values and key optionality independently because
  compiler versions differ in whether implicit undefined is displayed as an
  explicit optional write type. Installed ESM/CJS execution, library/declaration
  build, docs lint/build, final source types and all 403 runtime tests pass.
  Integration also tightened stream.flatten's sync/async inner-iterable contract.
  The review and remaining inference boundaries are in
  `research/inference-usability/README.md`. No version/dependency changes.
- cost: baseline whole corpus 232,065 instantiations; final whole corpus including
  new regressions 275,788 (+18.8%). Timing is not treated as a stable benchmark.
- done: feature branch pushed to origin and remote head verified at `90afb0b`.
- next: implementation is complete. Interactive IDE/browser sign-off remains a
  separate manual check; owner review and a future release use this feature branch.
- blockers: none. Credentials are stored only in the environment's private ctxbin
  configuration, outside the repository. ctxbin needs `NODE_USE_ENV_PROXY=1` here.
- latest implementation/integration commit: `90afb0b` (Phase 5). This final
  handoff checkpoint is documentation-only. Phase 4: `cc6f7aa`;
  Phase 3: `2c8c17b`; Phase 2: `0b21119`;
  Phase 1: `f79a00f`; contracts: `13385a8`; baseline: `b9a92e0`.

## Historical plan — Pipe Soundness & Variant Consolidation

Source of truth: `REQUIREMENTS.md` (what), `DESIGN.md` § Pipe Soundness Revision (how and decisions), `MANUAL_TEST_CHECKLIST.md` (release gate).

## Active release preparation — 0.15.0 (2026-10-02)

1. [x] Update version, packaged files, and automatic publication validation/build scripts; repair CommonJS entry points while retaining browser UMD paths.
2. [x] Align README, changelog, EN/KO site and AI guidance with migration requirements, precise effects and the 32-step contextual inference boundary.
3. [x] Harden installed-tarball checks for versioned metadata/guidance, ESM and CommonJS exports and declaration emission.
4. [x] Run the publication dry run, documentation checks and compiler matrix against the release artifact; record results and remaining owner actions.

Exit: a merge followed by dependency installation and `npm publish` requires no manual version edit or build. No publication, tag or remote merge is performed by this task. Historical IDE and remote CI sign-off items below remain separately recorded.

## Active follow-up — inference-first hardening (2026-10-02)

Entry: `a00dcd7`, clean tree; review reproduced remaining inference/safety gaps. These phases take priority over the historical release checklist below.

1. [x] **Regression baseline:** paired positive/negative tests for long unannotated chains, all wrapper modes/aliases, `from()`, and optional entries; confirmed failures before implementation.
2. [x] **Signature implementation:** 32 generated contextual steps, checked fallback with no contextual `any`, unified wrapper inference/validation, preserved entry call shapes. Existing and added type tests pass.
3. [x] **Test hardening:** exercised inference cutoff/fallback, curried helpers, readonly/union inputs, effect unions and dependency intersections; existing overloaded/generic probes checked during review. Type/runtime suites pass; comparable cost +14.8%.
4. [x] **Integration:** declaration build and isolated packed consumer for main/stream exports, including exported wrappers; EN/KO migration guidance and examples updated and compiled against the packed package.

Exit: new failures fixed with no added annotations in positive examples; default/alias wrappers equivalent; known inference boundaries documented; all executed checks recorded. Release/publish and remote branch-protection changes are separate work.
Reproduction kit: `research/pipe-soundness/` (`reproduce.sh baseline|candidate`).

Global baseline gate (run at the end of every phase):

```bash
pnpm test:types          # tsc --noEmit (repo TS version)
pnpm vitest run          # runtime tests
pnpm build
node scripts/check-packed-pipe.mjs  # optional args: paths to additional tsc entrypoints
```

`research/pipe-soundness/reproduce.sh` and its transforms reproduce intermediate historical experiments; they are not the current implementation generator. Use `scripts/generate-pipe-overloads.mjs` and its `--check` mode for current signatures.

---

## Phase 0 — Decisions (blocking)

- [x] Resolve DC-1 … DC-6 in `DESIGN.md` (check the box and record the chosen option inline).
- [x] Mark `next.md` as superseded (header line pointing to `REQUIREMENTS.md`) or delete it.

Exit criteria: no `[ ]` left in the DESIGN decision checklist, or the remaining items are explicitly deferred with a target version.

## Phase 1 — Red tests first

- [x] Add `src/implement/composition/pipe.soundness.type-test.ts`, porting `research/pipe-soundness/probe.ts` (P1–P12).
- [x] Add async / SideEffect counterparts of P1, P3, P7, P8 for `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect`.

Baseline tests: the new file **fails** on current code (expected: unused `@ts-expect-error` at P1/P2/P3/P8/P12, P7 assertion). Commit with `// @ts-expect-error` cases intact so the failure is visible; or land together with Phase 2 if CI must stay green.
Exit criteria: failure list matches `reproduce.sh baseline` exactly.

## Phase 2 — Sound overloads (Changes 1–4) on the four permissive pipes

Files: `composition/pipe.ts`, `async/pipeAsync.ts`, `composition/pipeSideEffect.ts`, `async/pipeAsyncSideEffect.ts`.

- [x] ~~Remove the local `NoInfer` shim~~. Kept the shim instead (hover hygiene, no min-TS bump; DESIGN Change 1).
- [x] Change the first data-first step to `NoInfer<A>` in all 10 data-first overloads.
- [x] Add `PipeCheckFrom`. Replace the `PipeCheckWithInput` data-first fallback with the diagnostic overload, placed **last** before the implementation.
- [x] Delete the untyped catch-all overload.
- [x] Delete `PipeCheckWithInput` if it is no longer referenced.

Baseline tests: Phase 1 tests are green. All existing `*.type-test.ts` are green **except** `pipeWithDeps.type-test.ts` (expected to fail until Phase 3, per experiment v11).
Exit criteria: `reproduce.sh` shows the same results as the in-repo `pnpm test:types` (apart from `pipeWithDeps`).

## Phase 3 — Brands for `pipeWithDeps` dispatch (Change 5)

- [x] Add a unique brand to `pipe`, `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect`, `pipeSideEffectStrict`, `pipeAsyncSideEffectStrict`. Keep `__pipe_strict` and `__pipe_async_strict`.
- [x] Update `pipeWithDeps.ts` overloads to match on brands (`typeof x` already includes the brand once exported branded). Check overload order.
- [ ] Runtime: brands are non-enumerable `defineProperty`. Add one vitest check that `pipe.length` and call behavior are unchanged.

Baseline tests: `pnpm test:types` has 0 errors. `pipeWithDeps.test.ts` and `pipeWithDeps.type-test.ts` are green.
Exit criteria: candidate results equal experiment v13 (0/0/0).

## Phase 4 — Consolidation (per DC-1 / DC-2)

- [x] (DC-1) Re-implement `pipeStrict` / `pipeAsyncStrict` as branded aliases of `pipe` / `pipeAsync`, with JSDoc `@deprecated Use pipe — it is now strict by default.`
- [x] (DC-2 = B) Apply S1+S2 (`transform_strict.py`, `sideeffect_precise.py --collapse`) to `*SideEffectStrict`. Make `pipeSideEffect` / `pipeAsyncSideEffect` the precise implementation and turn `*SideEffectStrict` into `@deprecated` branded aliases.
- [x] (DC-2 = B) Rewrite the ~50 `Equal<…>` expectations in `pipe*.type-test.ts` / `runPipeResult.type-test.ts` to the precise types. Every rewritten expectation must be *narrower than or equal to* the old one; add an `Extends<New, Old>` assertion next to each as a compatibility guard.
- [x] (DC-2 = B) Rework `pipeWithDeps` dispatch and `ValidateStep` for the merged SideEffect variants. This covers the 6 `pipeWithDeps` errors in `reproduce.sh se4`.
- [-] ~~(DC-2 = C, 1.0 only)~~ Rejected (philosophy). Additionally apply `--fnfirst --anyguard` and alias `pipe` / `pipeAsync`. Resolve the "SideEffect into an effect-free pipeline" regression (2 tests) first.
- [x] Remove the now-dead code from the strict files (the ~570 lines of overloads each).
- [x] Docs corpus check: extract code samples from `docs/src/pages/*.tsx`, `README.md`, `fp-pack-full.md`, and `skills/fp-pack/**` and type-check them against the new build (a script or a manual pass). Record any sample that changes from compile to error.

Baseline tests: all type-tests are green, including the `pipeStrict` `@ts-expect-error` cases now served by the alias (experiment v14).
Exit criteria: the public export list is unchanged (aliases kept). Bundle size is equal or smaller (`pnpm build` and compare `dist/index.mjs`).

## Phase 5 — Toolchain & TS matrix (DC-4 / DC-5)

- [x] CI job matrix: `typescript@5.9.3`, `@6.0`, `@7.0.2`. Done on 2026-12-24 with the packed check in place of
  `tsc --noEmit -p .` for 6.0 and 7.0 (CI-DC-2).
- [ ] Consumer smoke job on the oldest TS version currently supported (DC-4: unchanged) that type-checks `dist/index.d.ts` usage only.
- [ ] (DC-5) Check that `vite-plugin-dts` works under TS 7 before switching the devDependency.
- [ ] (DC-5) Fix the pre-existing TS6196 in `sideEffect.ts` (`runPipeResult<T, R>` overload) without breaking explicit-generic call sites.

Baseline tests: all matrix jobs are green.
Exit criteria: the matrix is required in branch protection.

## Phase 6 — Documentation

- [~] `DESIGN.md`: the 0.14 architecture sections now carry a banner pointing to the revision; a full rewrite is deferred. Move the "Pipe Soundness Revision" content into the main architecture sections. Rewrite the Variants Matrix, the Design Philosophy item 3, and the Completeness Statement. Keep the superseded notes as a short history.
- [x] Docs site: `PipeChoiceGuide(_ko)`, `Pipe(_ko)`, `PipeStrict(_ko)`, `PipeAsync(_ko)`, `PipeAsyncStrict(_ko)`, `Guide(_ko)`, `Home(_ko)`, `Sidebar`, `Layout`, `apiData.ts`.
- [x] `README.md`, `fp-pack-full.md`, `fp-pack-agent-addon.md`, `skills/fp-pack/SKILL.md`, `skills/fp-pack/constraints/core-rules.md`: default pipes check compatibility and infer precise effects; all `*Strict` names are deprecated compatibility aliases.
- [x] Release notes for 0.15.0 with a migration section (code that silently became `never` / `any` now errors).

Baseline tests: `pnpm docs:build` and `pnpm docs:lint` pass.
Exit criteria: `grep -rn "pipeStrict" docs README.md skills` only hits deprecation notes.

## Phase 7 — Test Hardening

- [ ] Negative-case sweep: for every curried util used in `pipe.util.*.type-test.ts`, add one mismatched-step `@ts-expect-error`.
- [ ] Edge cases: generic step (`identity`), overloaded step function, optional-param step `(x?: number)`, default-param step `(a, b = 1)`, `readonly T[]` → `T[]` (must error), `any` / `unknown` input, `as const` input, `from()` in the middle of a pipeline.
- [ ] Error-message snapshot: compile P1 and P3 in a fixture and assert the `PipeError<…>` text appears (guards DC-3 and FR-8).
- [ ] Perf guard: record `--extendedDiagnostics` instantiations for the type-test project. Fail if they grow more than 20% over the Phase 3 number (baseline 220,851 on TS 5.9).

Exit criteria: all green on the TS matrix.

## Phase 8 — Integration Test

- [ ] `pnpm build`, then `npm pack`, then install the tarball into a fresh consumer project (TS 5.4, 5.9, 7.0). Type-check a consumer file covering all 4 (or 6) pipes, `pipeWithDeps`, and the `fp-pack/stream` entry.
- [ ] Run the `demo/` app type-check against the packed build.
- [ ] Run `MANUAL_TEST_CHECKLIST.md`.

Exit criteria: all manual checks pass and the release is tagged.

---

## Status Log

### 2026-10-02 — 0.15.0 prepared for owner publication
- Completed: package version 0.15.0, normalized repository metadata, packaged CHANGELOG, README publishing/migration instructions, EN/KO guide and API corrections. CommonJS exports now use `.umd.cjs`, with browser `.umd.js` paths preserved. Type-test declarations are excluded from dist; skills/addon versions are stamped during build.
- Automation: `prepublishOnly` runs `release:check` (type/runtime tests, build, installed-tarball smoke, docs lint/build). The smoke script explicitly disables inherited dry-run flags only for local packing/installing so `npm publish --dry-run` tests real consumer artifacts without uploading.
- Validation: full `npm publish --dry-run` passed with 388 runtime tests in 162 files, source types, library/declaration builds, packaged ESM/CommonJS main and stream checks, and docs lint/build. The 0.15.0 tarball also passed consumer type checking and declaration emission on TS 5.9.3 / 6.0.3 / 7.0.2. Eleven README and EN/KO snippets compiled against the installed 0.15.0 package. `git diff --check` passed.
- Next: owner reviews/merges into main, installs the lockfile dependencies, then runs `npm publish` with package credentials. Hosting deployment, tagging, remote CI/branch-protection and the historical interactive IDE sign-off are separate owner actions.
- Blockers: none for publication preparation. Latest commit: `a00dcd7`; changes remain in the working tree. No upload, merge, tag or push was performed.

### 2026-10-02 — Inference-first follow-up complete locally
- Completed: 32-step contextual signatures on all four pipes and `pipeWithDeps`; safe typed fallbacks; identical default/Strict wrapper signatures; repaired `from()` validation and optional/default entries; preserved effects from initial values in long typed chains. Added public `PipeWithDeps` type so inferred exported wrappers emit declarations without user annotations. Renamed unused `runPipeResult` type parameter to `_T` without changing positional generic arguments.
- Tests: new `pipe.inference.type-test.ts` paired positive/negative regressions fail before and pass after; full TS 5.9.3 / 6.0.3 / 7.0.2 checks pass. Runtime 388/388 (162 files). Build + declarations, docs lint/build pass. `check-packed-pipe.mjs` passes consumer type checking and declaration emission on all three compilers, plus packaged ESM/stream runtime checks. Ten updated EN/KO wrapper examples compile against the packed package.
- Cost: 126,084 → 144,800 instantiations with the existing corpus (+14.8%, within 20% budget); 232,065 including the new boundary regressions. Runtime algorithms are preserved.
- Decisions: inference remains the primary UX requirement; Strict names remain compatibility aliases. Contextual inference is bounded to 32 steps after the first argument, and longer inline chains should compose smaller pipelines. No claim of arbitrary-length inference or safety through explicit `any`/unchecked assertions.
- Next: review this diff; CI automation, the historical full per-utility sweep, editor/manual release sign-off, version bump and publication remain release work.
- Blockers: none for this follow-up. Latest commit: `a00dcd7`; follow-up changes are in the working tree.

### 2026-10-01 — Research complete, docs drafted
- Completed: Issue #5 root-cause analysis. TS 5.9/6.0/7.0 comparison (no inference difference). Candidate validated in scratch (v13/v14 = 0 errors on all three TS versions). Reproduction kit at `research/pipe-soundness/`. REQUIREMENTS/DESIGN/IMPLEMENT/MANUAL_TEST_CHECKLIST drafted.
- Next step: Phase 0 (owner resolves DC-1 … DC-6).
- Blockers: none technical. Waiting on decisions.
- Latest commit: `fe36dc5` (docs not yet committed).

### 2026-10-01 — SideEffect consolidation experiments (DC-2)
- Completed: S0–S6 experiments. Added `reproduce.sh se4|se2`, `transform_strict.py`, `sideeffect_precise.py`. The 4-pipe model has no inference regressions (only expectation changes + `pipeWithDeps`). In the 2-pipe model all pure pipe type tests pass, with 2 SideEffect-input regressions. Runtime suite 386/386 in both.
- Next step: owner chooses DC-2 A/B/C.
- Blockers: none.

### 2026-10-01 — 4-pipe model implemented (branch `feat/pipe-soundness`)
- Completed: Phases 0–3 and the code part of Phase 4. `pipe`/`pipeAsync` are sound. `pipeSideEffect*` are sound and precise. All four `*Strict` are deprecated branded aliases. `pipeWithDeps` has 4 modes. `pipe.soundness.type-test.ts` was added. ~50 expectations were rewritten with `Legacy` compatibility guards. Net −2,247 lines in `src`.
- Verified: `tsc --noEmit` has 0 errors on TS 5.9.3 and 6.0.3. On TS 7.0.2 the only error is a pre-existing `runPipeResult` unused type param (TS6196, untouched file; see DC-5). vitest 386/386. `vite build` + dts OK.
- Not done yet: Phase 4 docs-corpus check, Phase 5 CI matrix, Phase 6 user-facing docs (README, docs site EN/KO, skills, fp-pack-full / agent-addon), Phase 7 hardening, Phase 8 integration (npm pack consumer).
- Next step: Phase 6 docs.
- Blockers: none.
- Latest commit: `fe36dc5` (branch changes not yet committed).

### 2026-10-01 — Unified signatures + Phase 6 docs (uncommitted on `feat/pipe-soundness`)
- Docs corpus check found that function-first pipelines with inline lambdas in generic helpers (`pipe(double, tap((x) => …))`) had never inferred; 0.14 hid it behind the `any` catch-all. A first fix (plain function-first group) broke data-first stream examples (overload pre-typing). Final fix: one signature per arity for both call styles (`research/pipe-soundness/unified.py`); `NoInfer`, `ValidateFn` and the ZeroFn/FromFn groups are gone. `any` input is data (`IsFn`).
- `pipeWithDeps(pipeSideEffect*)` keeps 0.14 argument handling; deprecated `*SideEffectStrict` aliases dispatch to a checked mode.
- Docs: site EN/KO (~45 pages), README, fp-pack-full, agent addon, skills updated; CHANGELOG added; ~30 docs examples rewritten (data-first / typed wrappers / real bug fixes).
- Verified: tsc 0 on TS 5.9 and 6.0 (TS 7.0: pre-existing `runPipeResult` TS6196 only), vitest 386/386, build + dts OK, docs build + lint OK, docs corpus 502 → 357 errors, instantiations 214k → 126k.
- Next step: commit; then Phase 5 (CI matrix), Phase 7 hardening, Phase 8 `npm pack` consumer test.
- Blockers: none.
