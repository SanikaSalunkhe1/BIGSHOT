# Screen-by-screen UI specification

## Shared shells

**Public shell:** 72/64 px header, organizer mark + Technitude / Big Shot identity, navigation Rules / Leaderboard / Join. Active link has 2 px underline and text state. Footer has short event attribution and approved support link only. On mobile use a simple menu, not a large animated takeover.

**Player shell:** compact header with room code, own display name, role and connection status; main max 880; no marketing nav during active rounds. Persistent phase/timer area has predictable height. Bottom action region must never overlap answers or on-screen keyboard.

**Admin shell:** left navigation (Overview, Participants, Sessions, Question Sets, Leaderboard, Audit), top event label and account menu. Main max 1440 with 24 px gutters. Admin dark palette is flatter than landing: no poster behind tables. Host-only routes redirect unauthenticated users to login and show a clear forbidden state for insufficient roles.

Every screen supports initial loading, empty where applicable, error/retry, offline/stale, permission denied and session expiry. Use shared components rather than custom visual language per page.

## Route inventory and composition

### 1. Landing `/`

Desktop hero is a 7/5 split: left eyebrow “TECHNITUDE · BIG SHOT”, large heading “Think fast. Read the room.”, one-sentence gameplay explanation, primary “Join your room”, secondary “View leaderboard”, and compact “6 players / 5 questions / 5 starting lives” strip. Right displays the supplied poster as an image in its original 4:5-like portrait proportion with `object-fit:contain`; do not crop off CSI seal or Digital Apocalypse lettering. Quiet green edge line, no overlaid duplicate title on the poster itself.

Hero top/bottom padding 64–80, column gap 48. At <768, heading and CTA first, compact poster below with width min(100%, 360px). Avoid forcing the artwork to consume a whole phone screen before the join button. Below: three simple how-it-works cards (Answer / Make the read / Climb the board), short rules summary, leaderboard preview up to five rows. If no results, use honest empty copy. No invented schedule/countdown/prize strip. Landing art may load eagerly; below-fold assets lazy-load.

### 2. Rules `/rules`

H1 “How Big Shot works”; max 760 reading column. Ordered list with exactly six players, five rounds, one answer per question, five lives, Big Shot guess, transfer rule and ranking. Explain fixed-role advantage plainly if organizers retain it. Show approved timing, timeout, pause and tie policy. Include “Your answer is final after submission.” Footer CTA “Join your room”. Version/date of published rules visible. Draft rules must not masquerade as finalized.

### 3. Join `/join`

Centered max 480 card. Header “Enter your assigned room”; fields room code, participant code, individual claim secret (or QR prefill). Labels, privacy/help text, primary “Join room”. Show “Get your participant code and entry key from the host.” General invalid-credentials error avoids revealing whether a named participant exists. Trim codes, allow paste. QR-prefilled secret is removed from URL and hidden from ambient display. Loading locks action and retains input. Existing valid player cookie routes to current room with a resume option.

### 4. Lobby `/play/:sessionId`

One adaptive player route renders lobby, question, guess, round and completed states from server phase. Lobby shows “Waiting for the host”, room code, six player tiles, own highlighted tile, Big Shot badge and five starting lives. Presence is labeled separately from ready state. Ready toggle becomes “Ready” with check icon. Instruction: keep screen open; host starts when all six seats are ready. Show 4/6 ready count. No answer keys, question previews or game countdown unless host has actually started. Lobby background may have a faint static vertical green line; no poster texture behind names.

### 5. Active question, same player route

Top row round progress left, timer right. Question panel below with prompt, four answer controls, then action area. Current lives/role are secondary at top; no leaderboard distracting beside the answers. Layout order: heading/status → prompt → options → selected/submitted help → Submit answer. On desktop options may be 2×2 if text length supports it; phones always vertical. Selection is local until Submit. After save, lock answer and display “Answer saved. Waiting for the others.” Aggregate “4 of 6 answers received” is allowed. Do not reveal correctness yet.

Timeout: “Time is up. No answer was recorded for this round.” Only say this after authoritative state confirms timeout; at local zero while awaiting server use “Checking round status…”. Pause preserves draft and receipt and freezes timer. Reconnect overlay is a nonblocking banner unless state is untrusted; disable writes until resynced.

### 6. Big Shot guess, same player route

Only Big Shot sees interactive targets. Heading “Who got it wrong?”; helper “Choose one player. A correct guess transfers one life to you.” Five or fewer eligible cards, no correctness hints. Timer same location as answer timer. Chosen target summary and Confirm guess button. Button label may include first name but accessible name includes full display name/code if duplicates exist. Non-Big-Shot players see “Big Shot is making a choice” and current lives without live target selection exposure. No valid target triggers an immediate settled message, not an empty selection form. Guess expiry states “No guess recorded. Lives stay the same.”

### 7. Round result, same player route

Neutral result heading “Round 2 complete”. Outcome block: “Correct read: one life transferred” / “Miss: lives stay the same” / “No eligible incorrect answer: no transfer”. Show before→after life change with explicit signs, own answer result after settlement, correct option and short explanation if approved. Six-player life strip follows. Host-progression message “Waiting for the host to start the next question.” No participant Next button. Use one 180 ms fade or immediate state replacement under reduced motion. Do not auto-scroll the user away from reviewed content except when a new question starts; new question heading receives focus politely.

### 8. Completed result `/results/:sessionId`

Authorized participants see six-seat session table and own highlighted summary: final lives, correct out of five, total answer time, provisional global rank and standings updated time. “View global leaderboard” primary, “Read scoring rules” text link. Global rank can change as later rooms finish; say so. No “event winner” badge before organizers close competition. Voided result state explains that results were withdrawn for review without presenting stale official ranks.

### 9. Leaderboard `/leaderboard`

Heading “Global leaderboard”; event label, “Lives ↓ · Correct answers ↓ · Time ↑” caption, live/stale status and update time. Search by display name/code, paginated table, optional own-row locator for authenticated player. Preserve global ranks in search results. Ties share rank with small “Tie” label. No contact data. Offer “Pause live updates” for reading; when paused, queue a “New results available” button without moving rows. On empty results, explain first completion triggers rankings. Stale rows remain visible with clear timestamp.

### 10. Projector `/display`

Full-screen-friendly read-only leaderboard. Header 96 px, title 40–48, rows 28 px minimum at 1080p, 10 rows maximum per page; hide login/nav/forms and private session data. Show event name, scoring legend, update time and page position. Default display first page; opt-in auto-page interval 15 seconds with visible pause control, no animated vertical marquee. Test at viewing distance on actual display. Browser fullscreen requires user gesture via 44 px control and Exit hint. Black margins acceptable; never stretch text or poster. Small static theme strip may decorate header; opaque table background mandatory.

### 11. Admin login `/admin/login`

Centered 420 card with organizer identity, email, password with show toggle, “Sign in” and generic failure message. No public “Create admin account”. Return to original authorized route after login. Keep account recovery procedure as organizer-provided support text, not a fake reset link. Keyboard focus starts at heading or first field without unexpectedly opening mobile keyboard before interaction.

### 12. Admin overview `/admin`

Four metric cards: waiting participants, active sessions, completed sessions, participants with valid results. Counts derived from API. Main active-session list with room, phase, round, submission count, connection warnings and Open control. Side/top service health summary for host action, never secrets. Show recent audit actions. Empty state directs Register participants → Create session. Dashboard is not allowed to start/cancel sessions via ambiguous whole-card taps.

### 13. Participants `/admin/participants`

Search toolbar, status filter, Add participant action. Table columns code, name, optional college, assignment/score status, actions. Form drawer fields code/name/display name/optional college; optional contact behind approved configuration. Duplicate IDs show inline error. Editing during active play is restricted; preserve scoring identity. Waiting-pool selection appears here or linked setup; no hidden multiple-room assignment. Bulk import is deferred unless explicitly added and tested.

### 14. Session setup `/admin/sessions/new`

Three ordered sections: choose six participants from waiting pool; assign Big Shot from those six; choose published five-question set. Right summary at desktop, bottom summary mobile shows 6/6, role, question set, frozen time/rules. Sixth selection does not silently drop first; seventh is rejected with explanation. Start requires six authenticated ready seats; creating a room generates private seat claims first. Primary “Create room”, then lobby/controller with “Start game”; do not start immediately upon setup submission. Warn that fixed role affects ranking. Show unresolved rule blockers clearly.

### 15. Session controller `/admin/sessions/:id`

Top room/phase/version, pause/resume and connection status. Main 2/3 column current question/control; side 1/3 six-seat presence/submission/life roster. Explicit answer inspection accordion is host-only. Big Shot target/outcome and deadlines visible. Next enabled only after settlement. Recovery menu groups restore seat, proxy guess, void current round, restart and cancel; destructive actions separated from Next by space and menu confirmation. Require audit reason. Display recent actions and snapshot freshness. A stale controller disables transition until refresh; a 409 updates state and asks host to review action.

### 16. Question library `/admin/questions`

List sets and versions with Draft/Published badges. Edit draft prompt, four ordered options, correct radio key, explanation, difficulty label and reserve questions. Preview uses exact AnswerOption/question typography. Publish dialog validates five distinct main questions and reserve availability, warns published versions are immutable. Changing a published question creates a new version, not a mutation of active games. Mobile editor stacks preview below form. Never expose this route through public navigation.

### 17. Admin results `/admin/results`

Completed and voided sessions, six-row drill-down, scoring integrity indicator, CSV export, audit link. Administrator-only invalidation dialog names entire six-player result set and effects. Tie resolution form records award note without overwriting metrics; display unresolved/resolved award state. Export loading does not block unrelated navigation.

### 18. Audit `/admin/audit`

Filter by room, actor, action and date. Table timestamp, actor, action, reason, session, versions; expandable details with safe structured fields. Read-only; no delete/edit controls. Mask private information not needed for host task. Empty state “No matching actions.” Permission denied must not leak event logs.

### 19. Error and expired-session routes

404: “This page is unavailable”, return to home/join. 403: “You do not have access to this screen”, appropriate sign-in/back action. Expired player credential: “Ask the host to restore your seat”, no automatic new identity. Cancelled room: clear host reason if public-safe and no misleading active countdown. Service unavailable: retry, last-known-state timestamp and request ID. Never turn a backend error into a fake successful result.

## Content stress cases

Review all screens using 80-character names, duplicate names with distinct codes, 1000-character prompt, four 240-character options, ten lives, zero lives, five timeouts, 1000 leaderboard rows, empty rules metadata and offline mode. Content must wrap without overlapping action controls. Layout may scroll; gameplay content must never be clipped for a cinematic fixed viewport.
