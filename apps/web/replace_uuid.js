import fs from 'fs';

const files = [
  'd:/Code/BIGSHOT/apps/web/src/lib/api/player.js',
  'd:/Code/BIGSHOT/apps/web/src/lib/api/admin.js',
  'd:/Code/BIGSHOT/apps/web/src/features/admin/SessionControl.jsx'
];

files.forEach(f => {
  let code = fs.readFileSync(f, 'utf8');
  if (code.includes('crypto.randomUUID()')) {
    code = code.replace(/crypto\.randomUUID\(\)/g, 'generateUUID()');
    const importPath = f.includes('SessionControl') ? '../../utils/uuid.js' : '../utils/uuid.js';
    const importStmt = `import { generateUUID } from '${importPath}';\n`;
    if (!code.includes('generateUUID')) {
      code = importStmt + code;
    } else if (!code.includes(importStmt)) {
      code = importStmt + code;
    }
    fs.writeFileSync(f, code);
    console.log('Updated ' + f);
  }
});
