// 안내 음성 없는 Ambient 음악 12곡 합성. node scripts/gen-meditation-music.js (ffmpeg 필요)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// 고음 타악기 없이 낮은 배음만 쓰므로 16kHz / 16bit mono로 저장한다.
const SAMPLE_RATE = 16000;
const TABLE_SIZE = 16384;
const SINE = Float32Array.from({ length: TABLE_SIZE }, (_, i) => Math.sin(2 * Math.PI * i / TABLE_SIZE));
const THEMES = {
  'body-scan': { seconds: 300, root: 48, chordSec: 16, noteSec: 6, brightness: 0.16, melodyGain: 0.035,
    suffixes: ['', '-dawn', '-wave', '-rest'] },
  'sense-focus': { seconds: 180, root: 60, chordSec: 12, noteSec: 3.5, brightness: 0.3, melodyGain: 0.055,
    suffixes: ['', '-light', '-dew', '-breeze'] },
  'before-sleep': { seconds: 600, root: 41, chordSec: 24, noteSec: 12, brightness: 0.06, melodyGain: 0.018,
    suffixes: ['', '-moon', '-cloud', '-dream'] },
};
const PROGRESSIONS = [[0, 5, 9, 7], [0, 9, 5, 0], [5, 0, 7, 0], [0, 5, 0, 7]];
const MELODIES = [[0, 4, 7, 9, 7, 4, 2, 0], [7, 9, 12, 9, 7, 4, 2, 4],
  [4, 2, 0, 7, 4, 9, 7, 0], [0, 7, 4, 2, 4, 7, 9, 7]];
const CHORDS = { 0: [0, 4, 7, 14], 5: [5, 9, 12, 16], 7: [7, 11, 14, 21], 9: [9, 12, 16, 19] };

function addTone(samples, { start, duration, midi, gain, attack, release, brightness, detune = 0 }) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  const step = frequency / SAMPLE_RATE;
  const detunedStep = step * (1 + detune);
  const first = Math.max(0, Math.ceil(start * SAMPLE_RATE));
  const last = Math.min(samples.length, Math.floor((start + duration) * SAMPLE_RATE));
  const offset = first / SAMPLE_RATE - start;
  let phase = (offset * frequency) % 1;
  let chorusPhase = (offset * frequency * (1 + detune) + 0.17) % 1;
  for (let i = first; i < last; i += 1) {
    const elapsed = i / SAMPLE_RATE - start;
    const envelope = Math.max(0, Math.min(1, elapsed / attack, (duration - elapsed) / release));
    const index = Math.floor(phase * TABLE_SIZE);
    const tone = SINE[index] + brightness * SINE[(index * 2) & (TABLE_SIZE - 1)]
      + 0.25 * SINE[Math.floor(chorusPhase * TABLE_SIZE)];
    samples[i] += gain * envelope * envelope * tone;
    phase += step;
    chorusPhase += detunedStep;
    if (phase >= 1) phase -= 1;
    if (chorusPhase >= 1) chorusPhase -= 1;
  }
}

function renderMusic(themeId, variation, seconds = THEMES[themeId].seconds) {
  const theme = THEMES[themeId];
  const samples = new Float32Array(Math.floor(seconds * SAMPLE_RATE));
  const root = theme.root + [0, 2, -2, 5][variation];
  const chordSec = theme.chordSec + variation * 1.5;
  const fade = chordSec / 3;
  const progression = PROGRESSIONS[variation];
  for (let bar = 0; bar * chordSec - fade < seconds; bar += 1) {
    const chord = CHORDS[progression[bar % progression.length]];
    for (let voice = 0; voice < chord.length; voice += 1) {
      addTone(samples, { start: bar * chordSec - fade, duration: chordSec + fade * 2,
        midi: root + chord[voice], gain: 0.038 / (1 + voice * 0.3), attack: fade, release: fade,
        brightness: theme.brightness, detune: 0.0008 * (voice % 2 ? -1 : 1) });
    }
    addTone(samples, { start: bar * chordSec - fade, duration: chordSec + fade * 2,
      midi: root + progression[bar % progression.length] - 12, gain: 0.035,
      attack: fade, release: fade, brightness: 0.03, detune: 0.0004 });
  }
  const melody = MELODIES[variation];
  for (let note = 0; note * theme.noteSec < seconds; note += 1) {
    // 일정 간격으로 쉼을 두어 선율 사이에 여백을 남긴다.
    if ((note + variation) % 7 === 6) continue;
    const start = note * theme.noteSec + theme.noteSec * 0.2;
    addTone(samples, { start, duration: theme.noteSec * 2.4,
      midi: root + 12 + melody[note % melody.length], gain: theme.melodyGain,
      attack: themeId === 'sense-focus' ? 0.3 : 2.5, release: theme.noteSec * 2,
      brightness: theme.brightness * 1.5, detune: 0.001 });
  }

  const fadeSec = Math.min(8, seconds / 2);
  let peak = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const envelope = Math.min(1, i / SAMPLE_RATE / fadeSec, (samples.length - 1 - i) / SAMPLE_RATE / fadeSec);
    samples[i] *= envelope;
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  // 곡마다 같은 여유 음량을 확보하고 clipping을 피한다.
  const scale = peak > 0 ? 0.32 / peak : 0;
  const wav = Buffer.alloc(44 + samples.length * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i += 1) wav.writeInt16LE(Math.round(samples[i] * scale * 32767), 44 + i * 2);
  return wav;
}

// 앱·OTA 용량을 줄이려고 WAV를 AAC(.m4a)로 바꿔 저장한다. ffmpeg가 PATH에 있어야 한다.
function encodeM4a(wavPath, m4aPath) {
  const result = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wavPath, '-c:a', 'aac', '-b:a', '64k', m4aPath],
    { stdio: 'inherit' });
  if (result.error || result.status !== 0) throw new Error(`ffmpeg 변환 실패: ${m4aPath} (ffmpeg 설치 확인)`);
}

function generateAll() {
  const out = path.join(__dirname, '..', 'assets', 'audio');
  fs.mkdirSync(out, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ollua-music-'));
  try {
    for (const [themeId, theme] of Object.entries(THEMES)) {
      theme.suffixes.forEach((suffix, variation) => {
        const name = `${themeId}${suffix}`;
        const wavPath = path.join(tmp, `${name}.wav`);
        fs.writeFileSync(wavPath, renderMusic(themeId, variation));
        encodeM4a(wavPath, path.join(out, `${name}.m4a`));
        console.log('wrote', `${name}.m4a`);
      });
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { renderMusic, generateAll };
if (require.main === module) generateAll();
