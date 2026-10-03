import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

async function removeDummyPlayers() {
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const Participant = mongoose.model('Participant', new mongoose.Schema({}, { strict: false }));
  
  const dummyCodes = ['P001', 'P002', 'P003', 'P004', 'P005', 'P006'];
  const res = await Participant.deleteMany({ participantCode: { $in: dummyCodes } });
  console.log(`Successfully deleted ${res.deletedCount} fake dummy participants.`);

  const remaining = await Participant.find({});
  console.log('Remaining real registered participants:', remaining.map(p => ({
    code: p.participantCode,
    name: p.name,
    displayName: p.displayName
  })));

  await mongoose.disconnect();
}

removeDummyPlayers().catch(console.error);
