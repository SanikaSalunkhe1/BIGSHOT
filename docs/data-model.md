# Data Model — MongoDB (Mongoose)

All schemas use `mongoose.Schema`. Collections are lowercase pluralized.
All timestamps use `{ timestamps: true }`.

---

## 1. participants

```js
const participantSchema = new mongoose.Schema({
  participantId: { type: String, required: true, unique: true, index: true },
  name:          { type: String, required: true },
  college:       { type: String },
  contact:       { type: String },
}, { timestamps: true });
```

**Unique index:** `participantId`

---

## 2. sessions

```js
const sessionSchema = new mongoose.Schema({
  sessionId:   { type: String, required: true, unique: true, index: true },
  status: {
    type: String,
    enum: ['WAITING','QUESTION_ACTIVE','ANSWERS_LOCKED','BIG_SHOT_GUESS','ROUND_RESULT','COMPLETED'],
    default: 'WAITING',
  },
  paused:              { type: Boolean, default: false },
  bigShotPlayerId:     { type: String, required: true },
  questionIds:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  currentQuestionIndex:{ type: Number, default: 0 },
  stateVersion:        { type: Number, default: 0 },
  phaseStartedAt:      { type: Date },
  startedAt:           { type: Date },
  endedAt:             { type: Date },
}, { timestamps: true });
```

**Unique index:** `sessionId`

---

## 3. sessionPlayers

```js
const sessionPlayerSchema = new mongoose.Schema({
  sessionId:        { type: String, required: true, index: true },
  participantId:    { type: String, required: true, index: true },
  startingLives:    { type: Number, default: 5 },
  currentLives:     { type: Number, default: 5, min: 0 },
  totalCorrect:     { type: Number, default: 0 },
  totalTimeMs:      { type: Number, default: 0 },
  connectionStatus: { type: String, enum: ['online','offline'], default: 'offline' },
  joinedAt:         { type: Date, default: Date.now },
}, { timestamps: true });

sessionPlayerSchema.index({ sessionId: 1, participantId: 1 }, { unique: true });
```

---

## 4. questions

```js
const questionSchema = new mongoose.Schema({
  questionText:      { type: String, required: true },
  options:           { type: [String], required: true, validate: v => v.length === 4 },
  correctOptionIndex:{ type: Number, required: true, min: 0, max: 3 },
  timeLimitMs:       { type: Number, default: 30000 },
  tags:              { type: [String], default: [] },
}, { timestamps: true });
```

---

## 5. responses

```js
const responseSchema = new mongoose.Schema({
  sessionId:      { type: String, required: true, index: true },
  participantId:  { type: String, required: true, index: true },
  questionId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  answerIndex:    { type: Number, default: null }, // null = timeout
  isCorrect:      { type: Boolean, required: true },
  responseTimeMs: { type: Number, required: true },
  voided:         { type: Boolean, default: false },
  submittedAt:    { type: Date, default: Date.now },
  idempotencyKey: { type: String, required: true },
}, { timestamps: true });

responseSchema.index({ sessionId: 1, participantId: 1, questionId: 1 }, { unique: true });
responseSchema.index({ idempotencyKey: 1 }, { unique: true });
```

---

## 6. guesses

```js
const guessSchema = new mongoose.Schema({
  sessionId:         { type: String, required: true, index: true },
  questionId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  bigShotPlayerId:   { type: String, required: true },
  guessedPlayerId:   { type: String, default: null }, // null = timeout
  isCorrect:         { type: Boolean, default: false },
  lifeTransferred:   { type: Boolean, default: false },
  reason:            { type: String, enum: ['CORRECT','WRONG','TIMEOUT','NO_WRONG_TARGET','TARGET_ZERO_LIVES'], default: null },
  targetLivesBefore: { type: Number, default: null },
  targetLivesAfter:  { type: Number, default: null },
  bigShotLivesBefore:{ type: Number, default: null },
  bigShotLivesAfter: { type: Number, default: null },
  voided:            { type: Boolean, default: false },
  submittedAt:       { type: Date, default: Date.now },
  idempotencyKey:    { type: String, required: true },
}, { timestamps: true });

guessSchema.index({ sessionId: 1, questionId: 1 }, { unique: true });
guessSchema.index({ idempotencyKey: 1 }, { unique: true });
```

---

## 7. leaderboard

```js
const leaderboardSchema = new mongoose.Schema({
  participantId: { type: String, required: true, unique: true, index: true },
  sessionId:     { type: String, required: true, index: true },
  finalLives:    { type: Number, required: true },
  correctCount:  { type: Number, required: true },
  totalTimeMs:   { type: Number, required: true },
  rank:          { type: Number, required: true },
  completedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

leaderboardSchema.index({ finalLives: -1, correctCount: -1, totalTimeMs: 1 });
```

---

## 8. auditLog

```js
const auditLogSchema = new mongoose.Schema({
  action:     { type: String, required: true },
  actor:      { type: String, enum: ['admin','system'], required: true },
  sessionId:  { type: String, index: true },
  payload:    { type: mongoose.Schema.Types.Mixed },
  timestamp:  { type: Date, default: Date.now },
});
```

---

## 9. Indexes Summary

| Collection | Index | Unique |
|---|---|---|
| participants | participantId | ✅ |
| sessions | sessionId | ✅ |
| sessionPlayers | (sessionId, participantId) | ✅ |
| responses | (sessionId, participantId, questionId) | ✅ |
| responses | idempotencyKey | ✅ |
| guesses | (sessionId, questionId) | ✅ |
| guesses | idempotencyKey | ✅ |
| leaderboard | participantId | ✅ |
| leaderboard | (finalLives:-1, correctCount:-1, totalTimeMs:1) | ❌ |

---

## 10. Write-Through Rules

Every mutation:
1. Validate in memory against the game engine's invariants.
2. Apply in-memory.
3. Increment `stateVersion`.
4. Persist to Mongo.
5. If Mongo write fails: retry 3× with backoff, then keep in memory and log an error.

Reads always come from in-memory engine first, falling back to Mongo only on cold boot.
```
