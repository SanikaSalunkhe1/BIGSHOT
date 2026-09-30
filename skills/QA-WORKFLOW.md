# QA and event-readiness workflow

## Inputs

Read testing, traceability, operations, risks and handoff documents. Use synthetic test identities and an isolated rehearsal event.

## Procedure

1. Verify rule version and application commit; identify critical game invariants.
2. Run pure-rule tests and database concurrency tests on a replica set.
3. Use six independent browser contexts and an organizer context for the complete game.
4. Exercise correct/missed/expired guesses, timeouts, zero lives and exact ties.
5. Interrupt network and process at controlled points; verify receipts, state restoration and ledger totals.
6. Test credential revocation, cross-room access, public serializers and CSV escaping.
7. Review all core UI states on phones, keyboard, screen reader, zoom and projector.
8. Run actual-network load rehearsal; record latency and reconnect evidence.
9. Restore backup into separate environment and reconcile valid result counts.
10. Produce release evidence with pass/fail, defects, owners and accepted limitations.

## Output format

For each failed test record test ID, environment, steps, expected/actual, evidence, severity and reproducibility. Distinguish an untested condition from a passed test. Block scored release for integrity, answer leakage, unrecoverable state or inaccessible core actions. Do not delete real participant data to make tests pass.
