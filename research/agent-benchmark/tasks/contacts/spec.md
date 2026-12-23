Export `importContacts`, which imports contacts from the rows of a file. Nothing here is async:

```ts
export function importContacts(rows: string[]): Reply;
```

A row looks like `Ann, ann@example.com`: a name, a comma and an email address, with optional spaces
around both. Check each row in this order; a row reports only its first problem:

1. The name must not be empty: `MISSING_NAME`.
2. The email address must contain an `@`: `INVALID_EMAIL`. This is also the problem of a row
   without a comma.
3. The address must not be blocked: `BLOCKED`.

Then:

- If there are no rows, reply `400` with body `["NO_ROWS"]`.
- If any row has a problem, save nothing and reply `422`. The body lists the problem of every bad
  row, in the order of the rows, as `<row number>: <problem>`, for example
  `["1: MISSING_NAME", "3: BLOCKED"]`. The first row has number 1.
- Otherwise save all contacts with one call and reply `200` with body `["SAVED"]`.

If a service throws, `importContacts` throws the same error.
