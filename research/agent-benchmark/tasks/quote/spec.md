Export `quote`, which gets a price for sending a parcel:

```ts
export function quote(parcel: { zip: string; kg: number }): Promise<Reply>;
```

1. The weight must be greater than 0. Otherwise reply `400` with body `INVALID_WEIGHT` and ask
   nobody.
2. Ask the primary carrier. If the answer is `TIMEOUT`, ask it again, up to 3 calls in total.
3. If all 3 calls were a `TIMEOUT`, ask the backup carrier once.
4. If the carrier that was asked last answers `UNSUPPORTED_ZIP`, reply `422` with body
   `UNSUPPORTED_ZIP`. Do not ask anybody again after this answer.
5. If the backup carrier answers `TIMEOUT`, reply `504` with body `TIMEOUT`.
6. Otherwise reply `200`. The body is the carrier and the price with two decimals, for example
   `primary 12.50` or `backup 9.00`.

If a service throws, that is not one of these answers: the returned Promise rejects with the same
error, and nobody is asked again.
