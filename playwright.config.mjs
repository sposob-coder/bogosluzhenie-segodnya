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
    channel: 'chrome',
    headless: true,
    // Smoke-тесты проверяют сетевые ответы (в том числе version.json).
    // Service worker перехватывает их и маскирует запросы для page.route.
    serviceWorkers: 'block',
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
