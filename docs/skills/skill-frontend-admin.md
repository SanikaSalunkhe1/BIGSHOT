# Skill: Frontend — Admin Screens

**Folder:** `apps/web/src/screens/admin/`
**Stack:** React + TailwindCSS + Zustand

---

## 1. Auth

- JWT stored in memory (Zustand), NOT localStorage.
- On page refresh, admin must log in again (acceptable for one laptop).
- All admin API calls send `Authorization: Bearer <jwt>`.

---

## 2. Routes

```
/admin/login
/admin                   → dashboard
/admin/participants      → registration + waiting pool
/admin/session/new       → session setup
/admin/session/:id       → live control room
```

---

## 3. Live Control Room

Layout:
- Left column: session status, current question index, player list (with online dots)
- Right column: control buttons
- Bottom: audit log tail (last 20, monospace)

Control buttons:
- **Start** (only in WAITING)
- **Pause / Resume** (toggle)
- **Next Phase** (force-advance, audited)
- **Void Round** (with reason modal)
- **End Session** (typed confirm)
- **Reset Session** (typed confirm + reason)

Every button is disabled unless the current state permits it. Button state derives from `session.status`.

---

## 4. Destructive Confirmation Modal

```jsx
<ConfirmModal
  title="Reset Session G001?"
  requireTyped="G001"
  onConfirm={() => resetSession('G001')}
/>
```

Confirm button is disabled until the typed value matches exactly.

---

## 5. Participant Manager

- Table: ID | Name | College | Contact | Actions
- Search input filters server-side via `?search=`
- **Add** opens a modal (no page navigation)
- Edit and delete are row actions
- Delete disabled if the participant is in an active session

---

## 6. Session Setup

- Step 1: pick 6 from waiting pool (checkboxes, counter shows `n / 6`)
- Step 2: pick 1 of those as Big Shot (radio)
- Step 3: pick 5 questions (checkbox list, counter shows `n / 5`)
- Step 4: session ID (auto-suggested `G001`, `G002`, ...)
- **Start** disabled until all counts are correct

---

## 7. Audit Log

- Monospace, small font
- Columns: `time | actor | action | sessionId`
- New entries appear at top, animated in
- No pagination — tail only

---

## 8. Rule: Every destructive action writes an audit entry

Server writes the audit entry. Client only displays. Never fabricate audit entries client-side.

---

## 9. Testing Checklist

- [ ] Login fails with wrong password
- [ ] Duplicate participant ID shows inline error
- [ ] Session setup Start disabled until counts correct
- [ ] Pause freezes the player timer
- [ ] Reset requires typed confirmation
- [ ] Audit log updates live
```
