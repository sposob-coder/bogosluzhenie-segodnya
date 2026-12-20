import { test, expect } from '@playwright/test';

/** Перейти на экран «Чти» (сетка иконок). */
async function gotoChita(page) {
  await page.goto('/');
  for (let i = 0; i < 4; i++) {
    const title = (await page.locator('.topbar-title').textContent().catch(() => '')) || '';
    if (title.trim() === 'Чти') return;
    const rule = page.locator('.topbar-arrow[aria-label="Правило"]');
    const calendar = page.locator('.topbar-arrow[aria-label="Календарь"]');
    if (await rule.count()) {
      await rule.first().click();
    } else if (await calendar.count()) {
      await calendar.first().click();
    } else {
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(400);
  }
  await expect(page.locator('.topbar-title')).toHaveText('Чти');
}

/** Перейти на экран «Последование богослужения». */
async function gotoService(page) {
  await page.goto('/');
  await page.waitForTimeout(300);
  const title = (await page.locator('.topbar-title').textContent().catch(() => '')) || '';
  if (title.trim() === 'Последование богослужения') return;
  await gotoChita(page);
  await page.locator('[data-rule-id="svc-group"]').click();
  await page.locator('.folder-panel [data-rule-id="svc-vespers"]').click();
  await page.waitForTimeout(800);
  await expect(page.locator('.topbar-title')).toHaveText('Последование богослужения');
}

async function titleCenter(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.topbar-title');
    const r = el.getBoundingClientRect();
    return {
      text: (el.textContent || '').trim(),
      cx: r.x + r.width / 2,
      viewport: document.documentElement.clientWidth,
    };
  });
}

test('шапка по центру на всех трёх экранах', async ({ page }) => {
  await gotoChita(page);
  const screens = [];

  screens.push(await titleCenter(page));

  await page.locator('.topbar-arrow[aria-label="Календарь"]').click();
  await page.waitForTimeout(500);
  screens.push(await titleCenter(page));

  await page.locator('.topbar-arrow[aria-label="Последование богослужения"]').click();
  await page.waitForTimeout(500);
  screens.push(await titleCenter(page));

  expect(screens.map((s) => s.text)).toEqual(['Чти', 'Календарь', 'Последование богослужения']);

  for (const s of screens) {
    expect(Math.abs(s.cx - s.viewport / 2), `${s.text}: ${s.cx} vs ${s.viewport / 2}`).toBeLessThanOrEqual(2);
  }
});

test('подвал не плавает и стоит в конце страницы', async ({ page }) => {
  await gotoService(page);
  const info = await page.evaluate(() => {
    const f = document.querySelector('.service-footer');
    if (!f) return null;
    const style = getComputedStyle(f);
    const r = f.getBoundingClientRect();
    return {
      position: style.position,
      bottom: Math.round(document.documentElement.scrollHeight - (window.scrollY + r.bottom)),
      height: Math.round(r.height),
    };
  });
  expect(info, 'подвал не найден').not.toBeNull();
  expect(['static', 'relative']).toContain(info.position);
  expect(info.bottom).toBeLessThanOrEqual(120);
});

test('панель закладок крупная', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  const width = await page.evaluate(() => {
    // Панель рендерится только когда есть закладки, поэтому проверяем стили
    // на эталонной разметке.
    const strip = document.createElement('div');
    strip.className = 'bookmark-strip expanded';
    strip.innerHTML = '<div class="bm-list"><div class="bm-item"><span class="bm-num">1</span><span class="bm-label">Закладка</span></div></div>';
    document.body.appendChild(strip);
    const list = strip.querySelector('.bm-list');
    const w = Math.round(list.getBoundingClientRect().width);
    strip.remove();
    return w;
  });
  expect(width).toBeGreaterThanOrEqual(290);
});

test('иконки служб сгруппированы, «Панихида» на месте, «Три канона вместе» убраны', async ({ page }) => {
  await gotoChita(page);

  await expect(page.locator('[data-rule-id="svc-group"] .rule-lbl')).toHaveText('Последование богослужения');
  await expect(page.locator('[data-rule-id="svc-vespers"]')).toHaveCount(0);

  await page.locator('[data-rule-id="svc-group"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.rule-icon')).toHaveCount(6);
  await expect(panel.locator('[data-rule-id="svc-vespers"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="svc-panikhida"]')).toBeVisible();

  await panel.locator('.popup-close').click();
  await page.locator('[data-rule-id="prayer"]').click();
  await expect(page.locator('.folder-panel [data-rule-id="kanony-all"]')).toHaveCount(0);
  await page.locator('.folder-panel .popup-close').click();

  await page.locator('[data-rule-id="svc-group"]').click();
  await page.locator('.folder-panel [data-rule-id="moleben"]').click();
  await page.waitForTimeout(800);

  const select = page.locator('select').first();
  await expect(select).toHaveValue('requests');
});

test('баннер обновления появляется при новой версии', async ({ page }) => {
  await page.route('**/version.json*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ version: '9.9.9', notes: 'Тест обновления', url: 'https://example.com' }),
    });
  });
  await page.goto('/');
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__checkAppUpdate && window.__checkAppUpdate());
  const banner = page.locator('#app-update-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('9.9.9');
});
