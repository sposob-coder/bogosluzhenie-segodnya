/**
 * Патч шапки: все заголовки — кнопки одного вида, строго по центру.
 * Идемпотентен: если класс уже составной, ничего не делает.
 *
 * Применяется к минифицированному бандлу React-приложения.
 */
export function apply(js) {
  let out = js;

  // 1. Единый стиль заголовка: plain topbar-title -> topbar-title topbar-title-btn
  out = out.replaceAll('className:"topbar-title"', 'className:"topbar-title topbar-title-btn"');

  // 2. Симметричные распорки по краям, чтобы длинный заголовок не уезжал влево.
  //    В текущем бандле они уже стоят; здесь проверка на случай отката.
  const hasGhost = out.includes('topbar-arrow-ghost');
  if (!hasGhost) {
    console.warn('[header] topbar-arrow-ghost не найден — проверьте центрирование шапки вручную');
  }

  return out;
}
