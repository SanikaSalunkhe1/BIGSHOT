import { claimSeat } from '../apps/web/src/lib/api/player.js';

async function testPlayerLib() {
  try {
    const res = await claimSeat({
      roomCode: '5U76SK',
      participantCode: 'P001'
    });
    console.log('claimSeat response:', res);
  } catch (err) {
    console.log('claimSeat handled error properly:', err.message);
  }
}

testPlayerLib();
