import fs from 'node:fs';
const f = 'public/atlas/index.html';
let h = fs.readFileSync(f, 'utf8');
if (h.includes('atlas-perf.js')) { console.log('已經注入過了'); process.exit(0); }
fs.mkdirSync('backup', { recursive: true });
if (!fs.existsSync('backup/atlas-index.before-perf.html')) fs.writeFileSync('backup/atlas-index.before-perf.html', h);
const tag = '<script src="atlas-perf.js"></script>';
const i = h.lastIndexOf('</body>');
h = i >= 0 ? h.slice(0, i) + tag + '\n' + h.slice(i) : h + '\n' + tag;
fs.writeFileSync(f, h);
console.log('完成');