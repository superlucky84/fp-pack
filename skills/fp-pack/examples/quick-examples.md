# Quick Examples

## Example 1: User Data Processing Pipeline

```ts
import { pipe, filter, map, take, sortBy } from 'fp-pack';

const result = pipe(
  users,
  filter((user: User) => user.active),
  sortBy((user) => -user.activityScore),
  map((user) => user.name),
  take(10)
);
```

## Example 2: API Request That Can Fail

<!-- inference-usability: golden-path-request -->
```ts
import { pipeAsyncSideEffect, SideEffect, runPipeResult } from 'fp-pack';

type User = { id: string; name: string };

const result = await runPipeResult(
  pipeAsyncSideEffect(
    'user-123',
    async (userId) => {
      const res = await fetch(`/api/users/${userId}`);
      return res.ok
        ? res
        : SideEffect.of(() => ({ code: 'HTTP_ERROR' as const, status: res.status }));
    },
    async (res): Promise<User> => res.json()
  )
); // User | { code: 'HTTP_ERROR'; status: number }
```

## Example 3: Value-first pipeline

```ts
import { pipe, filter, map } from 'fp-pack';

const result = pipe(
  [1, 2, 3, 4, 5],
  filter((n: number) => n % 2 === 0),
  map((n) => n * 2)
);
```
