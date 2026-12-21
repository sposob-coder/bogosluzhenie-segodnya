/**
 * «Три канона совмещенные» открываются страницей Азбуки как есть.
 *
 * Раньше здесь склеивались три отдельные страницы канонов подряд —
 * «Покаянный», «Богородице», «Ангелу», из-за чего структура была неверной.
 * На странице https://azbyka.ru/molitvoslov/tri-kanona-pokajannyj-ko-gospodu-
 * nashemu-iisusu-hristu-molebnyj-ko-presvjatej-bogorodice-i-angelu-hranitelju.html
 * каноны чередуются внутри песней с общими припевами; именно её и грузит fm().
 *
 * Маркер нужен только для контроля того, что patч нашёл свой участок бандла.
 * Идемпотентен.
 */
export function apply(js) {
  if (js.includes('/*KANONY_ALL_FULL*/')) return js;
  const needle = 'async function fm(e){const t=';
  if (!js.includes(needle)) throw new Error('[kanony-all-full] fm() anchor not found');
  return js.replace(needle, 'async function fm(e){/*KANONY_ALL_FULL*/const t=');
}
