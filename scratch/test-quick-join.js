import mongoose from 'mongoose';
import { Participant, QuestionSet, GameSession, Event, SeatClaim } from '../backend/src/models/index.js';

async function verifySimpleJoin() {
  try {
    await mongoose.connect('mongodb+srv://tanvimhatre647_db_user:EaWgGHKSPEpJdSGd@cluster0.xlft9mf.mongodb.net/bigshot?appName=Cluster0');
    console.log('Connected to DB');

    // 1. Reset participant active states for testing
    await Participant.updateMany({}, { activeSessionId: null, completedScoredSessionId: null });
    const participants = await Participant.find({}).limit(6);
    const questionSet = await QuestionSet.findOne({ status: 'PUBLISHED' });
    const event = await Event.findOne({ slug: 'technitude-2026' });

    console.log(`Found ${participants.length} participants and QuestionSet: ${questionSet?.name}`);

    // 2. Login to admin API
    const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
    });
    const loginData = await loginRes.json();
    const token = loginData.data?.token;

    // 3. Create Session
    const sessRes = await fetch('http://localhost:4000/api/v1/admin/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `bs_session=${token}` },
      body: JSON.stringify({
        participantIds: participants.map(p => p._id.toString()),
        bigShotParticipantId: participants[0]._id.toString(),
        questionSetVersionId: questionSet._id.toString()
      })
    });
    const sessData = await sessRes.json();
    const session = sessData.data?.session;
    const roomCode = session.publicCode;
    console.log(`Created Room: ${roomCode}`);

    // 4. Test player join with ONLY Room Code + Participant Code (NO ENTRY KEY)
    const testPlayerCode = participants[0].participantCode;
    console.log(`Testing join for PC seat: ${testPlayerCode}...`);

    const claimRes = await fetch('http://localhost:4000/api/v1/join/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomCode: roomCode,
        participantCode: testPlayerCode
      })
    });
    const claimData = await claimRes.json();

    console.log('Join Response status:', claimRes.status);
    console.log('Join Player Data:', claimData.data?.player);

    if (claimRes.ok && claimData.data?.player?.participantCode === testPlayerCode) {
      console.log('----------------------------------------------------');
      console.log(' SUCCESS: College PC joined with ONLY Room + Code! ');
      console.log('----------------------------------------------------');
    } else {
      console.error('Failed join response:', claimData);
    }

    // 5. Clean up test session
    await fetch(`http://localhost:4000/api/v1/admin/sessions/${session._id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `bs_session=${token}` },
      body: JSON.stringify({
        commandId: crypto.randomUUID(),
        confirm: true,
        reason: 'Automated test cleanup',
        expectedVersion: session.stateVersion
      })
    });
    console.log('Cleaned up session.');
    process.exit(0);
  } catch (err) {
    console.error('Error in verify:', err);
    process.exit(1);
  }
}

verifySimpleJoin();
