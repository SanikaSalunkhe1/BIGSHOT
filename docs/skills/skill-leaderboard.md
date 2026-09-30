# Skill: Leaderboard

**Files:**
- `apps/server/src/engine/scoring.js` — comparator + rank assignment
- `apps/server/src/routes/leaderboard.routes.js` — REST + CSV
- `apps/web/src/screens/public/Leaderboard.jsx` — projector view

---

## 1. Ranking Comparator

Priority order:
1. `finalLives` — higher is better
2. `correctCount` — higher is better
3. `totalTimeMs` — lower is better

```js
export function compareEntries(a, b) {
  if (a.finalLives !== b.finalLives) return b.finalLives - a.finalLives;
  if (a.correctCount !== b.correctCount) return b.correctCount - a.correctCount;
  return a.totalTimeMs - b.totalTimeMs;
}
```

---

## 2. Rank Assignment (with shared ranks for perfect ties)

```js
export function assignRanks(entries) {
  entries.sort(compareEntries);
  let rank = 1;
  return entries.map((e, i) => {
    if (i > 0) {
      const prev = entries[i - 1];
      const tied =
        prev.finalLives === e.finalLives &&
        prev.correctCount === e.correctCount &&
        prev.totalTimeMs === e.totalTimeMs;
      if (!tied) rank = i + 1;
    }
    return { ...e, rank };
  });
}
```

---

## 3. When Leaderboard Updates

- On session `COMPLETED`:
  1. Compute each player's stats from `sessionPlayers`.
  2. Insert `LeaderboardEntry` documents.
  3. Re-fetch full leaderboard, sort, assign ranks.
  4. Persist updated ranks.
  5. Broadcast `leaderboard:update` to `admin` room and a public room `leaderboard`.

---

## 4. Public View

- Full-viewport, dark, high contrast
- Columns: Rank | Name/ID | Lives | Correct | Time
- Rank 1 row: gold accent
- Animation: rows slide when rank changes (framer-motion or CSS transition)
- Refresh: socket `leaderboard:update` + 5s polling fallback

---

## 5. CSV Export

Columns in exact order:
```
rank,participantId,name,finalLives,correctCount,totalTimeMs,completedAt
```

Stream the response with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="leaderboard.csv"`.

---

## 6. Tie Handling

- Perfect tie → shared rank.
- Admin can open a **Resolve Tie** modal:
  - Pick winner
  - Enter reason
  - Writes audit entry
  - Updates `rank` explicitly for both entries

---

## 7. Tests

- [ ] Higher lives ranks first
- [ ] Equal lives, higher correct ranks first
- [ ] Equal lives + correct, lower time ranks first
- [ ] Perfect tie → shared rank
- [ ] CSV column order matches spec
- [ ] Ranks recompute after new session completes
```
