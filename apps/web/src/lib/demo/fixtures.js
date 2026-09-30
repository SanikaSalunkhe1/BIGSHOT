export const demoParticipants = [
  { code: 'P001', name: 'Player One', role: 'Big Shot', lives: 5 },
  { code: 'P002', name: 'Player Two', role: 'Normal', lives: 5 },
  { code: 'P003', name: 'Player Three', role: 'Normal', lives: 5 },
  { code: 'P004', name: 'Player Four', role: 'Normal', lives: 5 },
  { code: 'P005', name: 'Player Five', role: 'Normal', lives: 5 },
  { code: 'P006', name: 'Player Six', role: 'Normal', lives: 5 },
];

export const demoQuestion = {
  id: 'q1',
  text: 'What protocol does the web use?',
  timeLimit: 30
};

export const demoOptions = [
  { letter: 'A', text: 'HTTP' },
  { letter: 'B', text: 'FTP' },
  { letter: 'C', text: 'SMTP' },
  { letter: 'D', text: 'SSH' },
];

export const demoSession = {
  id: 'DEMO01',
  roomCode: 'DEMO01',
  status: 'active',
  round: 1,
  totalRounds: 5
};

export const demoLeaderboard = [
  { rank: 1, name: 'Player One', lives: 6, time: '2.4s' },
  { rank: 2, name: 'Player Three', lives: 5, time: '3.1s' },
  { rank: 3, name: 'Player Four', lives: 5, time: '4.5s' },
  { rank: 4, name: 'Player Five', lives: 5, time: '5.2s' },
  { rank: 5, name: 'Player Six', lives: 5, time: '6.0s' },
  { rank: 6, name: 'Player Two', lives: 4, time: '12.1s' },
];

export const demoRoundResult = {
  status: 'complete',
  correctAnswer: 'A',
  playerCorrect: true,
  lifeChange: '+1',
  lives: 6,
  message: 'Correct read: one life transferred',
  detail: 'Your answer was HTTP. You guessed Player Two incorrectly answered.',
  participants: [
    { code: 'P001', lives: 6 },
    { code: 'P002', lives: 4 },
    { code: 'P003', lives: 5 },
    { code: 'P004', lives: 5 },
    { code: 'P005', lives: 5 },
    { code: 'P006', lives: 5 }
  ]
};
