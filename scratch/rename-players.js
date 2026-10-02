import mongoose from 'mongoose';
import { Participant } from '../backend/src/models/index.js';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function renamePlayers() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const updates = [
    { code: 'P001', name: 'Player 1' },
    { code: 'P002', name: 'Player 2' },
    { code: 'P003', name: 'Player 3' },
    { code: 'P004', name: 'Player 4' },
    { code: 'P005', name: 'Player 5' },
    { code: 'P006', name: 'Player 6' }
  ];
  
  for (const u of updates) {
    await Participant.updateOne({ participantCode: u.code }, { $set: { name: u.name, displayName: u.name } });
  }
  
  console.log("Renamed players to Player 1-6 successfully!");
  process.exit(0);
}

renamePlayers();
