# Frontend and theme implementation workflow

## Inputs

Read source analysis, design system, components, screens, motion/accessibility and frontend architecture. Inspect the original poster. Use the provided tokens rather than guessing a generic cyberpunk theme.

## Procedure

1. Establish global.css
2. Establish semantic design tokens
3. Configure Tailwind to consume the tokens
4. Build shared UI primitives using Tailwind
5. Build feature screens using shared primitives
6. Validate responsive states
7. Validate accessibility states
8. Validate reduced motion
9. Validate visual consistency against docs/10 and docs/11
3. Build the player vertical slice first: join → lobby → question → guess/wait → round result → session result.
4. Bind to authorized server snapshots; use only local draft selection and display clock on client.
5. Add offline/unknown-submission/paused/revoked/cancelled states without fake success.
6. Build host screens and projector with role-aware routes.
7. Add landing artwork and tasteful branding after functional readability is stable.
8. Review 320–1440 px layouts, long content, keyboard focus, text zoom and reduced motion.
9. Compare screenshots against token/component specifications; correct contrast, spacing and clipping.

## Do not

Do not imitate lightning with flashes, texture answer text, use green paragraphs, animate target positions, auto-submit selected radio controls, reveal correctness before settlement, or display mock leaderboard rows as real results.

## Output

Accessible responsive screens, clear integration contracts, visual evidence actually captured, and a list of missing official assets/content. Do not label a design complete if only its idle desktop state exists.
