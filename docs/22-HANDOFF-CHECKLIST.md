# Developer handoff and release checklist

## Before coding

- [ ] Read README, PRD, decision register, game engine, design system and AGENTS.
- [ ] Confirm event name/logo permissions and missing event facts.
- [ ] Organizer accepts fixed-role fairness or approves a revised rule version.
- [ ] Confirm answer/guess timers, zero-life behavior, tie policy, replay policy and accommodations.
- [ ] Prepare five-question sets plus reserve questions; verify keys.
- [ ] Confirm team, deadline, expected devices and hosting budget.

## Backend completion

- [ ] Shared validation and explicit role/event authorization on all routes.
- [ ] Transaction-capable database and production indexes verified.
- [ ] One answer/guess, authoritative timer, life conservation and completion transactions tested.
- [ ] Secure seat claim, credential revocation and no secret payload leakage.
- [ ] Pause/reconnect/void/restart/cancel/results invalidation audited and tested.
- [ ] Outbox, versioned snapshots and startup recovery working.
- [ ] Ranking/ties/CSV correct and no duplicate scored attempt.

## UI completion

- [ ] Poster theme recognizable without bright full-screen neon.
- [ ] All tokens and type/spacing choices match specifications.
- [ ] Buttons/fields/options/targets cover all interaction states.
- [ ] Every route includes loading/error/empty/stale/permission behavior.
- [ ] Phones, long names/questions, keyboard, zoom and reduced motion checked.
- [ ] Player state never reveals correctness before settlement.
- [ ] Projector actually readable and public-only.

## Release completion

- [ ] Test matrix P0 cases pass with evidence.
- [ ] Six actual devices finish a full game on venue network.
- [ ] Backup restored and reconciled; operator recovery rehearsal passes.
- [ ] Rules/content/dependencies frozen for event.
- [ ] Monitoring, escalation contacts and host instructions available.
- [ ] Demo data excluded; event close/finalization process agreed.

## Suggested implementation prompts

**Foundation:** “Read AGENTS.md, PRD, architecture, database and API. Implement the JavaScript workspace foundation, schemas, indexes, authenticated roles and validated contracts. Keep organizer decisions explicit. Do not fabricate production credentials or event metadata. Report what is implemented and actually tested.”

**Game engine:** “Implement the state machine and transactional commands exactly from game rules, database and realtime documents. Start with pure rules and meaningful concurrency tests. Preserve one answer per attempt, no early answer leakage, total lives 30, room isolation and atomic six-result completion.”

**UI:** “Read source analysis, design system, components, screens and accessibility. Implement the complete React interface in JavaScript using the supplied poster for atmosphere. Use calm opaque gameplay surfaces, precise tokens, all interaction states and responsive layouts. Bind to real contracts; do not silently substitute fake scores.”

**Operations review:** “Use the testing and operations documents to run a complete six-device rehearsal, disconnect/restore, pause, void/replay and backup restore. Record evidence and unresolved release blockers. Do not claim a live event is ready from screenshots alone.”

## Pack status

Requirements and proposed design are documented. Organizer choices are not yet signed. Application implementation, UI screenshots, automated tests, capacity measurements, deployment and event rehearsal remain future work.
