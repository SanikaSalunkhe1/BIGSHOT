# Authentication, privacy and fair play

## Threat model

Protect against seat impersonation, room-code enumeration, answer-key extraction, duplicate submissions, modified client clocks, replayed commands, cross-room access, unauthorized host actions, leaked projector data and accidental destructive administration. Organizers are trusted operators but actions remain auditable. A browser quiz cannot prevent a participant consulting another device; publish venue supervision rules rather than claiming perfect anti-cheat.

## Authentication decisions

Host accounts are provisioned by an administrator; no public organizer registration. Use an established password-hashing library with a current secure configuration selected at implementation. Store only password hashes. Login rotates a cryptographically random opaque session token. Keep token hashes server-side and tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies under the same origin. Suggested host inactivity timeout 30 minutes, absolute lifetime 12 hours; confirm event needs.

Players claim their assigned seat using room code, participant code, and a high-entropy one-time claim secret (at least 128 random bits). Room and participant codes alone are identifiers, not credentials. Host privately displays/prints per-seat QR/secret. Prefer secret in QR URL fragment, submit it to claim endpoint, immediately remove it from address history and never log it. The server consumes the claim atomically and issues a seat-scoped cookie. Refresh/reconnect uses that cookie. Device replacement requires host rotation; old generation is revoked and sockets disconnected. Default is one active credential generation per seat; duplicate tabs share seat identity but cannot submit twice.

## Request protection

- HTTPS throughout; HSTS once deployment is confirmed HTTPS-only.
- Explicit same-origin CORS; no wildcard with credentials.
- Validate Origin on HTTP writes and socket handshake; use CSRF token for credentialed mutations. Cookies alone are not sufficient CSRF protection.
- Apply JSON body limit (proposed 32 KB for gameplay) and schema allowlists. Reject unexpected mutation fields.
- Never accept raw MongoDB query objects/operators from a request. Validate IDs and escape user search text.
- Use Helmet or equivalent carefully configured headers, a restrictive CSP compatible with self-hosted assets, no inline executable snippets, no arbitrary HTML question rendering.
- Parameterize search/filter logic, constrain pagination, and render question/participant strings as text.
- Do not place session tokens in localStorage, public environment variables, telemetry or URLs after claim.
- Rate-limit login and join by several dimensions, not a tiny IP-only allowance that blocks all students on shared Wi-Fi. Starting targets: login 5 failed attempts/account/15 min with bounded delay; join 10 failed attempts/room+participant/5 min, plus generous network-wide abuse cap. Rehearse shared-NAT behavior. Gameplay limits tolerate double taps/retries (e.g. 10 writes/seat/second burst) while domain guards enforce one answer.

## Permission matrix

| Action | Public | Player | Big Shot | Host | Administrator |
| --- | --- | --- | --- | --- | --- |
| Read public standings | Yes | Yes | Yes | Yes | Yes |
| Read own room projection | No | Assigned only | Assigned only | Authorized event | Authorized event |
| Submit answer | No | Own seat | Own seat | No | No |
| Submit game guess | No | No | Own role | Explicit audited proxy | Explicit audited proxy |
| See answer keys | No | After settlement only | After settlement only | Authorized game/content | Authorized event |
| Register and operate rooms | No | No | No | Authorized event | Authorized event |
| Publish questions / void completed scores | No | No | No | No | Authorized event |
| Edit users/roles | No | No | No | No | Administrator |

## Answer secrecy

Use positive allowlist serializers. Never ship all questions in the frontend bundle, static JSON, route loader, initial HTML, source maps or public API. Serve only current published question text/options. Do not include hidden correctness fields and rely on CSS to hide them. Host answer inspection is a privileged deliberate panel, not part of the projector. Avoid revealing submission timing by individual target before the guess; publish aggregate count only.

## Audit contract

Log actor, event/session, action, reason, command ID, prior/new state version, timestamp, and affected IDs. Reasons required for pause, proxy guess, credential reset, void, restart, cancel, score invalidation and award resolution. Audit is append-only through the app; do not expose edit/delete routes. General logs exclude passwords, cookies, seat secrets, contacts and answer keys. Correlate errors by request ID.

## Privacy and consent

Display the purpose of collecting a name and public display code during registration. Offer an approved nickname where practical. College is optional; phone/email collection is disabled unless organizers need and approve it. Keep contact fields off player/projector/public export serializers. Document access and retention owners. Confirm poster/logo use permission before public release; do not invent sponsor relationships.

## Security release checks

Attempt role and ID swapping on every endpoint; inspect socket payloads and built frontend assets for keys; replay used seat claims; revoke active credentials; test CSRF rejection; test shared-network rate limits; review dependencies for known issues at implementation; restore a backup without exposing secrets. No security assurance is claimed until these tests are run.
