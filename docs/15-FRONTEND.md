# React frontend implementation contract

## Technology

React + Vite, JavaScript ES modules, React Router for navigation, a server-query cache such as TanStack Query for HTTP data, Socket.IO client for notifications, schema-based forms using the same contracts as the backend, Tailwind CSS + semantic CSS variables/global.css for styling. These supporting libraries are proposed selections; pin compatible releases during implementation. Native React state is sufficient for local gameplay drafts. Do not introduce Redux merely to copy every server field.

## State ownership

| State | Owner | Persistence |
| --- | --- | --- |
| Official phase/lives/deadline/answer receipt | Server snapshot | Database |
| Selected but unsent option/target | Feature component | Memory, optionally sessionStorage keyed to round attempt without secrets |
| Auth identity | Server cookie + `/auth/me` | Secure cookie, no token in localStorage |
| Server collections | Query cache | Memory; no offline private question bank |
| Menu/dialog/form draft | Local React state | Memory |
| Reduced motion/live-update pause preferences | OS + explicit UI preference | Local preference allowed |
| Display clock offset | Clock hook | Memory, periodically recalibrated |

A single snapshot reducer accepts only current-session, current-or-newer versions. Clear answer/guess drafts when roundAttemptId changes; preserve own confirmed receipt across refresh. Do not optimistically update lives, phase, rank or correctness. An optimistic visual selected option is fine because it is only a local draft.

## Component boundaries

`AppProviders`, `PublicLayout`, `PlayerLayout`, `AdminLayout`, `ProtectedRoute`, `GamePhaseRouter`, `QuestionPanel`, `AnswerOption`, `GuessPanel`, `TargetPlayerCard`, `RoundResult`, `SessionResult`, `LeaderboardTable`, `ProjectorBoard`, `ConnectionBanner`, `PhaseTimer`, `LifeCount`, `ConfirmActionDialog`, `AuditTable`.

Feature hooks: `useSessionSnapshot`, `useServerClock`, `useSubmitAnswer`, `useSubmitGuess`, `useAdminCommand`, `useLeaderboard`, `useConnectionStatus`. Hooks coordinate data, not independent game rules. GamePhaseRouter switches from server phase, with pause overlay handling orthogonal state.

## Routing

Public: `/`, `/rules`, `/join`, `/leaderboard`, `/display`.
Player: `/play/:sessionId`, `/results/:sessionId`.
Admin: `/admin/login`, `/admin`, `/admin/participants`, `/admin/sessions/new`, `/admin/sessions/:id`, `/admin/questions`, `/admin/results`, `/admin/audit`.

Direct deep links must hydrate auth and snapshot before rendering sensitive UI. Server supports SPA fallback for valid frontend paths while `/api/*` errors remain API errors. Route guards improve UX only; backend authorization remains mandatory. Unknown/forbidden/cancelled states have explicit screens.

## Rendering rules

- Render question/options as text; never `dangerouslySetInnerHTML` for authored or participant content.
- Long prompts/options wrap and extend page height. Do not use fixed-height clipping or ellipsis for answer text.
- Option keys are stable option IDs, not array index assumptions. Do not randomize order independently across devices; frozen question snapshot owns order.
- Use one shared HTTP client with credentials, CSRF headers, stable error mapping and request ID handling.
- Register socket listeners once per authenticated lifecycle and clean them up; React development strict-mode remounts must not duplicate subscriptions.
- Invalidate/refetch standings on version notifications; retain previous data and focus while refreshing.
- Route-level error boundaries show retry/help; avoid replacing an uncertain saved answer with a blank quiz.
- Disable actions while syncing, paused, expired, saving or unauthorized; show a reason near the relevant control.

## CSS and asset organization

Tailwind CSS is used for component and layout styling. `global.css` is the canonical source for global foundations and semantic tokens. React components use Tailwind utility classes mapping to these semantic CSS variables. Use `className="bg-[var(--bg-panel)] text-[var(--text-primary)]"` (or equivalent mapped theme) instead of arbitrary hex colors. Avoid inline dynamic styles except bounded computed progress values. Use `data-state`/`aria-*` selectors for clear state variants. No runtime random positions/glitch effects. Source poster is never bundled into quiz/admin chunks.

## Proposed npm scripts to implement

`dev` (web+server), `build`, `start`, `lint`, `format:check`, `test:unit`, `test:integration`, `test:e2e`, `test:load`, `seed:demo`, `db:indexes`, `verify:ledger`. These commands are desired implementation contracts, not commands available in this documentation-only pack.

## Frontend definition of done

Every screen in the screen specification is reachable under the correct role, all async states are implemented, schema errors map to visible fields, duplicate taps are safe, socket listeners do not accumulate, current question survives refresh, and screenshots pass the design/contrast review at target widths. No mock API is silently used when the real server fails.
