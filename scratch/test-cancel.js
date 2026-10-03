import crypto from 'crypto';

async function testCancel() {
  const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  const cookie = loginRes.headers.get('set-cookie')?.split(';')[0];
  
  // First fetch session to get stateVersion
  const sess = await (await fetch('http://localhost:4000/api/v1/admin/sessions/6ac0b0eaca318baab91cc58c', {
    headers: { 'Cookie': cookie }
  })).json();

  console.log('Session stateVersion:', sess.data?.stateVersion);

  const cancelRes = await fetch('http://localhost:4000/api/v1/admin/sessions/6ac0b0eaca318baab91cc58c/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({
      commandId: crypto.randomUUID(),
      expectedVersion: sess.data?.stateVersion || 1,
      reason: 'Host cancelled',
      confirm: true
    })
  });
  console.log('Cancel result:', await cancelRes.json());
}

testCancel().catch(console.error);
