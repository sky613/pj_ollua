// 명상 음악과 호흡 안내음(WAV) 생성.
// node scripts/gen-audio-placeholders.js
const fs = require('fs');
const path = require('path');

// 8kHz / 8bit mono: 용량을 작게 유지 (placeholder 용도)
function wav({ seconds, sampleRate = 8000, render }) {
  const n = Math.floor(seconds * sampleRate);
  const data = Buffer.alloc(n);
  for (let i = 0; i < n; i += 1) {
    const t = i / sampleRate;
    const v = Math.max(-1, Math.min(1, render(t, seconds)));
    data.writeUInt8(Math.round((v + 1) * 127.5), i);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const out = path.join(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(out, { recursive: true });
const files = [
  ['cue-tick.wav', 0.08, (t) => 0.4 * Math.sin(2 * Math.PI * 880 * t) * (1 - t / 0.08)],
  ['cue-chime.wav', 0.9, (t) => 0.35 * Math.sin(2 * Math.PI * 523 * t) * Math.exp(-3 * t)],
];
for (const [name, sec, fn] of files) {
  fs.writeFileSync(path.join(out, name), wav({ seconds: sec, render: fn }));
  console.log('wrote', name);
}
require('./gen-meditation-music').generateAll();
