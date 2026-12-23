// Runs the cases of one task against ./solution.ts, in its own process. Prints one JSON line.
import { isDeepStrictEqual } from 'node:util';
import { world } from './world.ts';

const { cases } = await import('./tests.ts');
const results = [];
for (const { name, kind, answers = {}, run, expect, calls } of cases) {
  world.calls = [];
  world.answers = Object.fromEntries(Object.entries(answers).map(([key, list]) => [key, [...list]]));
  let reply;
  let error;
  let threw = false;
  try {
    reply = await run();
  } catch (caught) {
    threw = true;
    error = caught;
  }
  const outcome =
    kind === 'exception'
      ? !threw ? 'hidden' : error !== expect ? 'changed error' : 'ok'
      : threw ? 'escaped'
      : isDeepStrictEqual({ ...reply }, expect) ? 'ok'
      : kind === 'failure' && !(reply?.status >= 400) ? 'hidden' : 'wrong reply';
  results.push({
    name,
    kind,
    outcome: outcome === 'ok' && !isDeepStrictEqual(world.calls, calls) ? 'wrong calls' : outcome,
    ...(threw && error !== expect ? { error: String(error) } : {}),
  });
}
console.log(JSON.stringify(results));
