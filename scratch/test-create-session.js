// Using native fetch

async function testCreateSession() {
  const token = "we need a token to test this, so let's just bypass it or login first";
  
  const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@technitude.org', password: 'Password123!' })
  });
  
  const loginData = await loginRes.json();
  const tokenHeader = loginRes.headers.get('set-cookie')?.split(';')[0];
  console.log("Login Response:", loginData);

  const qsRes = await fetch('http://localhost:4000/api/v1/admin/question-sets', {
    headers: { 'Cookie': tokenHeader }
  });
  const qsData = await qsRes.json();
  const qsId = qsData.data[0]._id;

  const partRes = await fetch('http://localhost:4000/api/v1/admin/participants?waitingOnly=true', {
    headers: { 'Cookie': tokenHeader }
  });
  const partData = await partRes.json();
  const pIds = partData.data.slice(0, 6).map(p => p._id);
  
  console.log("Payload:", {
    participantIds: pIds,
    bigShotParticipantId: pIds[0],
    questionSetVersionId: qsId
  });

  const createRes = await fetch('http://localhost:4000/api/v1/admin/sessions', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': tokenHeader 
    },
    body: JSON.stringify({
      participantIds: pIds,
      bigShotParticipantId: pIds[0],
      questionSetVersionId: qsId
    })
  });
  
  const createData = await createRes.json();
  console.log("Create Response:", createData);
}

testCreateSession();
