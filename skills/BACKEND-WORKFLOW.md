# Backend implementation workflow

## Inputs

Read game rules, database, API, realtime and security under `../docs/`. Identify source requirement and decision IDs. Obtain approved rules for scored use; use clearly synthetic fixtures for development.

## Procedure

1. Define shared payload validators and enums; reject unknown writable fields.
2. Implement pure correctness, eligibility, life-delta and rank calculations with deterministic fixtures.
3. Create schema/index migration and replica-set integration environment.
4. Implement auth and event/seat authorization before exposing commands.
5. Implement command receipts and session aggregate guards; use one transaction for each domain transition plus ledger/outbox.
6. Implement deadline closing, no-target settlement, guess expiry and completion.
7. Build positive-allowlist projections for public, player, Big Shot and host.
8. Add durable outbox dispatcher, snapshot reads and startup pause/recovery.
9. Add operator controls with reason, confirmation contract, expectedVersion and audit.
10. Test duplicate/concurrent/late commands and cross-room access before frontend integration.

## Review questions

Can two requests transfer two lives? Can a close race accept a late answer? Can a participant submit as someone else? Can a frontend payload expose the answer key? Can a crash create half a leaderboard group? Can an old round command mutate a replacement attempt? If any answer is yes or unknown, the feature is not ready.

## Output

Working service changes, passing relevant tests, endpoint/schema changes documented, and known limitations. Never substitute hand-edited scores for a ledger reconciliation.
