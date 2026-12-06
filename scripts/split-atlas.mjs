import fs from 'node:fs';

const f = 'public/atlas/index.html';
let h = fs.readFileSync(f, 'utf8');
if (h.includes('atlas-data.js')) { console.log('已經拆過了'); process.exit(0); }

fs.mkdirSync('backup', { recursive: true });
if (!fs.existsSync('backup/atlas-index.before-split.html'))
  fs.writeFileSync('backup/atlas-index.before-split.html', h);

function extract(name) {
  const m = new RegExp('const\\s+' + name + '\\s*=\\s*').exec(h);
  if (!m) throw new Error('找不到 const ' + name);
  const start = m.index + m[0].length;
  let depth = 0, q = null, i = start;
  for (; i < h.length; i++) {
    const c = h[i];
    if (q) {
      if (c === '\\') i++;
      else if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) { i++; break; } }
  }
  const src = h.slice(start, i);
  const value = new Function('return (' + src + ')')();
  const end = h[i] === ';' ? i + 1 : i;
  return { m, start, end, value };
}

const assets = extract('ASSETS');
const data = extract('DATA');

const first = data.m.index < assets.m.index ? data : assets;
const second = first === data ? assets : data;

let out = h.slice(0, second.m.index) + `const ${second === data ? 'DATA' : 'ASSETS'} = window.${second === data ? 'ATLAS_DATA' : 'ATLAS_ASSETS'};` + h.slice(second.end);
out = out.slice(0, first.m.index) + `const ${first === data ? 'DATA' : 'ASSETS'} = window.${first === data ? 'ATLAS_DATA' : 'ATLAS_ASSETS'};` + out.slice(first.end);

const tagStart = out.lastIndexOf('<script', out.indexOf('window.ATLAS_'));
out = out.slice(0, tagStart) +
  '<script src="atlas-data.js"></script>\n<script src="atlas-assets.js"></script>\n' +
  out.slice(tagStart);

const d = data.value;
const lines = [];
lines.push('window.ATLAS_DATA = {');
lines.push('"meridians": [');
lines.push(d.meridians.map(m => '  ' + JSON.stringify(m)).join(',\n'));
lines.push('],');
lines.push('"points": [');
lines.push(d.points.map(p => '  ' + JSON.stringify(p)).join(',\n'));
lines.push(']');
Object.keys(d).filter(k => k !== 'meridians' && k !== 'points').forEach(k => {
  lines[lines.length - 1] += ',';
  lines.push(JSON.stringify(k) + ': ' + JSON.stringify(d[k]));
});
lines.push('};');
fs.writeFileSync('public/atlas/atlas-data.js', lines.join('\n') + '\n');
fs.writeFileSync('public/atlas/atlas-assets.js', 'window.ATLAS_ASSETS = ' + JSON.stringify(assets.value) + ';\n');
fs.writeFileSync(f, out);

const kb = p => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
console.log('index.html', kb(f));
console.log('atlas-data.js', kb('public/atlas/atlas-data.js'));
console.log('atlas-assets.js', kb('public/atlas/atlas-assets.js'));