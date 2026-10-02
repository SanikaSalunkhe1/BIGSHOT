// using native fetch

async function testFetch() {
  const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  const tokenHeader = loginRes.headers.get('set-cookie')?.split(';')[0];

  const sessRes = await fetch('http://localhost:4000/api/v1/admin/sessions', {
    headers: { 'Cookie': tokenHeader }
  });
  console.log("Sessions:", await sessRes.json());

  const auditRes = await fetch('http://localhost:4000/api/v1/admin/audit?limit=10', {
    headers: { 'Cookie': tokenHeader }
  });
  console.log("Audit:", await auditRes.json());
}

testFetch();
