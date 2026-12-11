#!/usr/bin/env node
/**
 * Сжатие аудио приложения: mp3 молитв -> mono 56 kbps, правило Фотия -> 48 kbps AAC.
 *
 *   node tools/compress_audio.mjs [--dry]
 *
 * Нужен ffmpeg: переменная окружения FFMPEG, локальный out/ff/node_modules/ffmpeg-static,
 * либо ffmpeg в PATH.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => path.join(ROOT, ...parts);
const dry = process.argv.includes('--dry');

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const local = p('out/ff/node_modules/ffmpeg-static/ffmpeg.exe');
  if (fs.existsSync(local)) return local;
  return 'ffmpeg';
}
const ff = findFfmpeg();

const targets = [
  { dir: 'apk_decoded/assets/public/assets', m4a: true },
  { dir: 'web/assets', m4a: true },
];

let before = 0;
let after = 0;
let count = 0;

for (const t of targets) {
  const audioDir = p(t.dir, 'audio');
  if (fs.existsSync(audioDir)) {
    for (const name of fs.readdirSync(audioDir).filter((n) => /^(mr-\d+|kanon[a-z-]*)\.mp3$/.test(n))) {
      const file = path.join(audioDir, name);
      const tmp = file + '.tmp.mp3';
      if (!dry) {
        execFileSync(ff, ['-y', '-hide_banner', '-loglevel', 'error', '-i', file,
          '-map', '0:a:0', '-vn', '-ac', '1', '-ar', '44100',
          '-c:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1', tmp], { stdio: 'inherit' });
        before += fs.statSync(file).size;
        after += fs.statSync(tmp).size;
        fs.renameSync(tmp, file);
      }
      count++;
    }
  }
  const m4a = p(t.dir, 'pravilo-fotiy.m4a');
  if (t.m4a && fs.existsSync(m4a)) {
    const tmp = m4a + '.tmp.m4a';
    if (!dry) {
      execFileSync(ff, ['-y', '-hide_banner', '-loglevel', 'error', '-i', m4a,
        '-map', '0:a:0', '-vn', '-ac', '1', '-ar', '44100',
        '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', '-map_metadata', '-1', tmp], { stdio: 'inherit' });
      before += fs.statSync(m4a).size;
      after += fs.statSync(tmp).size;
      fs.renameSync(tmp, m4a);
    }
    count++;
  }
}

if (dry) {
  console.log(`[dry] будет обработано файлов: ${count}`);
} else {
  console.log(`[audio] файлов: ${count}, ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
}
