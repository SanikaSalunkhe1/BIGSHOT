# Setup, deployment and event-day operations

## Local environment plan

Provide Node.js supported LTS, npm workspaces, MongoDB replica set, and local HTTPS or suitable development cookie settings isolated from production. Choose actual versions during implementation and document them in the application README/lockfile. A single standalone MongoDB process without replica-set setup is insufficient for transactional integration tests.

Proposed environment keys:

| Key | Purpose | Secret? |
| --- | --- | --- |
| NODE_ENV | environment mode | No |
| PORT | HTTP/socket listener | No |
| MONGODB_URI | Replica-set connection | Yes |
| APP_ORIGIN | Exact public HTTPS origin | No |
| SESSION_SECRET | Server auth/CSRF cryptographic configuration | Yes |
| EVENT_SLUG | Default configured event reference | No |
| LOG_LEVEL | Structured logging level | No |
| TRUST_PROXY_HOPS | Explicit trusted reverse-proxy depth | No |
| BACKUP_DESTINATION | Approved backup reference | Potentially |

Actual rule values live in frozen database event/session records, not mutable environment variables. Frontend `VITE_*` values are public and must never contain database credentials, answer keys or session secrets. Create `.env.example` containing names/placeholders only when implementing; keep real `.env` out of source control.

## Hosting requirements

Long-running Node process with WebSocket support, TLS reverse proxy, graceful shutdown, managed process restart and a durable MongoDB replica set. Same-origin `/api` and socket paths simplify credentials. Avoid assuming a static-only hosting plan or short-lived request function can operate persistent game sockets/workers. Pick a provider after budget, region and network rehearsal; no provider price/capacity is assumed here.

## Deploy sequence

1. Run lint, unit/integration/browser tests and build on a fixed commit.
2. Back up database and record restore point; apply reviewed additive migrations/indexes.
3. Deploy staging and run a full synthetic game with no production scores.
4. Verify HTTPS/cookies/origin/proxy/socket upgrade, reconnect fallback and process readiness.
5. Deploy at a quiet time with no active scored rooms, verify health, then smoke-test an unscored room.
6. Record release commit, rules version, schema version and rollback target.

No deployment is performed by this planning pack. Use actual provider secrets management in implementation; do not paste secrets into documentation.

## Graceful shutdown and startup

On termination stop accepting new start commands, mark active rooms paused with system reason if database is available, persist state, finish in-flight transactions, disconnect with recovering notice, then exit within a bounded timeout. After an ungraceful outage, startup recovery finds nonterminal sessions and puts them into operator-review pause. It does not infer that missed real-world time was fair. Hosts decide resume or void/replay using audit. Deadline scanners start only after recovery and indexes/readiness checks.

## Health and observability

Track active rooms/sockets, command latency, rejected-answer reason counts, transaction retries, outbox backlog age, deadline lag, reconnect frequency and DB readiness. Alert operator when outbox age exceeds 5 seconds, deadline lag exceeds 2 seconds or storage is unavailable, using thresholds tuned in rehearsal. Do not publish infrastructure detail on public health endpoints. Logs include request/session IDs and action names without credential/answer/contact payloads.

## Backup and restore

Use managed point-in-time backup if available; otherwise scheduled encrypted database snapshots plus controlled exports. Proposed target: recover committed records to within 5 minutes and restore service within 30 minutes, verified by rehearsal; do not label these achieved guarantees. CSV is useful for standings recovery but cannot restore active game state or audit. Back up before opening, periodically during the event and after close. Restore into a separate environment, verify result counts and ledger integrity, then follow controlled cutover. Keep backup access restricted and align retention with privacy policy.

## Event opening checklist

- Confirm published rules, fixed-role fairness acceptance, exact question keys and reserve questions.
- Freeze event configuration and question versions; reset only demo data, never delete real history casually.
- Charge six player devices and host laptop; test actual venue Wi-Fi, alternate hotspot and projector.
- Verify host accounts, time synchronization, database health, socket connectivity and backup destination.
- Run one complete unscored session on actual devices; inspect raw leaderboard output and export.
- Assign host, technical operator and results approver; privately distribute seat credentials.

## During each group

Register/check IDs, select six eligible seats, choose Big Shot and approved set, distribute claims, verify all six ready, explain final submission/timing rules, start. Watch connection status and phase progress. After completion reconcile six result rows and confirm leaderboard version. Export periodic standings. Keep participant support instructions visible.

## Incident playbook

| Incident | Immediate action | Recovery |
| --- | --- | --- |
| One device loses network | Observe reconnect; if unfair interruption is substantial, pause whole room | Restore same seat/credential; resume or void current round with reason |
| Big Shot drops in guess | Automatic room pause under D14 | Host restores device or records stated guess via audited proxy after resume |
| Backend/database unavailable | Stop starting games; display last-known data as stale | Recover persistence, inspect paused rooms, resume only after integrity check |
| Wrong question/key discovered | Pause, restrict further exposure | Void/replay current round with reserve; older/complete defect uses session-level invalidation |
| Accidental destructive request | Confirmation/version guard should block ambiguity | Inspect audit; restore via supported replay, never direct unlogged DB editing |
| Projector loses feed | Keep gameplay independent | Reopen public display; last timestamp identifies freshness |
| Duplicate/incorrect participant identity | Do not merge active scores casually | Administrator reviews identity, audits correction and invalidates/replays if needed |

## Event close

Stop new scored sessions, finish or explicitly cancel active ones, verify ledger/results counts, resolve award ties separately, mark standings finalized, export approved public results, back up, revoke temporary credentials, and schedule retention cleanup. Do not announce a final winner while rooms remain unfinished unless organizers explicitly define that cutoff.
