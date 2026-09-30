# MERN JavaScript architecture

## Chosen structure

Use React with Vite for the browser app, Node.js + Express for HTTP, Socket.IO for live notifications, MongoDB with Mongoose for persistence, and shared JavaScript validation/contracts. Use ES modules throughout; no TypeScript requirement. Select supported package releases at implementation and commit a lockfile; this plan does not invent “latest” version numbers.

One long-running Node service handles API, sockets, deadline processing and outbox dispatch in MVP. Serve frontend and API under one origin through a reverse proxy. MongoDB must run as a replica set or suitable managed cluster because the design uses multi-document transactions. A standalone database does not satisfy the architecture.

```mermaid
flowchart TD
  UI[React: player, host, display] --> HTTP[Express commands and snapshots]
  UI <--> RT[Socket.IO projections]
  HTTP --> Engine[Game transition service]
  RT --> Auth[Connection authorization]
  Engine --> DB[(MongoDB replica set)]
  Jobs[Deadline and outbox workers] --> Engine
  Jobs --> DB
  DB --> Projector[Role-safe projection builder]
  Projector --> RT
```

## Responsibilities

| Layer | Owns | Must not own |
| --- | --- | --- |
| React | Render snapshots, local form drafts, derived display clock | Official time, correctness, scoring |
| HTTP controller | Parse, authenticate, authorize, validate | Inline scoring logic |
| Game service | State guards, transaction boundaries, rules | DOM, socket-specific business logic |
| Repository | Queries, indexes, transaction access | Role policy hidden in arbitrary queries |
| Projection service | Public/player/host payload allowlists | Sending database documents wholesale |
| Socket layer | Authorized subscriptions, committed notifications | Independent state engine |
| Deadline worker | Find expired active phases, invoke guarded commands | Browser-based timers as authority |
| Outbox worker | Deliver committed versioned notifications | Claims of guaranteed one-time network delivery |
| Audit service | Durable operator actions and correction reasons | Passwords, tokens or general answer logging |

## Command transport decision

Use REST for authoritative writes, including submit answer and guess. Use Socket.IO for push snapshots/events and resync requests. This avoids maintaining two different write implementations. If socket commands are later added, they must call exactly the same command service with identical validators/idempotency rules.

## Planned monorepo

```text
big-shot/
  apps/
    web/src/
      app/                 # router, providers, boundaries
      features/            # auth, join, lobby, game, leaderboard, admin
      components/          # accessible shared UI
      styles/              # global CSS, Tailwind configuration
      lib/                 # HTTP, socket, clock, formatting
    server/src/
      config/
      modules/             # participants, sessions, questions, results, auth
      game/                # transitions, scoring, eligibility, clocks
      models/
      middleware/
      realtime/            # auth, rooms, projection serializers
      jobs/                # deadlines, outbox, recovery
      audit/
  packages/contracts/      # JS schemas, enums, error codes, JSDoc
  tests/                   # integration, browser, load fixtures
  scripts/                 # seed, backup, replay verification
  docs/
  AGENTS.md
  package.json             # npm workspaces and scripts
```

This is a proposed application tree; the planning pack itself does not create these source directories.

## Request flow

A player chooses an option locally, then POSTs the final selection with a command ID and round-attempt ID. Server resolves the authenticated seat, validates current phase, commits answer/receipt/outbox, and returns `saved`. A private snapshot updates that player's saved state; room participants receive permitted shared state. When the sixth response commits or the deadline expires, the server closes answers and opens or skips the guess phase. The server settles lives and emits the next version. No browser is asked to decide correctness.

## Recovery and delivery

Persist all accepted writes and deadlines. On startup, mark nonterminal rooms paused for operator recovery rather than letting downtime silently consume the game; preserve last durable remaining-time calculation, flag uncertain outage time for host review and void/replay when fairness is unclear. An outbox entry written in the same transaction as a transition bridges database commit and socket delivery. Outbox retries may duplicate events, so clients use versions and fetch a snapshot on gaps. A periodic snapshot refresh resolves silent missed pushes.

## Scaling boundary

Start with one backend instance and test actual load. If adding instances, use a compatible socket adapter, shared authentication/rate-limit state, deadline leases with fencing, and database state guards across workers. Sticky routing may be required when long-polling is enabled. Verify adapter recovery support; do not assume Redis pub/sub stores missed packets. Redis is optional future infrastructure, not a hidden MVP dependency.

## Architecture decisions

- Database truth over in-memory game objects: process restarts must be recoverable.
- REST commands plus push updates: simpler retry/debug contract.
- Sessions carry frozen question/rule versions: content edits cannot mutate active games.
- React + Vite + JavaScript + Tailwind CSS + semantic CSS variables/global.css: React -> Tailwind component/layout styling -> global.css semantic tokens + base/global behavior. Tailwind handles composition while global.css is the canonical source of truth for design tokens.
- Same-origin deployment: simplifies credentialed HTTP/socket access and cookie policy.
- No offline answer queue that claims acceptance: late requests still obey server deadlines.
