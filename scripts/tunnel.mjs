import { spawn } from 'node:child_process';

const child = spawn(
  'cloudflared',
  [
    'tunnel',
    '--protocol',
    'http2',
    '--url',
    'http://localhost:5173',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] }
);

let printed = false;

const handleOutput = (data) => {
  const text = data.toString();
  const match = text.match(
    /https:\/\/[a-z0-9-]+\.trycloudflare\.com/
  );

  if (match && !printed) {
    printed = true;
    console.log('\n==============================');
    console.log('  手機測試網址：');
    console.log(`  ${match[0]}`);
    console.log('==============================\n');
  }
};

child.stdout.on('data', handleOutput);
child.stderr.on('data', handleOutput);

child.on('error', () => {
  console.error(
    '找不到 cloudflared，請先安裝：winget install --id Cloudflare.cloudflared'
  );
  process.exit(1);
});

child.on('exit', (code) => {
  console.error(
    `手機測試網址的連線已結束（代碼 ${code ?? '未知'}），電腦版 localhost 不受影響。`
  );
});

process.on('SIGINT', () => child.kill());
process.on('SIGTERM', () => child.kill());