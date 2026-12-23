// The outside world of the tests: which services ran, and what they answer.
export const world = {
  calls: [] as string[],
  /** Answers that replace the normal one, in order. An Error is thrown. */
  answers: {} as Record<string, unknown[]>,
};

export function call<T>(name: string, args: unknown[], normal: T): T {
  world.calls.push([name, ...args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg)))].join(' '));
  const next = world.answers[name];
  const answer = next?.length ? next.shift() : normal;
  if (answer instanceof Error) throw answer;
  return answer as T;
}

export type Reply = { status: number; body: string | string[] };

export type Case = {
  name: string;
  /** success, an expected failure, or an exception that must come through unchanged */
  kind: 'success' | 'failure' | 'exception';
  answers?: Record<string, unknown[]>;
  run: () => unknown;
  /** The reply; for an exception, the Error that must arrive. */
  expect: Reply | Error;
  /** The calls in their order. */
  calls: string[];
  /** Calls that may follow, where the specification does not forbid them. */
  mayFollow?: string[];
};
