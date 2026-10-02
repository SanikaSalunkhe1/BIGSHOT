import crypto from 'crypto';

async function testFetch() {
  const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  const tokenHeader = loginRes.headers.get('set-cookie')?.split(';')[0];

  const res = await fetch('http://localhost:4000/api/v1/admin/participants?waitingOnly=true', {
    headers: { 'Cookie': tokenHeader }
  });
  console.log(await res.json());
}

testFetch();
