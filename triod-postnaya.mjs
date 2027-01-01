/**
 * Патч «Триодь постная (церковнославянский)» — две папки в «Великом посте»:
 *   - «Триодь постная ч. 1» — службы от Недели о мытаре и фарисее до седмицы ваий
 *     (111 глав, изд. Издательского совета РПЦ, 2002);
 *   - «Триодь постная ч. 2» — службы от Лазаревой субботы до Великой Субботы
 *     (28 глав; глава 19 «Последование страстей» на азбуке пустая — пункт пропущен).
 * Внутри каждой части — оглавление списком, как на azbyka: строки-ссылки
 * без иконок; вид списка задаёт CSS в src/overrides.css (маркер «оглавление»).
 * Тексты служб грузятся по требованию с azbyka.ru (веб — через /azbyka/ прокси,
 * APK — напрямую через CapacitorHttp) и показываются только текстом: без
 * оглавлений, навигации и служебной обвязки страницы.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

export const TRIOD_PATH1 = '/otechnik/Pravoslavnoe_Bogosluzhenie/triod-postnaja-na-tserkovnoslavjanskom-jazyke-chast-1/';
export const TRIOD_PATH2 = '/otechnik/Pravoslavnoe_Bogosluzhenie/triod-postnaja-na-tserkovnoslavjanskom-jazyke-chast-2/';

const TRIOD_SVC_IC = '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="7" y="5" width="18" height="22" rx="2.5" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.6"/><path d="M16 9.2v9.4M12.8 12.4h6.4" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/><path d="M11.2 21.5h9.6M11.2 24h6.5" stroke="#b98f3a" stroke-width="1.2" stroke-linecap="round"/></svg>';

// Заголовки глав Части 1 (индекс массива + 1 = номер главы на azbyka)
const TRIOD_T1 = [
  'Недѣ́лѧ, въ ню́же чте́тсѧ сщ҃е́нное и҆ ст҃о́е є҆ѵⷢ҇лїе, при́тчи мытарѧ̀ и҆ фарїсе́а',
  'На ᲂу҆́трени',
  'Недѣ́лѧ, въ ню́же чте́тсѧ сщ҃е́нное и҆ ст҃о́е є҆ѵⷢ҇лїе, при́тчи блꙋ́днагѡ сы́на',
  'На ᲂу҆́трени',
  'Въ сꙋббѡ́тꙋ мѧсопꙋ́стнꙋю',
  'Недѣ́лѧ мѧсопꙋ́стнаѧ',
  'На ᲂу҆́трени',
  'Въ недѣ́лю ве́чера',
  'Въ понедѣ́льникъ сы́рный на ᲂу҆́трени',
  'Въ понедѣ́льникъ ве́чера.',
  'Во вто́рникъ сы́рный на ᲂу҆́трени.',
  'Во вто́рникъ ве́чера.',
  'На ѕ҃-мъ часѣ̀.',
  'Въ сре́дꙋ ве́чера',
  'Въ четверто́къ на ᲂу҆́трени',
  'Въ то́йже четверто́къ сы́рный, ве́чера',
  'Въ пѧто́къ сыроѧ́стный на ᲂу҆́трени',
  'Въ то́йже пѧто́къ сы́рный',
  'Въ сꙋббѡ́тꙋ сы́рнꙋю',
  'Въ сꙋббѡ́тꙋ сы́рнꙋю на ᲂу҆́трени',
  'На ᲂу҆́трени',
  'Въ тꙋ́южде недѣ́лю сы́рнꙋю ве́чера',
  'Нача́ло ст҃а́гѡ и҆ вели́кагѡ поста̀.',
  'Ѡ҆б̾ тре́тїемъ же часѣ̀',
  'Въ понедѣ́льникъ пе́рвыѧ седми́цы, ве́черъ.',
  'Ѡ҆ часѣ̀ девѧ́томъ',
  'Во вто́рникъ пе́рвыѧ седми́цы на ᲂу҆́трени',
  'Во вто́рникъ ве́чера',
  'Во вто́рникъ пе́рвыѧ седми́цы',
  'Въ сре́дꙋ пе́рвыѧ седми́цы на ᲂу҆́трени.',
  'Въ сре́дꙋ пе́рвыѧ седми́цы ве́чера',
  'Въ сре́дꙋ а҃-ѧ седми́цы, на повече́рїи.',
  'Въ четверто́къ пе́рвыѧ седми́цы, на ᲂу҆́трени',
  'Въ четверто́къ ве́чера',
  'Въ четверто́къ пе́рвыѧ седми́цы на повече́рїи',
  'Въ пѧто́къ пе́рвыѧ седми́цы на ᲂу҆́трени',
  'Въ пѧто́къ ве́чера во свѣти́льничное',
  'По заамвѡ́нной мл҃твѣ',
  'Въ сꙋббѡ́тꙋ пе́рвꙋю ст҃ы́хъ постѡ́въ',
  'Недѣ́лѧ пе́рваѧ ст҃а́гѡ поста̀',
  'На вели́цѣй вече́рни',
  'На ᲂу҆́трени',
  'Въ недѣ́лю ве́чера во свѣти́льничное',
  'На повече́рїи',
  'Въ понедѣ́льникъ в҃-ѧ седми́цы',
  'Въ понедѣ́льникъ ве́чера',
  'Во вто́рникъ в҃-ѧ седми́цы, на ᲂу҆́трени, трⷪ҇чны.',
  'Во вто́рникъ ве́чера',
  'Въ сре́дꙋ вторы́ѧ седми́цы на ᲂу҆́трени, трⷪ҇чны.',
  'Въ сре́дꙋ в҃-ѧ седми́цы ве́чера',
  'Въ четверто́къ вторы́ѧ седми́цы ст҃а́гѡ поста̀.',
  'Въ четверто́къ в҃-ѧ седми́цы ве́чера.',
  'Въ пѧто́къ в҃-ѧ седми́цы',
  'Въ пѧто́къ ве́чера вторы́ѧ седми́цы',
  'Въ сꙋббѡ́тꙋ вторы́ѧ седми́цы на ᲂу҆́трени.',
  'Недѣ́лѧ втора́я ст҃ы́хъ постѡ́въ.',
  'Въ недѣ́лю ве́чера',
  'Въ понедѣ́льникъ г҃-ѧ седми́цы',
  'Въ понедѣ́льникъ г҃-ѧ седми́цы ве́чера.',
  'Во вто́рникъ г҃-ѧ седми́цы на ᲂу҆́трени',
  'Во вто́рникъ г҃-ѧ седми́цы ве́чера.',
  'Въ сре́дꙋ г҃-ѧ седми́цы на ᲂу҆́трени трⷪ҇чны.',
  'Въ сре́дꙋ г҃-ѧ седми́цы ве́чера.',
  'Въ четверто́къ г҃-ѧ седми́цы, на ᲂу҆́трени трⷪ҇чны.',
  'Въ четверто́къ тре́тїѧ седми́цы ве́чера.',
  'Въ пѧто́къ г҃-ѧ седми́цы на ᲂу҆́трени',
  'Въ пѧто́къ ве́чера',
  'Въ сꙋббѡ́тꙋ тре́тїѧ седми́цы',
  'Недѣ́лѧ тре́тїѧ ст҃ы́хъ постѡ́въ',
  'На вели́цѣй вече́рни',
  'На ᲂу҆́трени по шестоѱа́лмїи',
  'Въ недѣ́лю ве́чера.',
  'Въ понедѣ́льникъ д҃-ѧ седми́цы',
  'Въ понедѣ́льникъ ве́чера.',
  'Во вто́рникъ д҃-ѧ седми́цы на ᲂу҆́трени трⷪ҇чны.',
  'Во вто́рникъ сре́днїѧ седми́цы ве́чера.',
  'Въ сре́дꙋ сре́днїѧ седми́цы на ᲂу҆́трени',
  'Въ сре́дꙋ сре́днїѧ седми́цы ве́чера.',
  'Въ четверто́къ сре́днїѧ седми́цы, на ᲂу҆́трени',
  'Въ четверто́къ сре́днїѧ седми́цы ве́чера.',
  'Въ пѧто́къ сре́днїѧ седми́цы на ᲂу҆́трени',
  'Въ пѧто́къ сре́днїѧ седми́цы ве́чера.',
  'Въ сꙋббѡ́тꙋ д҃-ѧ седми́цы на ᲂу҆́трени',
  'Недѣ́лѧ четве́ртаѧ ст҃ы́хъ постѡ́въ.',
  'На ᲂу҆́трени',
  'Въ недѣ́лю ве́чера',
  'Въ понедѣ́льникъ пѧ́тыѧ седми́цы на ᲂу҆́трени',
  'Въ понедѣ́льникъ є҃-ѧ седми́цы ве́чера',
  'Во вто́рникъ є҃-ѧ седми́цы на ᲂу҆́трени трⷪ҇чны.',
  'Во вто́рникъ є҃-ѧ седми́цы ве́чера',
  'Въ сре́дꙋ є҃-ѧ седми́цы.',
  'Въ сре́дꙋ ве́чера',
  'Въ четверто́къ пѧ́тыѧ недѣ́ли ст҃ы́хъ постѡ́въ',
  'Въ четверто́къ ве́чера',
  'Въ пѧто́къ є҃-ѧ седми́цы на ᲂу҆́трени',
  'Въ пѧто́къ ве́чера',
  'Въ сꙋббѡ́тꙋ пѧ́тыѧ седми́цы, на ᲂу҆́трени',
  'Въ недѣ́лю пѧ́тꙋю ст҃ы́хъ постѡ́въ',
  'На ᲂу҆́трени',
  'Въ недѣ́лю ве́чера',
  'Въ понедѣ́льникъ ва́їй, на ᲂу҆́трени, тро́ичны.',
  'Въ понедѣ́льникъ ва́їй ве́чера',
  'Во вто́рникъ ва́їй на ᲂу҆́трени',
  'Во вто́рникъ ве́чера',
  'Въ сре́дꙋ ва́їй, на ᲂу҆́трени трⷪ҇чны гла́са.',
  'Въ сре́дꙋ ве́чера',
  'Въ четверто́къ ва́їй на ᲂу҆́трени трⷪ҇чны гла́са.',
  'Въ четверто́къ ве́чера',
  'Въ пѧто́къ ва́їй, на ᲂу҆́трени трⷪ҇чны гла́са.',
  'Въ пѧто́къ ве́чера',
  'Въ то́йже пѧто́къ повече́рїе глаго́лемъ вели́кое.',
];

// Заголовки глав Части 2 (индекс + 1 = номер главы; глава 19 пустая — пропущена)
const TRIOD_T2 = [
  'Въ сꙋббѡ́тꙋ ст҃а́гѡ и҆ првⷣнагѡ ла́зарѧ',
  'Въ сꙋббѡ́тꙋ ва́їй ве́чера',
  'Въ сꙋббѡ́тꙋ ва́їй ве́чера',
  'Въ недѣ́лю цвѣтоно́сїѧ.',
  'Въ недѣ́лю ва́їй ве́чера',
  'Въ недѣ́лю ве́чера',
  'Во ст҃ы́й и҆ вели́кїй понедѣ́льникъ на ᲂу҆́трени',
  'Во ст҃ы́й и҆ вели́кїй понедѣ́льникъ ве́чера',
  'Во ст҃ы́й и҆ вели́кїй понедѣ́льникъ ве́чера',
  'Во ст҃ы́й и҆ вели́кїй вто́рникъ на ᲂу҆́трени',
  'Въ то́йже ст҃ы́й и҆ вели́кїй вто́рникъ ве́чера',
  'Во ст҃ы́й и҆ вели́кїй вто́рникъ повече́рїе вели́кое',
  'Во ст҃ꙋ́ю и҆ вели́кꙋю сре́дꙋ, на ᲂу҆́трени',
  'Во ст҃ꙋ́ю и҆ вели́кꙋю сре́дꙋ ве́чера',
  'Повече́рїе же глаго́лемъ ма́лое',
  'Во ст҃ы́й и҆ вели́кїй четверто́къ на ᲂу҆́трени',
  'Во ст҃ы́й и҆ вели́кїй четверто́къ ве́чера',
  'Въ то́йже вели́кїй четверто́къ',
  'Послѣ́дованїе ст҃ы́хъ и҆ сп҃си́тельныхъ стрⷭ҇те́й гдⷭ҇а на́шегѡ і҆и҃са хрⷭ҇та̀',
  'Во ст҃ы́й и҆ вели́кїй четверто́къ ве́чера',
  'Сказа́нїе часѡ́въ ст҃а́гѡ и҆ вели́кагѡ пѧтка̀',
  'И҆ а҆́бїе пое́мъ шесты́й ча́съ.',
  'Совокꙋплѧ́емъ же и҆ девѧ́тый ча́съ.',
  'Во ст҃ы́й и҆ вели́кїй пѧто́къ ве́чера',
  'Повече́рїе же пое́мъ въ ке́ллїахъ',
  'Во ст҃ꙋ́ю и҆ вели́кꙋю сꙋббѡ́тꙋ',
  'Статїѧ̀ втора́ѧ',
  'Статїѧ̀ тре́тїѧ.',
  'Во ст҃ꙋ́ю и҆ вели́кꙋю сꙋббѡ́тꙋ ве́чера',
];

function triodPart(pid, lbl, titles) {
  const items = [];
  for (let n = 0; n < titles.length; n++) {
    if (!titles[n]) continue;
    items.push({ id: pid + '-' + (n + 1), kind: 'action', ic: '@@TRIOD_IC@@', lbl: titles[n] });
  }
  return {
    id: pid,
    kind: 'folder',
    ic: '',
    lbl: lbl,
    items: items,
  };
}

const TRIOD_PARTS = [
  triodPart('vp-t1', 'Триодь постная ч. 1', TRIOD_T1),
  triodPart('vp-t2', 'Триодь постная ч. 2', TRIOD_T2),
];

// Пути служб в am — короткие маркеры «triod-<часть>/<номер главы>»:
// fm() соберёт полный путь azbyka сам (см. ветку в шаге 8).
const TRIOD_AM =
  '"vp-t1-1":"triod-1/1","vp-t1-2":"triod-1/2","vp-t1-3":"triod-1/3","vp-t1-4":"triod-1/4","vp-t1-5":"triod-1/5","vp-t1-6":"triod-1/6","vp-t1-7":"triod-1/7","vp-t1-8":"triod-1/8","vp-t1-9":"triod-1/9","vp-t1-10":"triod-1/10","vp-t1-11":"triod-1/11","vp-t1-12":"triod-1/12","vp-t1-13":"triod-1/13","vp-t1-14":"triod-1/14","vp-t1-15":"triod-1/15","vp-t1-16":"triod-1/16","vp-t1-17":"triod-1/17","vp-t1-18":"triod-1/18","vp-t1-19":"triod-1/19","vp-t1-20":"triod-1/20","vp-t1-21":"triod-1/21","vp-t1-22":"triod-1/22","vp-t1-23":"triod-1/23","vp-t1-24":"triod-1/24","vp-t1-25":"triod-1/25","vp-t1-26":"triod-1/26","vp-t1-27":"triod-1/27","vp-t1-28":"triod-1/28","vp-t1-29":"triod-1/29","vp-t1-30":"triod-1/30","vp-t1-31":"triod-1/31","vp-t1-32":"triod-1/32","vp-t1-33":"triod-1/33","vp-t1-34":"triod-1/34","vp-t1-35":"triod-1/35","vp-t1-36":"triod-1/36","vp-t1-37":"triod-1/37","vp-t1-38":"triod-1/38","vp-t1-39":"triod-1/39","vp-t1-40":"triod-1/40","vp-t1-41":"triod-1/41","vp-t1-42":"triod-1/42","vp-t1-43":"triod-1/43","vp-t1-44":"triod-1/44","vp-t1-45":"triod-1/45","vp-t1-46":"triod-1/46","vp-t1-47":"triod-1/47","vp-t1-48":"triod-1/48","vp-t1-49":"triod-1/49","vp-t1-50":"triod-1/50","vp-t1-51":"triod-1/51","vp-t1-52":"triod-1/52","vp-t1-53":"triod-1/53","vp-t1-54":"triod-1/54","vp-t1-55":"triod-1/55","vp-t1-56":"triod-1/56","vp-t1-57":"triod-1/57","vp-t1-58":"triod-1/58","vp-t1-59":"triod-1/59","vp-t1-60":"triod-1/60","vp-t1-61":"triod-1/61","vp-t1-62":"triod-1/62","vp-t1-63":"triod-1/63","vp-t1-64":"triod-1/64","vp-t1-65":"triod-1/65","vp-t1-66":"triod-1/66","vp-t1-67":"triod-1/67","vp-t1-68":"triod-1/68","vp-t1-69":"triod-1/69","vp-t1-70":"triod-1/70","vp-t1-71":"triod-1/71","vp-t1-72":"triod-1/72","vp-t1-73":"triod-1/73","vp-t1-74":"triod-1/74","vp-t1-75":"triod-1/75","vp-t1-76":"triod-1/76","vp-t1-77":"triod-1/77","vp-t1-78":"triod-1/78","vp-t1-79":"triod-1/79","vp-t1-80":"triod-1/80","vp-t1-81":"triod-1/81","vp-t1-82":"triod-1/82","vp-t1-83":"triod-1/83","vp-t1-84":"triod-1/84","vp-t1-85":"triod-1/85","vp-t1-86":"triod-1/86","vp-t1-87":"triod-1/87","vp-t1-88":"triod-1/88","vp-t1-89":"triod-1/89","vp-t1-90":"triod-1/90","vp-t1-91":"triod-1/91","vp-t1-92":"triod-1/92","vp-t1-93":"triod-1/93","vp-t1-94":"triod-1/94","vp-t1-95":"triod-1/95","vp-t1-96":"triod-1/96","vp-t1-97":"triod-1/97","vp-t1-98":"triod-1/98","vp-t1-99":"triod-1/99","vp-t1-100":"triod-1/100","vp-t1-101":"triod-1/101","vp-t1-102":"triod-1/102","vp-t1-103":"triod-1/103","vp-t1-104":"triod-1/104","vp-t1-105":"triod-1/105","vp-t1-106":"triod-1/106","vp-t1-107":"triod-1/107","vp-t1-108":"triod-1/108","vp-t1-109":"triod-1/109","vp-t1-110":"triod-1/110","vp-t1-111":"triod-1/111",' +
  '"vp-t2-1":"triod-2/1","vp-t2-2":"triod-2/2","vp-t2-3":"triod-2/3","vp-t2-4":"triod-2/4","vp-t2-5":"triod-2/5","vp-t2-6":"triod-2/6","vp-t2-7":"triod-2/7","vp-t2-8":"triod-2/8","vp-t2-9":"triod-2/9","vp-t2-10":"triod-2/10","vp-t2-11":"triod-2/11","vp-t2-12":"triod-2/12","vp-t2-13":"triod-2/13","vp-t2-14":"triod-2/14","vp-t2-15":"triod-2/15","vp-t2-16":"triod-2/16","vp-t2-17":"triod-2/17","vp-t2-18":"triod-2/18","vp-t2-20":"triod-2/20","vp-t2-21":"triod-2/21","vp-t2-22":"triod-2/22","vp-t2-23":"triod-2/23","vp-t2-24":"triod-2/24","vp-t2-25":"triod-2/25","vp-t2-26":"triod-2/26","vp-t2-27":"triod-2/27","vp-t2-28":"triod-2/28","vp-t2-29":"triod-2/29"';

// Заголовки окон молитвенной модалки (jm) — собираются из тех же массивов.
const TRIOD_JM = (() => {
  const o = [];
  const parts = [['vp-t1', TRIOD_T1], ['vp-t2', TRIOD_T2]];
  for (const [pid, ts] of parts) {
    for (let n = 0; n < ts.length; n++) {
      if (!ts[n]) continue;
      if (pid === 'vp-t2' && n + 1 === 19) continue; // пустая глава «Последование страстей»
      o.push('["' + pid + '-' + (n + 1) + '",' + JSON.stringify(ts[n]) + ']');
    }
  }
  return o.join(',');
})();

/**
 * Очистка страницы главы Триоди: на azbyka текст главы лежит между
 * <a id="N"></a><div>…</div> и <div id="book-chapters">. Оставляем только
 * текст службы: красные рубрики сохраняем, ссылки распаковываем, пустые
 * абзацы и служебные блоки убираем. Результат оборачиваем в
 * <div class="bg-triod-slav"> — на него смотрит CSS славянского шрифта.
 */
function BgTriodClean(e, __html) {
  const n = +e.slice(8);
  const anchor = '<a id="' + n + '"></a>';
  const s = __html.indexOf(anchor);
  const b = __html.indexOf('<div id="book-chapters"');
  if (s < 0 || b < 0 || b <= s) throw new Error('Страница не содержит текста');
  let body = __html.slice(s + anchor.length, b);
  body = body.replace(/^\s*<div>/, '').replace(/<\/div>\s*$/, '');
  const r = new DOMParser().parseFromString('<div>' + body + '</div>', 'text/html');
  const l = r.body.firstElementChild || r.body;
  if (!l.textContent.trim()) throw new Error('Страница не содержит текста');
  l.querySelectorAll(
    'script,style,header,footer,nav,figure,details,hr,aside,.bg_data_tooltip,.bg_forreaders,.decor-box,[class*=audio],[class*=player],.translate,.translate-2,.footnotes-details,.related-posts-title,.literature-list,.icon_fixed'
  ).forEach((x) => x.remove());
  l.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
  [...l.children].forEach((x) => {
    if (!x.textContent.trim() && !x.querySelector('br')) x.remove();
  });
  return '<div class="bg-triod-slav">' + l.innerHTML + '</div>';
}

/** Блок-стрелка «следующая служба» в конце службы (название — из оглавления). */
function BgTriodNext(e) {
  const part = e.slice(6, 7);
  const n = +e.slice(8);
  for (let k = 1; k <= 3; k++) {
    const nid = 'vp-t' + part + '-' + (n + k);
    const el = document.querySelector('[data-rule-id="' + nid + '"]');
    if (el) {
      const t = el.querySelector('.rule-lbl');
      return '<div class="bg-triod-nav" data-next="' + nid + '"><span class="bg-triod-arrow">→</span>' + (t ? t.textContent : '') + '</div>';
    }
  }
  return '';
}

/** Один глобальный слушатель: клик по стрелке открывает следующую службу
 * (клик по её пункту в панели оглавления) и сбрасывает прокрутку наверх. */
function BgTriodNavInit() {
  if (window.__bgTriodNav) return;
  window.__bgTriodNav = 1;
  document.addEventListener('click', function (ev) {
    const t = ev.target && ev.target.closest ? ev.target.closest('.bg-triod-nav') : null;
    if (!t) return;
    ev.preventDefault();
    const id = t.getAttribute('data-next');
    const el = document.querySelector('[data-rule-id="' + id + '"]');
    if (!el) return;
    el.click();
    const w = document.querySelector('.worship-content');
    if (w) {
      const ob = new MutationObserver(function () { w.scrollTop = 0; });
      ob.observe(w, { childList: true });
      setTimeout(function () { ob.disconnect(); }, 6000);
    }
  });
}

/** Заменить ровно одно вхождение from на to или упасть с ошибкой. */
function triodOnce(js, from, to, tag) {
  if (js.includes(to)) return js;
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[triod-postnaya] не найдено: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[triod-postnaya] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes('"id":"vp-t1"')) return js;

  // 1. Константы в бандл: пути частей + общая иконка плиток служб Триоди
  js = triodOnce(
    js,
    'const BgRuleTop=',
    'const TRIOD_PATH1=' + JSON.stringify(TRIOD_PATH1) +
      ';const TRIOD_PATH2=' + JSON.stringify(TRIOD_PATH2) +
      ';const TRIOD_SVC_IC=' + JSON.stringify(TRIOD_SVC_IC) + ';const BgRuleTop=',
    'TRIOD_SVC_IC'
  );

  // 2. Две иконки-папки внутри «Великого поста» — перед «Пасхальным периодом»
  const pi = js.indexOf(']},{"id":"pascha"');
  if (pi < 0) throw new Error('[triod-postnaya] не найдена папка «pascha»');
  const ins = (JSON.stringify(TRIOD_PARTS[0]) + ',' + JSON.stringify(TRIOD_PARTS[1])).replace(
    /"ic":"@@TRIOD_IC@@"/g,
    '"ic":TRIOD_SVC_IC'
  );
  js = js.slice(0, pi) + ',' + ins + js.slice(pi);

  // 3. Поиск по трём уровням вложенности (ряд → часть → служба)
  js = triodOnce(
    js,
    'y=a&&(BgRuleTop.find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(b.items||[]),[]).find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>x.items||[])),[]).find(b=>b.id===a));',
    'y=a&&(BgRuleTop.find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(b.items||[]),[]).find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>x.items||[])),[]).find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>(x.items||[]).flatMap(z=>z.items||[]))),[]).find(b=>b.id===a));',
    'lookup 3 уровня'
  );

  // 4. Папки Триоди открываются как вложенные папки
  js = triodOnce(
    js,
    'b==="pascha"?u(b):',
    '(b==="vp-t1"||b==="vp-t2")?u(b):b==="pascha"?u(b):',
    'folder branch'
  );

  // 5. Службы Триоди открываются молитвенной модалкой
  js = triodOnce(js, '?v(b):null}', '||/^vp-t[12]-\\d+$/.test(b)?v(b):null}', 'prayer branch');

  // 6. Пути служб (am)
  js = triodOnce(
    js,
    'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",',
    'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",' + TRIOD_AM + ',',
    'am'
  );

  // 7. Заголовки окон (jm)
  js = triodOnce(
    js,
    '["seraphim","Серафима Саровского"],',
    '["seraphim","Серафима Саровского"],' + TRIOD_JM + ',',
    'jm'
  );

  // 8. Загрузка страниц глав: только текст, без навигации azbyka.
  //    Функцию очистки вставляем в бандл через .toString(),
  //    как это сделано в патче pascha для BgPaschaClean.
  const fmAnchor = 'async function fm(e){';
  js = triodOnce(
    js,
    fmAnchor,
    BgTriodClean.toString() +
      ';' +
      BgTriodNext.toString() +
      ';' +
      BgTriodNavInit.toString() +
      ';BgTriodNavInit();' +
      fmAnchor +
      'if(/^triod-[12]\\/\\d+$/.test(e)){const q=(e.slice(6,7)==="1"?TRIOD_PATH1:TRIOD_PATH2)+e.slice(8);return BgTriodClean(e,await Dd(Ot.isNativePlatform()?`${Vl}${q}`:`${Rd}${q}`))+BgTriodNext(e)}',
    'fm triod'
  );

  return js;
}
