Export `refund`, which pays money back to a customer:

```ts
export function refund(request: { paymentId: string; amount: number }): Promise<Reply>;
```

Do these steps in this order. The first one that fails ends the work: no later service runs, and
the reply is the one given here.

1. The amount must be greater than 0. Otherwise reply `400` with body `INVALID_AMOUNT`.
2. Find the payment. If there is none, reply `404` with body `PAYMENT_NOT_FOUND`.
3. The payment must be at most 30 days old. Otherwise reply `409` with body `TOO_OLD`.
4. The amount must not be more than the payment. Otherwise reply `409` with body `AMOUNT_TOO_HIGH`.
5. Send the money. If the bank rejects it, reply `502` with body `BANK_REJECTED`.
6. Write the refund to the ledger.
7. Reply `200` with the refund id as the body.

If a service throws, that is not one of these failures: the returned Promise rejects with the same
error.
