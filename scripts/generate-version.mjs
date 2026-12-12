import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const projectDirectory = path.resolve(
  currentDirectory,
  '..'
);

const publicDirectory = path.join(
  projectDirectory,
  'public'
);

const srcDirectory = path.join(
  projectDirectory,
  'src'
);

const publicVersionFile = path.join(
  publicDirectory,
  'version.json'
);

const generatedVersionFile = path.join(
  srcDirectory,
  'generatedVersion.js'
);

/*
 * 每次發布前修改這裡。
 * 請只列出這次實際完成並要發布的功能。
 */
const releaseNotes = {
  title: '列印排版升級與精油標籤優化',
  changes: [
  "列印版面全面改版：標題旁顯示英文名稱，項目編號與內容、段落之間加大間距，並自動去除多餘空白與空行",
  "精油、穴道、中藥、方劑列印新增「簡介」，沒有填寫時自動省略",
  "中藥與方劑列印文末新增「重要提醒」，提醒內容僅供學術參考",
  "列印頁首改為顯示「年月日 時間 印製」，文末加上「本草與芳香數位百科」，並新增每頁頁碼",
  "書籍與名詞材料列印時，每個章節各自使用獨立大標題，不再顯示小標題",
  "精油詳細頁標籤改版：體質與化學屬性依頓號拆成獨立小標籤，並去除「體質」「屬性」字尾與「精油」分類標籤",
  "精油圖卡標籤同步更新，並保留「精油」標籤"
],
};

fs.mkdirSync(publicDirectory, {
  recursive: true,
});

fs.mkdirSync(srcDirectory, {
  recursive: true,
});

const now = new Date();

const version = [
  now.getUTCFullYear(),
  String(now.getUTCMonth() + 1).padStart(2, '0'),
  String(now.getUTCDate()).padStart(2, '0'),
  String(now.getUTCHours()).padStart(2, '0'),
  String(now.getUTCMinutes()).padStart(2, '0'),
  String(now.getUTCSeconds()).padStart(2, '0'),
].join('-');

const appVersion = `v${version}`;

const release = {
  version: appVersion,
  publishedAt: now.toISOString(),
  title: releaseNotes.title,
  changes: releaseNotes.changes,
};

const generatedVersionJs = [
  `export const APP_VERSION = ${JSON.stringify(appVersion)};`,
  '',
  `export const APP_RELEASE = ${JSON.stringify(
    release,
    null,
    2
  )};`,
  '',
].join('\n');

fs.writeFileSync(
  publicVersionFile,
  JSON.stringify(release, null, 2),
  'utf8'
);

fs.writeFileSync(
  generatedVersionFile,
  generatedVersionJs,
  'utf8'
);

console.log(`版本號已產生：${appVersion}`);
console.log(`已更新：${publicVersionFile}`);
console.log(`已更新：${generatedVersionFile}`);