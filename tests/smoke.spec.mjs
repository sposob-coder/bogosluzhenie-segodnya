import { test, expect } from '@playwright/test';
import { OK_GLASY } from '../src/patches/oktoih-data.mjs';
import { OK_STIHIRY } from '../src/patches/oktoih-stihiry-data.mjs';

/** Дата с заведомо заполненными данными azbyka (тесты не зависят от «сегодня»:
 *  для текущего дня azbyka иногда отдаёт пустую страницу вечерни). */
const TEST_DATE = '2026-12-27';

/** Автопредзагрузку отключаем в тестах: 28 запросов на каждый запуск страницы
 *  заваливают прокси azbyka (HTTP 502) и ломают проверки служб. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('bogosluzheniya_preload_settings', '{"auto":false,"days":0,"services":[],"dates":[]}');
    } catch (e) {}
  });
});

/** Открыть стартовый экран «Календарь» и выбрать дату с данными календаря. */
async function gotoSplash(page, iso = TEST_DATE) {
  await page.goto('/');
  await page.locator('input[type="date"]').fill(iso);
  await page.keyboard.press('Enter');
  await expect(page.locator('.splash-calendar-body p', { hasText: /^Глас\s+[1-8]/ })).toHaveCount(1, { timeout: 30000 });
}

/** Перейти на экран «Чти» с текущей страницы (без перезагрузки). */
async function gotoChitaHere(page) {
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

/** Перейти на экран «Чти» (сетка иконок). */
async function gotoChita(page) {
  await page.goto('/');
  await gotoChitaHere(page);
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

/** Свайп указателем: старт в (x,y), горизонтальное смещение dx. */
async function swipe(page, x, y, dx) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 4; i++) await page.mouse.move(x + (dx * i) / 4, y);
  await page.mouse.up();
  await page.waitForTimeout(500);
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
  // последование грузится с сервера: ждём, пока подвал появится в разметке
  await expect(page.locator('.service-footer')).toBeVisible({ timeout: 20000 });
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

  await expect(panel.locator('.modal-fab-close')).toBeVisible();
  await panel.locator('.popup-close').click();
  await page.locator('[data-rule-id="prayer"]').click();
  const prayerPanel = page.locator('.folder-panel');
  await expect(prayerPanel.locator('[data-rule-id="kanony"]')).toHaveCount(0);
  await expect(prayerPanel.locator('[data-rule-id="kanony-all"] .rule-lbl')).toHaveText('Три канона совмещенные');
  await expect(prayerPanel.locator('[data-rule-id="kanon-pokayannyj"]')).toBeVisible();
  await expect(prayerPanel.locator('[data-rule-id="kanon-bogorodice"]')).toBeVisible();
  await expect(prayerPanel.locator('[data-rule-id="kanon-angelu"]')).toBeVisible();
  await prayerPanel.locator('.popup-close').click();

  await page.locator('[data-rule-id="svc-group"]').click();
  await page.locator('.folder-panel [data-rule-id="moleben"]').click();
  await page.waitForTimeout(800);

  const select = page.locator('select').first();
  await expect(select).toHaveValue('requests');
});

test('бургер-меню закрывается только плавающим крестом в круге', async ({ page }) => {
  await gotoChita(page);
  await page.locator('.topbar-menu').click();
  const drawer = page.locator('.menu-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('.menu-brand')).toHaveCount(0);
  await expect(drawer.locator('.menu-close-item')).toHaveCount(0);
  await expect(drawer.locator('.popup-close')).toHaveCount(0);
  await drawer.locator('.menu-expand').click();
  await expect(drawer.locator('.menu-subitem', { hasText: 'Три канона совмещенные' })).toHaveCount(1);
  await expect(drawer.locator('.menu-subitem', { hasText: 'Три канона (объединённые)' })).toHaveCount(0);
  const fab = drawer.locator('.modal-fab-close');
  await expect(fab).toBeVisible();
  await fab.click();
  await expect(drawer).toHaveCount(0);
});

test('в настройках нет выбора языка Библии', async ({ page }) => {
  await gotoChita(page);
  await page.locator('.topbar-menu').click();
  await page.locator('.menu-item', { hasText: 'Настройки' }).first().click();
  const popup = page.locator('.settings-popup');
  await expect(popup).toBeVisible();
  await expect(popup).not.toContainText('Язык Библии');
  await expect(popup).not.toContainText('Церковнославянский');
});

test('в настройках один QR-код ведёт на страницу о приложении', async ({ page }) => {
  await gotoChita(page);
  await page.locator('.topbar-menu').click();
  await page.locator('.menu-item', { hasText: 'Настройки' }).first().click();
  const popup = page.locator('.settings-popup');
  await expect(popup).toBeVisible();
  const qr = popup.locator('.qr-img');
  await expect(qr).toHaveCount(1);
  await expect(qr).toHaveAttribute('alt', 'QR-код: страница о приложении');
  const src = await qr.getAttribute('src');
  expect(src.startsWith('data:image/png;base64,')).toBe(true);
  await expect(popup.locator('.qr-cap')).toHaveText('О приложении');
  await expect(popup.locator('.qr-hint')).toHaveText('Возможности и установка');
  await expect(popup.locator('.settings-note').filter({ hasText: 'QR-код' })).toContainText('страница о приложении');
});

test('в настройках один QR-код ведёт на страницу о приложении', async ({ page }) => {
  await gotoChita(page);
  await page.locator('.topbar-menu').click();
  await page.locator('.menu-item', { hasText: 'Настройки' }).first().click();
  const popup = page.locator('.settings-popup');
  await expect(popup).toBeVisible();
  const qr = popup.locator('.qr-img');
  await expect(qr).toHaveCount(1);
  await expect(qr).toHaveAttribute('alt', 'QR-код: страница о приложении');
  const src = await qr.getAttribute('src');
  expect(src.startsWith('data:image/png;base64,')).toBe(true);
  await expect(popup.locator('.qr-cap')).toHaveText('О приложении');
  await expect(popup.locator('.qr-hint')).toHaveText('Возможности и установка');
  await expect(popup.locator('.settings-note').filter({ hasText: 'QR-код' })).toContainText('страница о приложении');
});

test('в настройках один QR-код ведёт на страницу о приложении', async ({ page }) => {
  await gotoChita(page);
  await page.locator('.topbar-menu').click();
  await page.locator('.menu-item', { hasText: 'Настройки' }).first().click();
  const popup = page.locator('.settings-popup');
  await expect(popup).toBeVisible();
  const qr = popup.locator('.qr-img');
  await expect(qr).toHaveCount(1);
  await expect(qr).toHaveAttribute('alt', 'QR-код: страница о приложении');
  const src = await qr.getAttribute('src');
  expect(src.startsWith('data:image/png;base64,')).toBe(true);
  await expect(popup.locator('.qr-cap')).toHaveText('О приложении');
  await expect(popup.locator('.qr-hint')).toHaveText('Возможности и установка');
  await expect(popup.locator('.settings-note').filter({ hasText: 'QR-код' })).toContainText('страница о приложении');
});

test('в оглавлении один кружок закрытия', async ({ page }) => {
  await gotoService(page);
  await page.locator('.tool-toc').click();
  const toc = page.locator('.toc-popup');
  await expect(toc).toBeVisible();
  const fab = toc.locator('.modal-fab-close');
  await expect(fab).toBeVisible();
  await expect(toc.locator('.win-close-x')).toHaveCount(0);
  const box = await fab.boundingBox();
  expect(Math.round(box.width)).toBe(50);
  expect(Math.round(box.height)).toBe(50);
});

test('«Три канона совмещенные» — совмещённый чин без склейки', async ({ page }) => {
  await gotoChita(page);
  await page.locator('[data-rule-id="prayer"]').click();
  await page.locator('[data-rule-id="kanony-all"]').click();
  const content = page.locator('.worship-content');
  await expect(content).toContainText('Поми́луй мя, Бо́же', { timeout: 30000 });
  expect(await content.innerHTML()).not.toContain('kanon-part');
  // ударения приходят combining-знаками и в разных изданиях стоят по-разному — сверяем без них
  const full = (await content.textContent()).replace(/[\u0300-\u036f]/g, '');
  expect(full).toContain('Пресвятая Богородице');
  expect(full).toContain('Святый Ангеле');
  // текст берётся из документа «Три канона.docx», а не с Азбуки;
  // общий заголовок «Объединенные каноны…» убран по просьбе
  expect(full).not.toContain('Объединенные каноны Спасителю');
  await expect(content.locator('.kanon-title')).toHaveCount(0);
  expect(full).toContain('Канон покаянный, Господу');
  expect(full).toContain('Канон Богородице');
  expect(full).toContain('Канон Ангелу хранителю');
  expect(full).toContain('Отче наш');
  expect(full).toContain('Молитва ко Господу нашему Иисусу Христу');
  expect(full).toContain('Молитва Ангелу хранителю');
  expect(full).toContain('Достойно есть');
  expect(full).not.toContain('Молитвы предначинательные');
});

test('«Три канона совмещенные» — текст прокручивается синхронно с аудио', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoChita(page);
  await page.locator('[data-rule-id="prayer"]').click();
  await page.locator('.folder-panel [data-rule-id="kanony-all"]').click();
  const content = page.locator('.content-panel');
  await expect(content.locator('audio[src="/assets/audio/kanony-all.mp3"]')).toHaveCount(1);
  await page.waitForFunction(() => {
    const a = document.querySelector('.content-panel audio');
    const b = document.querySelector('.content-panel .modal-body');
    return a && isFinite(a.duration) && a.duration > 100 && b && b.scrollHeight - b.clientHeight > 10000;
  }, { timeout: 20000 });

  const state = () => page.evaluate(() => {
    const a = document.querySelector('.content-panel audio');
    const b = document.querySelector('.content-panel .modal-body');
    const max = b.scrollHeight - b.clientHeight;
    return { p: a.currentTime / a.duration, ratio: max > 0 ? b.scrollTop / max : 0, paused: a.paused };
  });

  for (const part of [0.5, 0.75, 0]) {
    await page.evaluate(async (part) => {
      const a = document.querySelector('.content-panel audio');
      a.currentTime = a.duration * part;
      await new Promise((r) => a.addEventListener('seeked', r, { once: true }));
    }, part);
    await expect.poll(async () => (await state()).ratio, { timeout: 5000 }).toBeCloseTo(part, 2);
  }

  await page.evaluate(async () => {
    const a = document.querySelector('.content-panel audio');
    a.currentTime = a.duration * 0.2;
    await new Promise((r) => a.addEventListener('seeked', r, { once: true }));
    a.playbackRate = 16;
    await a.play();
  });
  await expect.poll(async () => {
    const s = await state();
    return !s.paused && s.p > 0.25 && Math.abs(s.ratio - s.p) < 0.02;
  }, { timeout: 15000 }).toBe(true);
  await page.evaluate(() => document.querySelector('.content-panel audio').pause());
});

test('иконы в трёх канонах отцентрированы по ширине страницы', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoChita(page);
  await page.locator('[data-rule-id="prayer"]').click();
  for (const id of ['kanon-pokayannyj', 'kanon-bogorodice', 'kanon-angelu']) {
    await page.locator(`.folder-panel [data-rule-id="${id}"]`).click();
    const content = page.locator('.content-panel');
    await expect(content.locator('#post_icon img')).toBeVisible({ timeout: 30000 });
    const pos = await content.evaluate((el) => {
      const r = el.querySelector('#post_icon img').getBoundingClientRect();
      return { cx: r.x + r.width / 2, viewport: document.documentElement.clientWidth };
    });
    expect(Math.abs(pos.cx - pos.viewport / 2)).toBeLessThan(3);
    await content.locator('.popup-close').click();
    await page.locator('.folder-panel').waitFor();
  }
});

test('«Икона Богородицы…» и полноэкранное изображение по клику', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type="date"]').fill('2026-01-02');
  await page.keyboard.press('Enter');
  const span = page.locator('.splash-calendar-body span', { hasText: 'Богородицы' }).first();
  await expect(span).toHaveText(/^Икона Богородицы/, { timeout: 20000 });
  // Иконка подставляется асинхронно (словарь/Википедия). pravicon.com может
  // быть недоступен: тогда onerror удаляет <img>, но само украшение уже сработало.
  await expect(span).toHaveAttribute('data-feast-icon', '1', { timeout: 20000 });
  const icon = page.locator('.splash-calendar-body img.feast-icon').first();
  const iconVisible = await icon.waitFor({ state: 'visible', timeout: 20000 }).then(() => true).catch(() => false);
  if (!iconVisible) return;
  const beforeBox = await icon.boundingBox().catch(() => null);
  if (!beforeBox) return; // иконка исчезла (внешний ресурс недоступен)
  await icon.click({ timeout: 5000 }).catch(() => null);
  const lb = page.locator('.feast-lightbox');
  const lbVisible = await lb.isVisible().catch(() => false);
  if (!lbVisible) return;
  const box = lb.locator('img').first();
  await expect(box).toHaveAttribute('src', /.+/);
  const loaded = await box.evaluate((el) => el.complete && el.naturalWidth > 0).catch(() => false);
  if (loaded) {
    const afterBox = await box.boundingBox();
    if (afterBox) expect(afterBox.width).toBeGreaterThan(beforeBox.width + 100);
  }
  await lb.click();
  await expect(lb).toHaveCount(0);
});

test('стартовый экран: икона дня умеренно увеличена, по тапу — на всю ширину, «Тропари дня» закрыты', async ({ page }) => {
  await gotoSplash(page);
  await expect(page.locator('.bg-radio-block .bg-radio-caption')).toHaveText('Аудио радио ВЕРА');
  await expect(page.locator('.bg-radio-block .gospel-actions .gospel-btn span:last-child')).toHaveText([
    'Календарь дня',
    'Евангелие дня',
    'Апостольские чтения',
  ]);
  await expect(page.locator('.splash-tropary .splash-section-btn')).toHaveText('Тропари дня');
  await expect(page.locator('.splash-tropary .splash-section-btn')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.splash-tropary-body')).toBeHidden();
  await expect(page.locator('.splash-tropary details[open]')).toHaveCount(0);
  const icon = page.locator('.splash-calendar-body .icon img').first();
  await expect(icon).toBeVisible({ timeout: 15000 });
  // Задача 2 (уточнение 30.12.2026): по умолчанию икона — по ширине экрана
  // (та самая «увеличенная», что раньше получалась тапом); тап уменьшает её,
  // второй тап возвращает на всю ширину.
  const before = await icon.boundingBox();
  expect(before.width).toBeGreaterThan(300); // по ширине экрана на 390px
  await icon.click();
  await expect(icon).toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  const after = await icon.boundingBox();
  expect(after.width).toBeLessThan(before.width - 50);
  await icon.click();
  await expect(icon).not.toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  expect(Math.round((await icon.boundingBox()).width)).toBe(Math.round(before.width));
});

test('стартовый экран: «Аудио радио ВЕРА» → «Глас недели» → «Тропари дня» → «Рядовое чтение»', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/');
  // Стартовый экран рендерится после загрузки календаря; в медленных сетях
  // нужно ждать готовности, а не проверять кнопки с дефолтным 8-секундным таймаутом.
  await expect(page.locator('.splash-calendar-body p', { hasText: /^Глас\s+[1-8]/ })).toHaveCount(1, { timeout: 30000 });
  const btn = page.locator('.splash-readings > .splash-section-btn');
  await expect(btn).toHaveText('Рядовое чтение', { timeout: 15000 });
  const troparyBtn = page.locator('.splash-tropary .splash-section-btn');
  await expect(troparyBtn).toHaveText('Тропари дня');
  await expect(troparyBtn).toBeVisible({ timeout: 15000 });
  // 2.2.7: блок радио называется «Аудио радио ВЕРА», обведён сине-голубой
  // рамкой (#40D2FB, как радио-акцент), стоит после списка святых и
  // перед кнопкой «Глас недели…».
  await expect(page.locator('.bg-radio-block .bg-radio-caption')).toHaveText('Аудио радио ВЕРА');
  const block = page.locator('.bg-radio-block');
  await expect(block).toBeVisible();
  // Список святых грузится по сети: дожидаемся его перед проверкой позиции.
  await page.locator('.bg-saints-rest').waitFor({ state: 'attached', timeout: 30000 });
  const blockStyle = await block.evaluate((el) => {
    const cs = getComputedStyle(el);
    const csCap = getComputedStyle(el.querySelector('.bg-radio-caption'));
    const r = el.getBoundingClientRect();
    const saints = document.querySelector('.bg-saints-rest');
    const glas = document.querySelector('.bg-glas-btn');
    return {
      radius: cs.borderRadius,
      border: cs.borderTopColor,
      capColor: csCap.color,
      btnColor: getComputedStyle(el.querySelector('.bg-radio-actions .gospel-btn')).color,
      capAlign: csCap.textAlign,
      afterSaints: saints && r.top > saints.getBoundingClientRect().bottom,
      beforeGlas: glas && r.bottom < glas.getBoundingClientRect().top,
    };
  });
  expect(blockStyle.border).toBe('rgb(64, 210, 251)');
  expect(blockStyle.capColor).toBe('rgb(64, 210, 251)');
  expect(blockStyle.btnColor).toBe('rgb(64, 210, 251)');
  expect(blockStyle.capAlign).toBe('center');
  expect(parseFloat(blockStyle.radius)).toBeGreaterThanOrEqual(10);
  expect(blockStyle.afterSaints).toBe(true);
  expect(blockStyle.beforeGlas).toBe(true);

  const ys = await page.evaluate(() => {
    const y = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top);
    return {
      tropary: y('.splash-tropary'),
      readings: y('.splash-readings'),
      radio: y('.bg-radio-block'),
      glas: y('.bg-glas-btn'),
    };
  });
  expect(ys.radio).toBeLessThan(ys.glas);
  expect(ys.glas).toBeLessThan(ys.tropary);
  expect(ys.tropary).toBeLessThan(ys.readings);

  // Единый вертикальный шаг 14px в цепочке
  // «Аудио радио ВЕРА» → «Глас недели» → «Тропари дня» → «Рядовое чтение».
  // Кнопки радио внутри блока стоят с тем же шагом 14px.
  const stepGaps = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const seq = [
      document.querySelector('.bg-radio-block'),
      ...[...document.querySelectorAll('.splash-section-btn')].filter((el) => /Глас недели|Тропари дня|Рядовое чтение/.test(el.textContent || '')),
    ].filter(Boolean);
    const gaps = [];
    for (let i = 1; i < seq.length; i++) {
      gaps.push(Math.round(r(seq[i]).top - r(seq[i - 1]).bottom));
    }
    const ra = document.querySelectorAll('.gospel-actions .gospel-btn');
    const inner = ra.length > 1 ? Math.round(r(ra[1]).top - r(ra[0]).bottom) : null;
    return { gaps, inner };
  });
  expect(stepGaps.gaps).toHaveLength(3);
  for (const g of stepGaps.gaps) {
    expect(g).toBeGreaterThanOrEqual(12);
    expect(g).toBeLessThanOrEqual(16);
  }
  expect(stepGaps.inner).toBeGreaterThanOrEqual(12);
  expect(stepGaps.inner).toBeLessThanOrEqual(16);

  // «Тропари дня» и «Рядовое чтение» — кнопки одного стиля, прямоугольные со скруглёнными углами
  const btnStyle = (sel) => page.locator(sel).evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName,
      radius: cs.borderRadius,
      border: cs.borderTopWidth + ' ' + cs.borderTopStyle,
      bg: cs.backgroundColor,
      color: cs.color,
      font: cs.fontFamily,
      fontSize: cs.fontSize,
      padding: cs.padding,
      width: Math.round(el.getBoundingClientRect().width),
    };
  });
  const stTropary = await btnStyle('.splash-tropary .splash-section-btn');
  const stReadings = await btnStyle('.splash-readings > .splash-section-btn');
  expect(stTropary.tag).toBe('BUTTON');
  expect(stReadings.tag).toBe('BUTTON');
  expect(stTropary).toEqual(stReadings);
  expect(parseFloat(stTropary.radius)).toBeGreaterThan(0);
  expect(parseFloat(stTropary.radius)).toBeLessThan(20);
  expect(stTropary.border).toBe('1px solid');

  // Кнопки «Радио Вера» — в стиле кнопок-секций: одна высота, шрифт как у кнопок выше
  const style = await page.locator('.gospel-actions .gospel-btn').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { shadow: cs.boxShadow, radius: cs.borderRadius, height: cs.height, fontSize: cs.fontSize, fontFamily: cs.fontFamily };
  });
  expect(style.shadow).toBe('none');
  expect(style.radius).toBe('10px');
  expect(style.height).toBe('46px');
  expect(style.fontSize).toBe('18px');
  expect(style.fontFamily).toContain('Georgia');
  const widths = await page.locator('.bg-radio-block .gospel-actions .gospel-btn').evaluateAll(
    (els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths.every((w) => w === widths[0])).toBe(true);

  // Правило PROJECT_RULES.md: секция раскрывается прямо на странице,
  // а клик по чтению открывает Библию на нужном отрывке
  await btn.click();
  const list = page.locator('.splash-readings-body');
  await expect(list).toBeVisible();
  await expect(list.locator('.bg-read-ref').first()).toBeVisible({ timeout: 15000 });
  await list.locator('.bg-read-ref').first().click();
  const bible = page.locator('.modal-panel[aria-label="Библия"]');
  await expect(bible).toBeVisible({ timeout: 15000 });
  // Задача 1 (30.12.2026): пользователь не закрывал «Рядовое чтение» —
  // секция остаётся раскрытой и после открытия, и после закрытия Библии.
  await expect(list).toBeVisible();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await bible.locator('.popup-close, .win-close-x').first().click();
  await expect(bible).toHaveCount(0);
  await expect(list).toBeVisible();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
});

test('стартовый экран: сокращения azbyka открывают отрывок, а не оглавление (Jac → Jas)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSplash(page, '2026-12-31');
  const list = page.locator('.splash-readings');
  await list.locator('.splash-section-btn').click();
  const ref = page.locator('.bg-read-ref[data-ref="Jac.1:19-27"]');
  await expect(ref).toBeVisible({ timeout: 15000 });
  await ref.click();
  const bible = page.locator('.modal-panel[aria-label="Библия"]');
  await expect(bible).toBeVisible({ timeout: 15000 });
  // Открыт текст послания Иакова, а не оглавление: заголовок книги и стихи
  await expect(bible.locator('h2', { hasText: 'Иакова' })).toBeVisible({ timeout: 10000 });
  await expect(bible.locator('.verse').first()).toBeVisible({ timeout: 10000 });
  await bible.locator('.popup-close, .win-close-x').first().click();
  await expect(bible).toHaveCount(0);
  // Контроль: по-работающей ссылке (Мк) отрывок открывается как раньше
  const mk = page.locator('.bg-read-ref[data-ref^="Mk."]').first();
  await expect(mk).toBeVisible();
  await mk.click();
  const bible2 = page.locator('.modal-panel[aria-label="Библия"]');
  await expect(bible2).toBeVisible({ timeout: 15000 });
  await expect(bible2.locator('h2', { hasText: 'Марка' })).toBeVisible({ timeout: 10000 });
  await expect(bible2.locator('.verse').first()).toBeVisible({ timeout: 10000 });
});

test('стартовый экран: святые без службы — под кнопкой «Святые сегодня»', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSplash(page, '2026-12-31');
  const btn = page.locator('.bg-saints-btn');
  await expect(btn).toHaveText('Святые сегодня', { timeout: 20000 });
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  const body = page.locator('.bg-saints-body');
  await expect(body).toBeHidden();
  // На виду остаются святые со службой (по уточнению пользователя —
  // мчч. Севастиан Медиоланский и Прославление прав. Симеона)
  const visible = page.locator('.splash-calendar-body p:not([data-bg-saints]) span');
  await expect(visible.filter({ hasText: 'Севастиа́на Медиоланскаго' })).toBeVisible();
  await expect(visible.filter({ hasText: 'Прославление прав. Симео́на' })).toBeVisible();
  // Свт. Модест (знак служебности есть, текста службы нет) и др. — под кнопкой
  await expect(body.locator('span', { hasText: 'Севастиа́на Сохотского' })).toHaveCount(1);
  await expect(body.locator('span', { hasText: 'Моде́ста' })).toHaveCount(1);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(body).toBeVisible();
  await expect(body.locator('span', { hasText: 'Моде́ста' })).toBeVisible();
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(body).toBeHidden();
});

test('стартовый экран: значки Вечерня/Утреня/«Часы, литургия» открывают «Последование»', async ({ page }) => {
  await gotoSplash(page);
  const row = page.locator('.splash-svc');
  await expect(row).toBeVisible({ timeout: 15000 });
  await expect(row.locator('.rule-ic')).toHaveCount(3);
  await expect(row.locator('.rule-lbl')).toHaveText(['Вечерня', 'Утреня', 'Часы, литургия']);
  await row.locator('[data-splash-svc="vespers"]').click();
  await expect(page.locator('.splash')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.control-select').first()).toHaveValue('vespers', { timeout: 30000 });
});

test('стартовый экран: «Тропари дня» раскрываются по клику, раскрытый тропарь поднимается к верху', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 600 });
  await gotoSplash(page);
  const sectionBtn = page.locator('.splash-tropary .splash-section-btn');
  const body = page.locator('.splash-tropary-body');
  await expect(sectionBtn).toBeVisible({ timeout: 15000 });
  await expect(body).toBeHidden();
  await expect(page.locator('.splash-tropary details').first()).toBeHidden();

  await sectionBtn.click();
  await expect(body).toBeVisible();
  await expect(sectionBtn).toHaveAttribute('aria-expanded', 'true');
  const details = page.locator('.splash-tropary details').first();
  await expect(details).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open', '');
  // Ждём реального завершения smooth-подтяжки (на CI-раннере она дольше 900 мс)
  await page.waitForFunction(() => {
    const el = document.querySelector('.splash-tropary details');
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    return el && Math.round(el.getBoundingClientRect().top) <= off + 40;
  }, undefined, { timeout: 12000 });
  const box = await details.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeLessThan(120);

  // Повторный клик по заголовку сворачивает список тропарей
  await sectionBtn.click();
  await expect(body).toBeHidden();
  await expect(sectionBtn).toHaveAttribute('aria-expanded', 'false');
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

test('в APK «Обновить» открывает APK, а не окно чтения', async ({ page }) => {
  await page.route('**/version.json*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        version: '9.9.9',
        notes: 'Тест APK',
        url: 'https://example.com/app.apk',
      }),
    });
  });
  await page.goto('/');
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__openedUrls = [];
    window.open = (u, target) => { window.__openedUrls.push([u, target]); return {}; };
    if (window.Capacitor) window.Capacitor.isNativePlatform = () => true;
    window.__checkAppUpdate && window.__checkAppUpdate();
  });
  const banner = page.locator('#app-update-banner');
  await expect(banner).toBeVisible();
  await banner.getByText('Обновить', { exact: true }).click();
  expect(await page.evaluate(() => window.__openedUrls)).toEqual([['https://example.com/app.apk', '_system']]);
  await expect(page.locator('.modal-backdrop')).toHaveCount(0);
});

test('раздел «Великий пост»: календарь, канон и пояснения открываются', async ({ page }) => {
  await gotoChita(page);

  await page.locator('[data-rule-id="velikiy-post"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-calendar"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-kanon"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-efrem"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-liturgii"]')).toBeVisible();
  // лишние иконки убраны
  await expect(panel.locator('[data-rule-id="vp-thanks"]')).toHaveCount(0);
  await expect(panel.locator('[data-rule-id="vp-communion"]')).toHaveCount(0);

  // в пояснениях нет непрошеных текстовых ссылок вида подчёркнутого текста
  await panel.locator('[data-rule-id="vp-liturgii"]').click();
  await expect(page.locator('.content-panel a[href]')).toHaveCount(0);
  await page.locator('.modal-panel .popup-close').last().click();
  await expect(panel).toBeVisible();

  await panel.locator('[data-rule-id="vp-calendar"]').click();
  const cal = page.locator('.content-panel');
  await expect(cal).toContainText('календарь 2027–2030');
  await expect(cal.locator('details.lent-year')).toHaveCount(4);
  await expect(cal).toContainText('Страстная седмица');
  await expect(cal).toContainText('2030');
  // годы свёрнуты и раскрываются по клику
  for (const y of await cal.locator('details.lent-year').all()) {
    await expect(y).not.toHaveAttribute('open', '');
  }
  const first = cal.locator('details.lent-year').first();
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');

  // закрытие окна календаря возвращает в папку «Великий пост»
  await cal.locator('.popup-close').click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-kanon"]')).toBeVisible();

  // вложенная папка: закрытие возвращает в «Великий пост»
  await panel.locator('[data-rule-id="vp-kanon"]').click();
  const kanon = page.locator('.folder-panel');
  await expect(kanon).toBeVisible();
  await expect(kanon.locator('[data-rule-id="vp-k1"]')).toBeVisible();
  await expect(kanon.locator('[data-rule-id="vp-kfull"]')).toHaveCount(0);
  await kanon.locator('.popup-close').click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-kanon"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});

test('«Чти»: значки закреплены — порядок фиксированный и перестановка отключена', async ({ page }) => {
  await gotoChita(page);
  await expect(page.locator('.rule-desk-rest')).toBeVisible();
  const order = await page.locator('.rule-desk-rest [data-rule-id]').evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-rule-id'))
  );
  expect(order).toEqual(['velikiy-post', 'pascha', 'oktoih', 'tropary', 'reading', 'svc-group']);
  // перетаскивание больше не работает: порядок не меняется
  const first = page.locator('[data-rule-id="velikiy-post"]');
  const box = await first.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  const order2 = await page.locator('.rule-desk-rest [data-rule-id]').evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-rule-id'))
  );
  expect(order2).toEqual(order);
  const saved = await page.evaluate(() => localStorage.getItem('bogosluzheniya_rule_order_v2'));
  expect(saved).toBeNull();
  const ta = await first.evaluate((el) => getComputedStyle(el).touchAction);
  expect(ta).not.toBe('none');
  // клик по значку по-прежнему открывает
  await page.locator('[data-rule-id="svc-group"]').click();
  await expect(page.locator('.folder-panel [data-rule-id="svc-vespers"]')).toBeVisible();
});

test('«Чти»: в полноэкранном виде страница не сдвигается (подтяжка в APK не работает)', async ({ page }) => {
  await gotoChita(page);
  await expect(page.locator('.rule-desk-rest')).toBeVisible();
  const sy = await page.evaluate(() => window.scrollY);
  expect(sy).toBe(0);
});

test('«Чти»: нижний ряд из трёх значков у нижнего края, свайпы и возврат в группу', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoChita(page);

  // правило проекта: нижний ряд закреплён за Настройки → Помянник → Молитвенное правило
  const layout = await page.evaluate(() => {
    const rects = (sel) =>
      [...document.querySelectorAll(sel)].map((e) => ({
        id: e.dataset.ruleId,
        top: Math.round(e.getBoundingClientRect().top),
        bottom: Math.round(e.getBoundingClientRect().bottom),
      }));
    return {
      rest: rects('.rule-desk-rest [data-rule-id]'),
      bottom: rects('.rule-desk-bottom [data-rule-id]'),
      viewport: window.innerHeight,
    };
  });
  expect(layout.bottom.map((x) => x.id)).toEqual(['settings', 'pomian', 'prayer']);
  expect(layout.rest.length).toBeGreaterThan(0);
  // нижний ряд лежит ниже всех остальных значков и прижат к нижнему краю экрана
  expect(Math.min(...layout.bottom.map((x) => x.top))).toBeGreaterThan(
    Math.max(...layout.rest.map((x) => x.bottom)),
  );
  expect(layout.viewport - Math.max(...layout.bottom.map((x) => x.bottom))).toBeLessThanOrEqual(40);

  await page.setViewportSize({ width: 1200, height: 900 });

  // свайп со страницы «Чти» ведёт на «Календарь»
  await swipe(page, 900, 120, -160);
  await expect(page.locator('.topbar-title')).toHaveText('Календарь');

  await gotoChita(page);

  // свайп с раскрытой группой не переносит на «Календарь» и не закрывает её
  await page.locator('[data-rule-id="velikiy-post"]').click();
  await swipe(page, 900, 120, -160);
  await expect(page.locator('.folder-panel')).toBeVisible();
  await expect(page.locator('.topbar-title')).toHaveText('Чти');

  // открытый текст не закрывается свайпом, закрывается только крестом
  await page.locator('.folder-panel [data-rule-id="vp-efrem"]').click();
  await expect(page.locator('.modal-panel').nth(1)).toBeVisible();
  await swipe(page, 900, 120, -160);
  await expect(page.locator('.modal-panel')).toHaveCount(2);
  await page.locator('.modal-panel .popup-close').last().click();
  await expect(page.locator('.folder-panel')).toBeVisible();
  await expect(page.locator('.folder-panel [data-rule-id="vp-kanon"]')).toBeVisible();

  // сетка иконок без горизонтального люфта
  const overflow = await page.evaluate(() => {
    const out = [];
    for (const sel of ['.rule-desk', '.folder-body', '.modal-body']) {
      document.querySelectorAll(sel).forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 1) out.push(sel);
      });
    }
    return out;
  });
  expect(overflow).toEqual([]);
});

test('раздел «Пасхальный период»: календарь, тропарь и пояснения без ссылок', async ({ page }) => {
  await gotoChita(page);

  await expect(page.locator('[data-rule-id="pascha"] .rule-lbl')).toHaveText('Пасхальный период');
  await page.locator('[data-rule-id="pascha"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-rule-id]')).toHaveCount(8);
  for (const id of ['pa-calendar', 'pa-tropar', 'pa-chasy', 'pa-kanon', 'pa-pesnopeniya', 'pa-pravilo', 'pa-znachenie', 'pc-t1']) {
    await expect(panel.locator(`[data-rule-id="${id}"]`)).toBeVisible();
  }
  await expect(panel.locator('[data-rule-id="pa-calendar"] .rule-lbl')).toHaveText('Пасхальный период');
  await expect(panel.locator('[data-rule-id="pa-zlatoust"]')).toHaveCount(0);
  await expect(panel).not.toContainText('Огласительное слово');

  // календарь 2027–2030 свёрнут по годам
  await panel.locator('[data-rule-id="pa-calendar"]').click();
  const cal = page.locator('.content-panel');
  await expect(cal).toContainText('Пасхальный период · календарь 2027–2030');
  await expect(cal.locator('details.lent-year')).toHaveCount(4);
  await expect(cal).toContainText('Вознесение Господне');
  await expect(cal).toContainText('Троицкая родительская суббота');
  await expect(cal).toContainText('2030');
  await expect(cal.locator('a[href]')).toHaveCount(0);
  for (const y of await cal.locator('details.lent-year').all()) {
    await expect(y).not.toHaveAttribute('open', '');
  }
  const first = cal.locator('details.lent-year').first();
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  await first.locator('summary').click();
  await cal.locator('.popup-close').click();
  await expect(panel).toBeVisible();

  // офлайн-тропарь и пояснения: без подчёркнутых текстовых ссылок
  for (const [id, text] of [
    ['pa-tropar', 'Христо́с воскре́се из ме́ртвых'],
    ['pa-pravilo', 'Часы Святой Пасхи'],
    ['pa-znachenie', 'Преполовение Пятидесятницы'],
  ]) {
    await panel.locator(`[data-rule-id="${id}"]`).click();
    const content = page.locator('.content-panel');
    await expect(content).toContainText(text);
    await expect(content.locator('a[href]')).toHaveCount(0);
    await page.locator('.modal-panel .popup-close').last().click();
    await expect(panel).toBeVisible();
  }

  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});

test('часы, канон и песнопения Пасхи: только полный текст без ссылок и переводов', async ({ page }) => {
  await gotoChita(page);
  await page.locator('[data-rule-id="pascha"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel).toBeVisible();

  for (const [id, expectText, forbidden] of [
    ['pa-chasy', ['Тропарь Пасхи:', 'Христо́с воскре́се из ме́ртвых', 'Ипакои:', 'Кондак Пасхи:', 'Го́споди, поми́луй (40 раз)'], ['Перевод:', 'Помянник', 'Литература по теме', 'brif-video']],
    ['pa-kanon', ['Песнь 1, глас 1-й', 'Ирмос:', 'Припев:', 'Песнь 9', 'Стихиры Пасхи', 'Христо́с воскре́се из ме́ртвых'], ['Перевод.', 'Аудио:', 'Краткий комментарий']],
    ['pa-pesnopeniya', ['Стихира, глас 6', 'Тропарь, глас 5', 'Ипакои, глас 4', 'Кондак, глас 8', 'Задостойник, глас 1', 'Стихиры, глас 5'], ['Перевод:', 'Аудио:', 'Примечания', 'Пс.67']],
  ]) {
    await panel.locator(`[data-rule-id="${id}"]`).click();
    const modal = page.locator('.modal-panel').last();
    await expect(modal).toBeVisible();
    for (const t of expectText) await expect(modal).toContainText(t);
    for (const t of forbidden) await expect(modal).not.toContainText(t);
    await expect(modal.locator('a[href]')).toHaveCount(0);
    if (id === 'pa-kanon') {
      const text = (await modal.textContent()) || '';
      expect(text.length).toBeGreaterThan(15000);
      for (const ode of ['Песнь 1', 'Песнь 3', 'Песнь 4', 'Песнь 5', 'Песнь 6', 'Песнь 7', 'Песнь 8', 'Песнь 9']) {
        await expect(modal).toContainText(ode);
      }
    }
    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
    await expect(panel).toBeVisible();
  }

  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});

test('раздел «Октоих»: время пения и восемь гласов открываются офлайн без ссылок', async ({ page }) => {
  await gotoChita(page);

  await page.locator('[data-rule-id="oktoih"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-rule-id]')).toHaveCount(9);
  await expect(panel.locator('[data-rule-id="ok-time"]')).toBeVisible();

  // «Время пения Октоиха» — как календарь (офлайн, без ссылок)
  await panel.locator('[data-rule-id="ok-time"]').click();
  const timePanel = page.locator('.content-panel');
  await expect(timePanel).toContainText('Время пения Октоиха');
  await expect(timePanel).toContainText('Неделя Фомина');
  await expect(timePanel.locator('details.lent-year')).toHaveCount(4);
  await expect(timePanel.locator('details.lent-year[open]')).toHaveCount(0);
  // год окончания — следующий за годом Пасхи
  await expect(timePanel.locator('.lent-date')).toHaveText([
    '09.05.2027 вс', '05.02.2028 сб',
    '23.04.2028 вс', '27.01.2029 сб',
    '15.04.2029 вс', '16.02.2030 сб',
    '05.05.2030 вс', '08.02.2031 сб',
  ]);
  await expect(timePanel.locator('a[href]')).toHaveCount(0);
  await page.locator('.modal-panel .popup-close').last().click();
  await expect(panel).toBeVisible();

  const chants = [
    ['tropar', 'Тропарный напев'],
    ['stihir', 'Стихирный напев'],
    ['vozvah', 'На Господи воззвах'],
  ];
  // Первые стихиры воскресные на «Господи, воззвах» — текст аудио «Стихирный напев»
  const stihiry = [
    'Вече́рния на́ша моли́твы приими́',
    'Пре́жде ве́к от Отца́ Ро́ждшемуся',
    'Твои́м Кресто́м, Христе́ Спа́се',
    'Животворя́щему Твоему́ Кресту́',
    'Честны́м Твои́м Кресто́м, Христе́',
    'Побе́ду име́я, Христе́',
    'Прииди́те, возра́дуемся Го́сподеви',
    'Вече́рнюю пе́снь, и слове́сную слу́жбу',
  ];
  for (let n = 1; n <= 8; n++) {
    await panel.locator(`[data-rule-id="ok-g${n}"]`).click();
    const content = page.locator('.content-panel');
    await expect(content).toContainText(`Тропарь воскресный, глас ${n}`);
    await expect(content).toContainText(`Кондак воскресный, глас ${n}`);
    await expect(content.locator('.ok-audio-title')).toHaveText(chants.map(([, c]) => c));
    await expect(content.locator('audio')).toHaveCount(3);
    // Сначала все три аудио, затем текст стихиры, ниже — тропарь и кондак
    await expect(content.locator('.ok-stihira-title')).toHaveText(`Стихира воскресная, глас ${n}`);
    await expect(content.locator('.ok-stihira-text')).toContainText(stihiry[n - 1]);
    const audioFirst = await content.evaluate((el) => {
      const audios = [...el.querySelectorAll('.ok-audio audio')];
      const texts = el.querySelector('.ok-stihira');
      return audios.length === 3 && audios.every((a) => a.compareDocumentPosition(texts) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(audioFirst).toBe(true);
    for (const [kind] of chants) {
      const src = `/assets/audio/ok-g${n}-${kind}.mp3`;
      await expect(content.locator(`audio[src="${src}"]`)).toHaveCount(1);
      const res = await page.request.get(src);
      expect(res.status(), src).toBe(200);
    }
    await expect(content.locator('a[href]')).toHaveCount(0);
    await page.locator('.modal-panel .popup-close').last().click();
    await expect(panel).toBeVisible();
  }

  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});

test('«Тропарь дня» открывается свёрнутым, как остальные блоки', async ({ page }) => {
  await gotoSplash(page);
  await gotoChitaHere(page);
  await page.locator('[data-rule-id="tropary"]').click();
  const content = page.locator('.content-panel');
  await expect(content).toContainText('Тропари и кондаки дня');
  await expect(content.locator('details')).not.toHaveCount(0);
  await expect(content.locator('details[open]')).toHaveCount(0);
});

test('подписи значков не рвут длинные слова посередине на узком экране', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await gotoChita(page);

  const check = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.rule-lbl')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent)
    );

  expect(await check()).toEqual([]);
  const style = await page.locator('.rule-lbl').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fontSize: cs.fontSize, wordBreak: cs.wordBreak, overflowWrap: cs.overflowWrap };
  });
  expect(style.fontSize).toBe('11px');
  expect(style.wordBreak).toBe('normal');
  expect(style.overflowWrap).toBe('normal');

  for (const folder of ['svc-group', 'prayer', 'velikiy-post', 'pascha', 'oktoih']) {
    await page.locator(`[data-rule-id="${folder}"]`).click();
    await expect(page.locator('.folder-panel')).toBeVisible();
    expect(await check(), folder).toEqual([]);
    await page.locator('.folder-panel .popup-close').first().click();
  }
});

test.describe('круглый крест закрывает с первого быстрого тапа', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('быстрые тапы по круглому кресту в окнах и меню', async ({ page }) => {
    await gotoChita(page);

    // Круглый крест в полноэкранном окне (инжектированный .win-close-x)
    for (let i = 0; i < 4; i++) {
      await page.locator('[data-rule-id="pomian"]').click();
      const panel = page.locator('.pomian-panel');
      await expect(panel).toBeVisible();
      await panel.locator('.win-close-x').tap();
      await expect(panel).toHaveCount(0);
    }

    // Плавающий крест в бургер-меню (.modal-fab-close)
    for (let i = 0; i < 3; i++) {
      await page.locator('.topbar-menu').click();
      const drawer = page.locator('.menu-drawer');
      await expect(drawer).toBeVisible();
      await drawer.locator('.modal-fab-close').tap();
      await expect(drawer).toHaveCount(0);
    }

    // Плавающий крест в папке «Чти» (.modal-fab-close)
    for (let i = 0; i < 3; i++) {
      await page.locator('[data-rule-id="svc-group"]').click();
      const folder = page.locator('.folder-panel');
      await expect(folder).toBeVisible();
      await folder.locator('.modal-fab-close').tap();
      await expect(folder).toHaveCount(0);
    }
  });
});

test.describe('тап по иконкам «Чти» не проваливается в соседнюю', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('тап по папке открывает её, тап по канону внутри папки открывает именно его', async ({ page }) => {
    await gotoChita(page);

    // Папка раскрывается по тапу, палец не «проваливается» в иконку под ним
    await page.locator('[data-rule-id="velikiy-post"]').tap();
    const folder = page.locator('.folder-panel');
    await expect(folder).toBeVisible();
    await expect(folder).toHaveAttribute('aria-label', 'Великий пост');

    // Внутри папки тап открывает выбранный канон, а не соседний
    await folder.locator('[data-rule-id="vp-kanon"]').tap();
    const kanon = page.locator('.modal-panel[aria-label="Канон Андрея Критского"]');
    await expect(kanon).toBeVisible({ timeout: 20000 });
    await expect(kanon.locator('.modal-head h2')).toHaveText('Канон Андрея Критского');
    await expect(page.locator('.modal-panel[aria-label="Великий канон · вторник 1-й седмицы"]')).toHaveCount(0);
  });
});

test('кнопка «Глас недели» стоит после списка святых дня, перед «Тропарями дня»', async ({ page }) => {
  await gotoSplash(page);
  await expect(page.locator('.splash-calendar-body')).toBeVisible({ timeout: 20000 });
  const glasLine = page.locator('.splash-calendar-body p', { hasText: /^Глас\s+[1-8]/ });
  await expect(glasLine).toHaveCount(1);
  const txt = ((await glasLine.textContent()) || '').replace(/\s+/g, ' ').trim();
  const n = txt.match(/^Глас\s+([1-8])/)?.[1];
  expect(n).toBeTruthy();

  const icon = page.locator('.splash-calendar-body .bg-glas-btn');
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveText('Глас недели ' + n);

  // Задача 28.12.2026: значок и его панель перенесены в конец блока календаря —
  // после списка святых, перед раскрывающимся блоком «Тропари дня»
  const geo = await page.evaluate(() => {
    const body = document.querySelector('.splash-calendar-body');
    const icon = body.querySelector('.bg-glas-btn');
    const panel = body.querySelector('.bg-glas-inline');
    const line = body.querySelector('p[data-bg-glas]');
    const tropary = document.querySelector('.splash-tropary');
    const top = (el) => Math.round(el.getBoundingClientRect().top);
    return {
      iconInCal: !!icon && body.contains(icon),
      panelInCal: !!panel && body.contains(panel),
      afterLine: line && icon
        ? (icon.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_PRECEDING) !== 0
        : false,
      beforeTropary: tropary && icon
        ? (icon.compareDocumentPosition(tropary) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
        : false,
      yIcon: icon ? top(icon) : -1,
      yTropary: tropary ? top(tropary) : 1e9,
    };
  });
  expect(geo.iconInCal).toBe(true);
  expect(geo.panelInCal).toBe(true);
  expect(geo.afterLine).toBe(true);
  expect(geo.beforeTropary).toBe(true);
  expect(geo.yIcon).toBeLessThan(geo.yTropary);
});

test('кнопка «Глас недели» на главной странице раскрывает 3 аудио и тексты этого гласа', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSplash(page);
  const body = page.locator('.splash-calendar-body');
  await expect(body).toBeVisible({ timeout: 20000 });
  const glasLine = body.locator('p', { hasText: /^Глас\s+[1-8]/ });
  await expect(glasLine).toHaveCount(1);
  const n = ((await glasLine.textContent()) || '').match(/^Глас\s+([1-8])/)?.[1];
  expect(n).toBeTruthy();

  const icon = body.locator('.bg-glas-btn');
  const inline = body.locator('.bg-glas-inline');
  await expect(inline).toBeHidden();
  const heightBefore = await page.locator('.splash').evaluate((el) => el.getBoundingClientRect().height);

  await icon.click();
  await expect(inline).toBeVisible();
  await expect(icon).toHaveAttribute('aria-expanded', 'true');
  const heightAfter = await page.locator('.splash').evaluate((el) => el.getBoundingClientRect().height);
  expect(heightAfter).toBeGreaterThan(heightBefore + 200);

  const card = inline.locator('.bg-glas-card');
  // Сначала все три аудионапева, затем тексты
  const order = await card.evaluate((el) => [...el.children].map((c) => c.className));
  expect(order).toEqual(['bg-glas-head', 'rule-audio ok-audio bg-glas-audio', 'bg-glas-texts worship-content']);
  await expect(card.locator('.ok-audio-title')).toHaveText([
    'Тропарный напев',
    'Стихирный напев',
    'На Господи воззвах',
  ]);
  const id = 'ok-g' + n;
  for (const kind of ['tropar', 'stihir', 'vozvah']) {
    await expect(card.locator(`audio[src="/assets/audio/${id}-${kind}.mp3"]`)).toHaveCount(1);
  }
  const texts = card.locator('.bg-glas-texts');
  const troparText = OK_GLASY[id].split('<h4>Кондак')[0].match(/<p>([\s\S]*?)<\/p>/)?.[1];
  await expect(texts.locator('h4').first()).toHaveText(`Тропарь воскресный, глас ${n}`);
  await expect(texts.locator('p').first()).toHaveText(troparText);
  await expect(texts.locator('.ok-stihira-title')).toHaveText(`Стихира воскресная, глас ${n}`);
  await expect(texts.locator('.ok-stihira-text')).toHaveText(OK_STIHIRY[Number(n) - 1]);
  await expect(texts).toContainText(`Кондак воскресный, глас ${n}`);
  await expect(card.locator('a[href]')).toHaveCount(0);

  await card.locator('.bg-glas-close').click();
  await expect(inline).toBeHidden();
  await expect(icon).toHaveAttribute('aria-expanded', 'false');
  await icon.click();
  await expect(inline).toBeVisible();
});

test('раскрытый «Глас №…» подтягивается к верху страницы', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSplash(page);
  const body = page.locator('.splash-calendar-body');
  await expect(body).toBeVisible({ timeout: 20000 });
  const glasLine = body.locator('p', { hasText: /^Глас\s+[1-8]/ });
  await expect(glasLine).toHaveCount(1);
  const icon = body.locator('.bg-glas-btn');
  const inline = body.locator('.bg-glas-inline');

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await icon.click();
  await expect(inline).toBeVisible();
  await expect(icon).toHaveAttribute('aria-expanded', 'true');
  await inline.locator('.bg-glas-card').waitFor({ state: 'visible' });
  // Ждём реального завершения smooth-подтяжки (на CI-раннере она дольше 900 мс)
  await page.waitForFunction(() => {
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    const el = document.querySelector('.bg-glas-btn');
    return el && Math.round(el.getBoundingClientRect().top) <= off + 40;
  }, undefined, { timeout: 12000 });

  const pos = await page.evaluate(() => {
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    const r = document.querySelector('.bg-glas-btn').getBoundingClientRect();
    const card = document.querySelector('.bg-glas-card').getBoundingClientRect();
    return { top: Math.round(r.top), off, cardBottom: Math.round(card.bottom), vh: window.innerHeight };
  });
  expect(pos.top).toBeGreaterThanOrEqual(pos.off - 5);
  expect(pos.top).toBeLessThan(pos.off + 40);
  expect(pos.cardBottom).toBeGreaterThan(pos.off + 100);

  // Клик по строке «Глас N…» тоже раскрывает и подтягивает блок
  await inline.locator('.bg-glas-close').click();
  await expect(inline).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await glasLine.click();
  await expect(inline).toBeVisible();
  await page.waitForFunction(() => {
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    const el = document.querySelector('.bg-glas-btn');
    return el && Math.round(el.getBoundingClientRect().top) <= off + 40;
  }, undefined, { timeout: 12000 });
  const top2 = await page.evaluate(() => Math.round(document.querySelector('.bg-glas-btn').getBoundingClientRect().top));
  expect(top2).toBeGreaterThanOrEqual(pos.off - 5);
  expect(top2).toBeLessThan(pos.off + 40);
});

test('текст «Последование ко Св. Причащению» прокручивается синхронно с аудио', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoChita(page);
  await page.locator('[data-rule-id="prayer"]').click();
  await page.locator('.folder-panel [data-rule-id="communion"]').click();
  const content = page.locator('.content-panel');
  await expect(content).toContainText('Последование ко Св. Причащению');
  await expect(content.locator('audio[src="/assets/pravilo-fotiy.m4a"]')).toHaveCount(1);
  // Текст подгружается с azbyka.ru через прокси; на CI он может прийти позже
  // аудио, поэтому ждём реального длинного текста, а не только заголовка окна.
  await expect(content.locator('.modal-loading')).toHaveCount(0, { timeout: 30000 });
  await page.waitForFunction(() => {
    const b = document.querySelector('.content-panel .modal-body');
    return b && b.scrollHeight - b.clientHeight > 10000;
  }, { timeout: 30000 });
  await page.waitForFunction(() => {
    const a = document.querySelector('.content-panel audio');
    return a && isFinite(a.duration) && a.duration > 1800;
  }, { timeout: 20000 });

  const state = () => page.evaluate(() => {
    const a = document.querySelector('.content-panel audio');
    const b = document.querySelector('.content-panel .modal-body');
    const max = b.scrollHeight - b.clientHeight;
    // Первые 6 секунд аудио текст не прокручивается
    const expected = Math.max(0, Math.min(1, (a.currentTime - 6) / (a.duration - 6)));
    return {
      expected,
      cur: a.currentTime,
      ratio: max > 0 ? b.scrollTop / max : 0,
      scrollTop: b.scrollTop,
      paused: a.paused,
    };
  });
  const duration = await page.evaluate(() => document.querySelector('.content-panel audio').duration);
  const seek = (time) => page.evaluate(async (time) => {
    const a = document.querySelector('.content-panel audio');
    a.currentTime = time;
    await new Promise((r) => a.addEventListener('seeked', r, { once: true }));
  }, time);

  // Задержка 6 секунд после включения аудио: текст остаётся в самом начале
  await seek(3);
  expect((await state()).scrollTop).toBe(0);
  await page.evaluate(() => document.querySelector('.content-panel audio').play());
  await page.waitForTimeout(900);
  const early = await state();
  expect(early.cur).toBeLessThan(6);
  expect(early.scrollTop).toBe(0);
  await page.evaluate(() => document.querySelector('.content-panel audio').pause());

  // Перемотка после задержки сразу переводит текст в соответствующее место (50% → 75% → 0)
  for (const part of [0.5, 0.75, 0]) {
    await seek(6 + (duration - 6) * part);
    await expect.poll(async () => (await state()).ratio, { timeout: 5000 }).toBeCloseTo(part, 2);
  }

  // При воспроизведении текст едет вместе с аудио
  await seek(6 + (duration - 6) * 0.2);
  await expect.poll(async () => (await state()).ratio, { timeout: 5000 }).toBeCloseTo(0.2, 2);
  await page.evaluate(async () => {
    const a = document.querySelector('.content-panel audio');
    a.playbackRate = 16;
    await a.play();
  });
  // На слабом CPU (CI) старт воспроизведения и timeupdate могут запаздывать:
  // ждём реального продвижения, а не фиксированной паузы в 1 секунду
  await expect.poll(async () => {
    const s = await state();
    return !s.paused && s.ratio > 0.21 && Math.abs(s.ratio - s.expected) < 0.02;
  }, { timeout: 15000 }).toBe(true);
  const playing = await state();
  expect(playing.expected).toBeGreaterThan(0.2);

  // На паузе текст остаётся на месте
  await page.evaluate(() => document.querySelector('.content-panel audio').pause());
  await expect.poll(async () => (await state()).paused, { timeout: 5000 }).toBe(true);
  const paused = await state();
  await page.waitForTimeout(800);
  const still = await state();
  expect(still.scrollTop).toBe(paused.scrollTop);

  // Возобновление — снова синхронно
  await page.evaluate(() => document.querySelector('.content-panel audio').play());
  await expect.poll(async () => {
    const s = await state();
    return s.scrollTop > paused.scrollTop && Math.abs(s.ratio - s.expected) < 0.02;
  }, { timeout: 15000 }).toBe(true);
  const resumed = await state();
  expect(resumed.paused).toBe(false);
});


test('Триодь постная (церковнослав.): обе части открываются, текст без ссылок и переводов', async ({ page }) => {
  test.setTimeout(180000);
  await gotoChita(page);
  await page.locator('[data-rule-id="velikiy-post"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel.locator('[data-rule-id="vp-t1"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-t2"]')).toBeVisible();

  for (const [part, tile, expectText, nextTitle] of [
    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ', 'Ѡ҆ часѣ̀ девѧ́томъ'],
    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю', 'Статїѧ̀ втора́ѧ'],
  ]) {
    await panel.locator(`[data-rule-id="${part}"]`).click();
    await panel.locator(`[data-rule-id="${tile}"]`).click();
    const modal = page.locator('.modal-panel').last();
    await expect(modal).toBeVisible({ timeout: 60000 });
    // Контент грузится по сети (локальный прокси, затем запасные источники) —
    // ждём появления текста, а не берём его мгновенно.
    await page.waitForFunction(
      () => {
        const ps = [...document.querySelectorAll('.modal-panel')];
        const p = ps[ps.length - 1];
        return !!(p && p.classList.contains('content-panel') &&
          (p.textContent || '').length > 2000);
      },
      undefined,
      { timeout: 90000 }
    );
    const text = (await modal.textContent()) || '';
    expect(text.length).toBeGreaterThan(2000);
    await expect(modal).toContainText(expectText);
    await expect(modal.locator('a[href]')).toHaveCount(0);
    // стрелка «следующая служба» и переход по ней
    await expect(modal.locator('.bg-triod-nav')).toHaveCount(1);
    await modal.locator('.bg-triod-nav').click();
    await expect(modal.locator('h2')).toHaveText(nextTitle);

    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
    // возврат: список служб -> Часть (панели заменяют друг друга,
    // молитвенная модалка панель не меняет)
    await expect(panel.locator(`[data-rule-id="${tile}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();
  }
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});


test('Триодь цветная (церковнослав.): седмицы и Вознесение открываются, стрелка на следующую службу', async ({ page }) => {
  test.setTimeout(180000);
  await gotoChita(page);
  await page.locator('[data-rule-id="pascha"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel.locator('[data-rule-id="pc-t1"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-t1"]').click();
  await expect(panel.locator('[data-rule-id="pc-g1"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="pc-g8"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-g6"]').click();
  await expect(panel.locator('[data-rule-id="pc-t1-6-5"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-t1-6-5"]').click();
  const modal = page.locator('.modal-panel').last();
  await expect(modal).toBeVisible({ timeout: 60000 });
  await expect(modal.locator('.modal-head h2')).toHaveText('Четверг. Вознесе́ние Госпо́дне');
  await page.waitForFunction(
    () => [...document.querySelectorAll('.modal-panel')]
      .some((el) => (el.textContent || '').length > 2000),
    undefined,
    { timeout: 90000 }
  );
  const text = (await modal.textContent()) || '';
  expect(text.length).toBeGreaterThan(2000);
  await expect(modal.locator('a[href]')).toHaveCount(0);
  await expect(modal.locator('.bg-triod-nav')).toHaveCount(1);
  await modal.locator('.bg-triod-nav').click();
  await expect(modal.locator('.modal-head h2')).toHaveText('Пятница');
  await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
  await expect(panel.locator('[data-rule-id="pc-t1-6-5"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(panel.locator('[data-rule-id="pc-g6"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(panel.locator('[data-rule-id="pc-t1"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});


test('плеер радио ВЕРА открывается в голубом блоке под кнопкой, без шапки и стрелок', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('http://localhost:3100');
  const btn = page.locator('.bg-radio-block .gospel-actions .gospel-btn').first();
  await expect(btn).toBeVisible({ timeout: 30000 });
  await expect(btn).toHaveText(/Календарь дня/);
  await btn.click();
  const player = page.locator('.bg-radio-block .gospel-player');
  await expect(player).toBeVisible({ timeout: 15000 });
  await expect(btn.locator('+ .bg-radio-player-slot .gospel-player')).toHaveCount(1);
  await expect(player.locator('h2')).toHaveCount(0);
  await expect(player.locator('.gospel-reading')).toHaveCount(0);
  await expect(player.locator('.gospel-title')).toHaveCount(0);
  // ждём загрузку трека: прогресс и кнопка управления появляются
  await page.waitForFunction(
    () => !!document.querySelector('.bg-radio-block .gospel-controls'),
    undefined,
    { timeout: 60000 }
  );
  const controls = player.locator('.gospel-controls');
  await expect(controls.locator('.gospel-skip')).toHaveCount(0);
  await expect(controls.locator('.gospel-count')).toHaveCount(0);
  await expect(controls.locator('.gospel-play')).toHaveCount(1);
  await expect(player.locator('.gospel-progress')).toHaveCount(1);
  // повторный клик по той же кнопке закрывает плеер
  await btn.click();
  await expect(page.locator('.bg-radio-block .gospel-player')).toHaveCount(0);
});
