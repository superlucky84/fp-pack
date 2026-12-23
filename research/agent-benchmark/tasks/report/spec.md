Export `uploadReport`, which stores a report that arrives as text:

```ts
export function uploadReport(text: string): Promise<Reply>;
```

1. The text must be JSON. Otherwise reply `400` with body `INVALID_JSON`.
2. The JSON must be an object with a `title` that is a string and not empty. Otherwise reply `422`
   with body `MISSING_TITLE`.
3. Store the text with `putObject` under the key `reports/<title>`, with the title in lower case and
   every space replaced by `-`. Example: `Q3 Sales Korea` becomes `reports/q3-sales-korea`.
   `putObject` throws when it fails:
   - a `StorageError` with code `QUOTA_EXCEEDED`: reply `507` with body `QUOTA_EXCEEDED`;
   - a `StorageError` with code `ACCESS_DENIED`: reply `403` with body `ACCESS_DENIED`.
4. Announce the key.
5. Reply `201` with the key as the body.

Everything else that is thrown, also a `StorageError` with another code, is not one of these
failures: the returned Promise rejects with the same error.
