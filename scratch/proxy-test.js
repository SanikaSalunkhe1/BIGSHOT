// using native fetch
import crypto from 'crypto';

async function proxyTest() {
  const loginRes = await fetch('http://localhost:5173/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  const tokenHeader = loginRes.headers.get('set-cookie')?.split(';')[0];
  
  if (!loginRes.ok) {
    console.error("Login failed via proxy:", await loginRes.text());
    return;
  }
  
  console.log("Logged in via proxy.");
}

proxyTest();
