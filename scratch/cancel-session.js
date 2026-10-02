// using native fetch
import crypto from 'crypto';

async function cancelTestSession() {
  const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  const tokenHeader = loginRes.headers.get('set-cookie')?.split(';')[0];

  const sessRes = await fetch('http://localhost:4000/api/v1/admin/sessions', {
    headers: { 'Cookie': tokenHeader }
  });
  const sessions = await sessRes.json();
  
  if (sessions.data && sessions.data.length > 0) {
    const id = sessions.data[0]._id;
    console.log("Canceling session:", id);
    const cancelRes = await fetch(`http://localhost:4000/api/v1/admin/sessions/${id}/cancel`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Cookie': tokenHeader 
      },
      body: JSON.stringify({ 
        reason: 'Releasing players for user testing',
        commandId: crypto.randomUUID(),
        expectedVersion: 1,
        confirm: true 
      })
    });
    console.log("Cancel Result:", await cancelRes.json());
  } else {
    console.log("No sessions to cancel.");
  }
}

cancelTestSession();
