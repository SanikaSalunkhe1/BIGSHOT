import mongoose from 'mongoose';
import { Event } from '../backend/src/models/index.js';
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });

async function checkEvents() {
  await mongoose.connect(process.env.MONGODB_URI);
  const events = await Event.find().lean();
  console.log("Total events in DB:", events.length);
  if (events.length > 0) {
    console.log("Events:", events.map(e => ({ id: e._id, name: e.name, status: e.status })));
  }
  process.exit(0);
}

checkEvents();
