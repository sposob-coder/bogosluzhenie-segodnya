/**
 * Богослужение сегодня — веб-сервер с прокси к azbyka.ru
 * Раздаёт статику из ./web и проксирует /azbyka/* → https://azbyka.ru/*
 */
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const WEB_DIR = path.join(__dirname, '..', 'web');
const AZBYKA_BASE = 'https://azbyka.ru';
const RADIOVERA_BASE = 'https://radiovera.ru';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.wasm': 'application/wasm',
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.epub': 'application/epub+zip',
  '.webmanifest': 'application/manifest+json',
  '.apk': 'application/vnd.android.package-archive',
};

function serveStatic(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);
  const cacheControl = ext === '.html' || ext === '.webmanifest' ? 'no-cache' : 'public, max-age=31536000, immutable';
  // Range-запросы нужны для перемотки аудио (pravilo-fotiy.m4a и др.)
  const range = req.headers.range;
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
  if (m) {
    let start = m[1] ? parseInt(m[1], 10) : 0;
    let end = m[2] ? parseInt(m[2], 10) : stat.size - 1;
    if (isNaN(start) || start >= stat.size || (m[2] && (isNaN(end) || end < start))) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    end = Math.min(end, stat.size - 1);
    res.writeHead(206, {
      'Content-Type': mime,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Cache-Control': cacheControl,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': cacheControl,
  });
  fs.createReadStream(filePath).pipe(res);
}

function proxyToAzbyka(req, res, targetPath, base = AZBYKA_BASE) {
  const url = new URL(targetPath, base);
  const isAudio = /\.(mp3|m4a|aac|ogg)(\?|$)/i.test(url.pathname);
  const options = {
    hostname: url.hostname,
    port: 443,
    path: url.pathname + url.search,
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
      'Accept': isAudio ? 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8' : 'text/html,application/xhtml+xml',
      'Accept-Language': 'ru-RU,ru;q=0.9',
      'Referer': base + '/',
    },
    rejectUnauthorized: true,
  };
  // Проброс Range, чтобы работала перемотка аудио
  if (req.headers.range) options.headers['Range'] = req.headers.range;

  const proxyReq = https.request(options, (proxyRes) => {
    // Обрыв соединения с azbyka в середине ответа эмитит 'error' на потоке:
    // без слушателя это uncaught exception и падение всего сервера.
    proxyRes.on('error', (err) => {
      console.error('Proxy stream error:', err.message);
      res.destroy();
    });
    const headers = { ...proxyRes.headers };
    // Разрешаем CORS для нашего домена
    headers['Access-Control-Allow-Origin'] = '*';
    headers['Accept-Ranges'] = 'bytes';
    // Расжатую длину нельзя доверять, только если контент был сжат
    if (headers['content-encoding']) {
      delete headers['content-encoding'];
      delete headers['content-length'];
    }
    res.writeHead(proxyRes.statusCode, headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err.message);
    if (res.headersSent) { res.end(); return; }
    res.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad gateway: ' + err.message);
  });

  proxyReq.end();
}

const server = http.createServer((req, res) => {
  let url;
  let pathname;
  try {
    url = new URL(req.url, `http://localhost:${PORT}`);
    pathname = decodeURIComponent(url.pathname);
  } catch (err) {
    // Битая кодировка в URL (%zz) раньше роняла весь сервер.
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  // Прокси /azbyka/* → https://azbyka.ru/*
  if (pathname.startsWith('/azbyka/')) {
    const targetPath = pathname.slice('/azbyka'.length) + url.search;
    console.log(`[proxy] ${req.method} ${pathname} → ${AZBYKA_BASE}${targetPath}`);
    return proxyToAzbyka(req, res, targetPath);
  }

  // Прокси /radiovera/* → https://radiovera.ru/* (аудио Радио Вера, без CORS)
  if (pathname.startsWith('/radiovera/')) {
    const targetPath = pathname.slice('/radiovera'.length) + url.search;
    console.log(`[proxy] ${req.method} ${pathname} → ${RADIOVERA_BASE}${targetPath}`);
    return proxyToAzbyka(req, res, targetPath, RADIOVERA_BASE);
  }

  // Статика из web/
  const filePath = path.join(WEB_DIR, pathname === '/' ? 'index.html' : pathname);

  // Защита от path traversal: сравниваем через path.relative, а не startsWith,
  // иначе /web_evil проходил проверку как «внутри web».
  const rel = path.relative(WEB_DIR, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      serveStatic(req, res, filePath);
    } else {
      // SPA fallback
      const indexPath = path.join(WEB_DIR, 'index.html');
      if (fs.existsSync(indexPath)) {
        serveStatic(req, res, indexPath);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    }
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end('Server error');
  }
});

// Туннели (cloudflared/ngrok) держат соединения дольше стандартных 5 секунд.
// Без этого keep-alive обрывается и туннель отдаёт 520/530.
server.keepAliveTimeout = 65000;
server.headersTimeout = 70000;
server.requestTimeout = 0;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Богослужение сегодня — сервер запущен на http://localhost:${PORT}`);
});
