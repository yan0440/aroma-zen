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
  title: '列印功能全面升級',
  changes: [
    '新增列印功能：精油、穴道、中藥、方劑、書籍與名詞材料的詳細頁，都可以直接列印成整齊的版面',
    '列印版面新增標籤列：名稱下方會顯示大分類與分類標籤（例如「精油」、「表裡雙解」、「補陰」）',
    '書籍與名詞材料列印前，可選擇「全部列印」或只勾選要列印的章節，子章節會一併選取',
    '名詞材料的內容架構（章節、小標題、表格）現在也能完整列印',
    '後台列表新增「列印」按鈕：精油、穴道、中藥、方劑可直接列印；書籍與名詞材料會先進入檢視頁，再選擇章節列印',
    '穴道分類的「穴道地圖」按鈕移到筆數左邊，並調整間距，與其他分類的版面一致',
    '修正列印預覽會出現整個網頁的問題，現在只會輸出百科內容與頁尾',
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