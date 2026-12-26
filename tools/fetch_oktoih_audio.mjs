#!/usr/bin/env node
/**
 * Аудио осмогласия для раздела «Октоих по гласам».
 *
 *   node tools/fetch_oktoih_audio.mjs [--dry]
 *
 * Источник: «Школа церковного пения. Осмогласие» — azbyka.ru, Издательский
 * Совет РПЦ, хор храма Рождества Пресвятой Богородицы в Крылатском.
 * Запись сделана отдельно по партиям (сопрано, альт, тенор, бас), поэтому для
 * каждого напева скрипт скачивает четыре партии и сводит их в один файл —
 * получается полный хор.
 *
 * Для каждого из восьми гласов берутся три напева:
 *   tropar — «Тропарь воскресный» (тропарный напев),
 *   stihir — «Стихира воскресная» (стихирный напев),
 *   vozvah — «Господи, воззвах…» (на Господи воззвах).
 *
 * Номера треков в альбоме зафиксированы в OK_TRACKS ниже (взяты из JSON-LD
 * альбома; страница альбома может исчезнуть, а файлы на media.azbyka.ru — нет).
 *
 * Результат: ok-g<N>-<tropar|stihir|vozvah>.mp3 в web/assets/audio/ и
 * apk_decoded/assets/public/assets/audio/ (mono 44.1 kHz, 56 kbps).
 *
 * Нужен ffmpeg: переменная окружения FFMPEG, node_modules/ffmpeg-static/ffmpeg.exe
 * либо ffmpeg в PATH.
 */
import fs from 'node:fs';

import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => path.join(ROOT, ...parts);
const dry = process.argv.includes('--dry');

const BASE = 'https://media.azbyka.ru/audio/Molitvy-i-bogosluzhenija/shkola-tserkovnogo-penija-osmoglasie';
const PART_DIRS = ['01-Soprano', '02-Alto', '03-Tenor', '04-Bas'];

/** Номер трека альбома для каждого гласа и напева. */
const OK_TRACKS = {
  1: { vozvah: 1, stihir: 4, tropar: 7 },
  2: { vozvah: 12, stihir: 15, tropar: 18 },
  3: { vozvah: 22, stihir: 25, tropar: 28 },
  4: { vozvah: 33, stihir: 36, tropar: 39 },
  5: { vozvah: 45, stihir: 48, tropar: 51 },
  6: { vozvah: 55, stihir: 58, tropar: 61 },
  7: { vozvah: 66, stihir: 69, tropar: 72 },
  8: { vozvah: 76, stihir: 79, tropar: 82 },
};

const KINDS = ['tropar', 'stihir', 'vozvah'];

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  const local = p('node_modules/ffmpeg-static/ffmpeg.exe');
  if (fs.existsSync(local)) return local;
  const staticLocal = p('out/ff/node_modules/ffmpeg-static/ffmpeg.exe');
  if (fs.existsSync(staticLocal)) return staticLocal;
  return 'ffmpeg';
}
const ff = findFfmpeg();

function fetchBuffer(url) {
  return fetch(url, { headers: { 'user-agent': 'bogosluzhenie-segodnya/build' } }).then((r) => {
    if (!r.ok) throw new Error(`${url} -> ${r.status}`);
    return r.arrayBuffer();
  });
}

function mixAndEncode(sources, outFile) {
  const args = ['-y', '-hide_banner', '-loglevel', 'error'];
  for (const s of sources) args.push('-i', s);
  args.push(
    '-filter_complex',
    // normalize=0 складывает партии как есть; volume=0.30 и лимитер не дают
    // хору уйти в клиппинг: сумма четырёх партий даёт пики около 2.4, а
    // libmp3lame ещё немного добавляет пиков на своём кодировании.
    `amix=inputs=${sources.length}:duration=longest:normalize=0,volume=0.30,alimiter=limit=0.9`,
    '-vn', '-ac', '1', '-ar', '44100',
    '-c:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1',
    outFile
  );
  execFileSync(ff, args, { stdio: 'inherit' });
}

async function main() {
  const jobs = [];
  for (const glas of Object.keys(OK_TRACKS)) {
    for (const kind of KINDS) {
      jobs.push({
        glas: Number(glas),
        kind,
        fileName: `ok-g${glas}-${kind}.mp3`,
        urls: PART_DIRS.map((d) => `${BASE}/${d}/${OK_TRACKS[glas][kind]}.mp3`),
      });
    }
  }

  const targets = [p('web/assets/audio'), p('apk_decoded/assets/public/assets/audio')];
  // Кэш партий в out/ (вне репозитория): повторный запуск не качает заново.
  const tmp = p('out/oktoih-src');
  fs.mkdirSync(tmp, { recursive: true });
  let done = 0;
  let total = 0;

  for (const job of jobs) {
    if (dry) {
      console.log(`[dry] ${job.fileName}: ${job.urls.length} партий`);
      done++;
      continue;
    }
    const sources = [];
    for (let i = 0; i < job.urls.length; i++) {
      const f = path.join(tmp, `${job.glas}-${job.kind}-${PART_DIRS[i]}.mp3`);
      if (!fs.existsSync(f) || fs.statSync(f).size === 0) {
        fs.writeFileSync(f, Buffer.from(await fetchBuffer(job.urls[i])));
      }
      sources.push(f);
    }
    if (sources.length < 2) {
      console.warn(`[oktoih-audio] ${job.fileName}: меньше двух партий, микс пропущен`);
      continue;
    }
    for (const dir of targets) {
      fs.mkdirSync(dir, { recursive: true });
      mixAndEncode(sources, path.join(dir, job.fileName));
    }
    total += fs.statSync(path.join(targets[0], job.fileName)).size;
    done++;
    console.log(`[oktoih-audio] ${job.fileName}: ${sources.length} партий, всего ${(total / 1048576).toFixed(1)} MB`);
  }

  console.log(`[oktoih-audio] готово файлов: ${done}, кэш партий: ${tmp}`);
}

main().catch((e) => {
  console.error('[oktoih-audio] ошибка:', e.message);
  process.exit(1);
});