Export `book`, which books an appointment:

```ts
export function book(request: { slotId: string; customerId: string }): Promise<Reply>;
```

1. Hold the slot. If somebody else has it, reply `409` with body `SLOT_TAKEN`.
2. Take a deposit of 10 from the customer. If that fails, release the held slot, then reply `402`
   with the reason as the body (`CARD_DECLINED` or `CARD_EXPIRED`).
3. Confirm the appointment. If it is not confirmed, refund the deposit, then release the held slot,
   then reply `409` with body `NOT_CONFIRMED`.
4. Reply `200` with the hold id as the body.

If a service throws, that is not one of these failures: the returned Promise rejects with the same
error. No other service has to run after that.
