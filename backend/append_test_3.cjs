const fs = require('fs');
let code = fs.readFileSync('tests/integration/operatorControls.test.js', 'utf8');
code = code.replace("});\n", `
  it('voids current round after a HIT was settled', async () => {
    let session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // Submit answers and Proxy Guess so it's a HIT
    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 1 ? 'C' : 'B';
      await request(app)
        .post(\`/api/v1/sessions/\${sessionId}/answers\`)
        .set('Authorization', \`Bearer \${playerTokens[i].token}\`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    const proxyRes = await request(app)
      .post(\`/api/v1/admin/sessions/\${sessionId}/proxy-guess\`)
      .set('Authorization', \`Bearer \${hostToken}\`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: playerTokens[1].participantId,
        reason: 'Proxying'
      });
      
    expect(proxyRes.status).toBe(200);

    // Now void it from ROUND_RESULT phase
    session = await GameSession.findById(sessionId);
    const voidRes = await request(app)
      .post(\`/api/v1/admin/sessions/\${sessionId}/void-round\`)
      .set('Authorization', \`Bearer \${hostToken}\`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion,
        roundAttemptId: attemptId,
        reason: 'Organizer challenge sustained after round hit'
      });

    expect(voidRes.status).toBe(200);
    
    // Verify superseded
    const oldAttempt = await RoundAttempt.findById(attemptId);
    expect(oldAttempt.status).toBe(ROUND_ATTEMPT_STATUS.SUPERSEDED);
    
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
  });
});
`);
fs.writeFileSync('tests/integration/operatorControls.test.js', code);
console.log('Appended TEST 03 void after hit');
