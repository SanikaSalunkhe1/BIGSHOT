# Repository instructions for implementation agents

## Mission

Implement Technitude Big Shot in MERN with JavaScript, using this planning pack and the Digital Apocalypse poster. This file governs a future application repository when copied there; it does not mean application source already exists.

## Required reading

Read README and `docs/03-DECISIONS.md` first. For every feature read the corresponding PRD, game/API/database/UI/testing documents. Treat approved rule records as authoritative; preserve explicit user changes and update dependent docs. Distinguish source facts from proposals. Never invent event logistics or quietly replace six players/five rounds.

## Engineering rules

- JavaScript ES modules; use JSDoc where contracts are complex. No unrequested TypeScript migration.
- Server decides phase, time, correctness, lives and ranking.
- Use guarded transaction services, unique indexes and idempotency for mutations.
- REST owns writes; sockets carry authorized versioned updates. Do not build a second scoring engine in socket handlers.
- Sanitize projections by allowlist. Never send keys/future questions/private contact/credentials to public or player clients.
- Keep identity from authentication, not client participant IDs. Room code alone never authorizes a seat.
- Persist state before acknowledging; reconcile uncertain submissions through receipts/snapshots.
- Keep audit history for voids/restarts and immutable question versions.
- Use same-origin credential handling, validated payloads, explicit event ownership and CSRF protection.
- Preserve unrelated user work; avoid destructive database cleanup, history rewriting or unrequested deployment.

## UI rules

Use semantic design tokens, Rajdhani/Inter/mono roles or approved fallbacks, exact spacing scale and accessible native controls. Poster art belongs primarily on landing; all gameplay text sits on opaque panels. No flashing/glitch/particle wallpaper, neon body copy, custom cursor or auto-playing audio. Build hover/focus/selected/disabled/loading/error states alongside default. Respect reduced motion, keyboard and narrow screens.

## Workflow

1. Inspect existing repository and current instructions before edits.
2. Identify requirement IDs and unresolved choices for the requested feature.
3. Implement smallest complete feature slice with real contract integration.
4. Run meaningful targeted tests, including race/security checks where behavior warrants.
5. Review affected UI states and mobile layout where applicable.
6. Report changes, verification and remaining blockers accurately.

Do not claim tests or screenshots exist if they were not run. Do not mark organizer proposals approved. Do not install dependencies or new services without considering existing project choices. No personal skill is installed by these project documents.

## Definition of done

Feature acceptance criteria pass; correct authorization/idempotency/error/recovery behavior exists; matching tests and documentation reflect actual behavior; no unexplained scoring or design divergence. Consult `docs/22-HANDOFF-CHECKLIST.md` before release.
