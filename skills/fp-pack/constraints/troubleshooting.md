# Troubleshooting Type Errors (Fast Checks)

Read a pipe error in this order:

1. The error starts at the step that does not fit. The steps before it are fine.
2. If the message contains `PipeError<"...">`, do what the quoted text says:
   - `Step N receives a Promise. Use pipeAsyncSideEffect`: change the pipe.
   - `Step 1 receives a Promise. Await the input before the pipe`: pass `await value`, not a Promise. If it adds `and use pipeAsyncSideEffect`, change the pipe too.
   - `Step N receives a SideEffect. Use pipeSideEffect` (or `pipeAsyncSideEffect`): change the pipe.
   - `Step N needs more than one argument. Wrap it: (value) => step(value, ...)`. In `pipeWithDeps`: `more than two arguments`, `(value, deps) => step(value, deps, ...)`.
   - `Await the pipeline before isSideEffect` (or `matchSideEffect`): pass `await pipeline(input)`.
3. A lambda without a parameter type hides the `Step N ...` texts. The compiler then only says, for example, `Property 'id' does not exist on type 'User | SideEffect<...>'`. First look where that is:
   - In a step, and the type has a `SideEffect<...>`: change the pipe to `pipeSideEffect`, or to `pipeAsyncSideEffect` if a step is async.
   - In a step, and the type is a `Promise<...>`: change the pipe to `pipeAsyncSideEffect`. No pipe awaits its input: for a Promise there, pass `await value`.
   - After the pipe, on its result: do not change the pipe. Await an async pipeline, then handle the result with `matchSideEffect`.
4. Otherwise compare the two types in the message: the step's input and the value it receives.
   Fix that step or convert the value in a step before it. Do not cast with `as`.

A step or value typed `any` turns the checks off for the step after it.

Then check:

- Is every step unary? (Pipelines expect one input each.)
- Are you using array/iterable helpers (`map`, `filter`, `reduce`) on non-arrays?
- Did you forget a default case in `cond` (`[() => true, () => ...]`)?
- Are you returning `SideEffect` from a `pipe` pipeline? (Use `pipeSideEffect`, or `pipeAsyncSideEffect` if a step is async.)
- Are you calling `runPipeResult` inside a pipeline? (Move it to the boundary.)
- Is a step async in `pipe` or `pipeSideEffect`? (Use `pipeAsyncSideEffect`.)
- Did a data-last generic fail to infer? (Use `pipeHint` or a tiny wrapper.)
- Are you using `from()` for constants only, not normal input?
- Is a DOM/imperative step inside the pipeline? (Move it to the edge or use `tap`.)
- Check `dist/index.d.ts` / `dist/stream/index.d.ts` for the expected signature.

If the error persists, reduce the pipeline to the smallest failing step and add types there first.
