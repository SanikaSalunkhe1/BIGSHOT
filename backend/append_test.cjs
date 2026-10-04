const fs = require('fs');
let code = fs.readFileSync('tests/integration/operatorControls.test.js', 'utf8');
code = code.replace("});\n", `
  it('restarts a session cleanly and releases previous participants', async () => {
    let session = await GameSession.findById(sessionId);
    
    const restartRes = await request(app)
      .post(\`/api/v1/admin/sessions/\${sessionId}/restart\`)
      .set('Authorization', \`Bearer \${hostToken}\`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion,
        reason: 'Restarting due to system failure'
      });
      
    expect(restartRes.status).toBe(200);
    expect(restartRes.body.data.oldSessionId).toBe(sessionId);
    
    const oldSession = await GameSession.findById(sessionId);
    expect(oldSession.phase).toBe(PHASES.CANCELLED);
    
    const newSessionId = restartRes.body.data.newSession._id;
    const newSession = await GameSession.findById(newSessionId);
    expect(newSession.phase).toBe(PHASES.WAITING);
  });
});
`);
fs.writeFileSync('tests/integration/operatorControls.test.js', code);
console.log('Appended restart test');
