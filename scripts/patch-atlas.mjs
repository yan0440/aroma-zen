import fs from 'node:fs';

const FILE = 'public/atlas/index.html';
let html = fs.readFileSync(FILE, 'utf8');

if (html.includes('atlas-extras.js')) {
  console.log('已經套用過，不需要再做。');
  process.exit(0);
}

fs.mkdirSync('backup', { recursive: true });
fs.copyFileSync(FILE, 'backup/atlas-index.original.html');

const dataIndex = html.indexOf('const DATA');
if (dataIndex < 0) throw new Error('找不到 const DATA');

const scriptStart = html.lastIndexOf('<script', dataIndex);
if (scriptStart < 0) throw new Error('找不到 DATA 所在的 script');

html =
  html.slice(0, scriptStart) +
  '<script src="atlas-extras.js"></script>\n' +
  html.slice(scriptStart);

const pattern = /const PTS\s*=\s*DATA\.points\.map\(/;
if (!pattern.test(html)) throw new Error('找不到 const PTS = DATA.points.map(');

html = html.replace(
  pattern,
  (match) => ';(window.applyAtlasExtras || function () {})(DATA);\n' + match
);

fs.writeFileSync(FILE, html);
console.log('完成，原檔已備份到 backup/atlas-index.original.html');