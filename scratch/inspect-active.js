import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

async function inspect() {
  await mongoose.connect(process.env.MONGODB_URI);
  const GameSession = mongoose.model('GameSession', new mongoose.Schema({}, { strict: false }));
  const Participant = mongoose.model('Participant', new mongoose.Schema({}, { strict: false }));

  const sessions = await GameSession.find({});
  console.log('=== SESSIONS IN DB ===');
  for (const s of sessions) {
    console.log(`ID: ${s._id} | Code: ${s.publicCode} | Phase: ${s.phase} | Seats: ${s.seats?.map(st => st.participantCode).join(', ')}`);
  }

  const participants = await Participant.find({});
  console.log('\n=== PARTICIPANTS IN DB ===');
  for (const p of participants) {
    console.log(`Code: ${p.participantCode} | Name: ${p.name} | activeSessionId: ${p.activeSessionId} | completedScoredSessionId: ${p.completedScoredSessionId}`);
  }

  await mongoose.disconnect();
}

inspect().catch(console.error);
