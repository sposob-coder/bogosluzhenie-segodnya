import { defineConfig } from '@playwright/test';

/**
 * Smoke-тесты интерфейса. Используют установленный Chrome (channel: 'chrome'),
 * поэтому браузеры Playwright скачивать не нужно.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:3100',
    
    headless: true,
    // Smoke-тесты проверяют сетевые ответы (в том числе version.json).
    // Service worker перехватывает их и маскирует запросы для page.route.
    serviceWorkers: 'block',
    // В CI используется системный Chrome (steps не ставят браузеры Playwright).
    // PW_NO_CHROME=1 — взять встроенный chromium (локальные проверки без Chrome).
    channel: process.env.PW_NO_CHROME ? undefined : 'chrome',
    // Картинки azbyka.ru в локальных средах идут через перезаписывающий
    // сертификат; в CI безразлично. Без этого падают проверки иконок.
    ignoreHTTPSErrors: true,
    viewport: { width: 1200, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node tools/server.js',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: true,
    timeout: 30_000,
    env: { PORT: '3100' },
  },
});
