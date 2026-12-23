`solution.ts` already exists and lets a customer change the plan of an account:

```ts
export function changePlan(request: { accountId: string; plan: Plan }): Promise<Reply>;
```

The credit team has changed `checkCredit`; the services below are the new version. Since then some
accounts get a new plan although their credit check is not finished. Fix that. Everything else must
keep working as it does now.

If a service throws, the returned Promise rejects with the same error, as it does now.

This is the current `solution.ts`:

```ts
{{current}}
```
