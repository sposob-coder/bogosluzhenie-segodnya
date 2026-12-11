import { apply as header } from './header.mjs';
import { apply as ruleGroup } from './rule-group.mjs';
import { apply as prayerCanons } from './prayer-canons.mjs';
import { apply as nestedFolders } from './nested-folders.mjs';
import { apply as swUpdate } from './sw-update.mjs';
import { apply as qrLinks, APK_QR_MARKER, WEB_QR_MARKER } from './qr-links.mjs';
import { apply as updateBanner } from './update-banner.mjs';

/**
 * Порядок важен. Каждый патч идемпотентен.
 *
 * markers — строки, которые обязаны быть в бандле после применения патча.
 * Если маркера нет, значит патч «промахнулся»: вендорский бандл пересобрали,
 * и строки, за которые цеплялись, изменились. Сборка в этом случае падает,
 * а не выдаёт молча сломанный интерфейс.
 */
export const patches = [
  {
    name: 'header',
    apply: header,
    markers: ['topbar-title topbar-title-btn', 'topbar-arrow-ghost'],
  },
  {
    name: 'rule-group',
    apply: ruleGroup,
    markers: ['"id":"svc-group"', 'Последование богослужения', '"id":"moleben"'],
  },
  {
    name: 'prayer-canons',
    apply: prayerCanons,
    markers: ['"id":"kanony"', '"id":"kanony-all"', 'kanon-pokayannyj', 'assets/audio/kanon-pokayannyj.mp3'],
  },
  {
    name: 'nested-folders',
    apply: nestedFolders,
    markers: ['b.kind==="folder"?u(F)', 'acc.concat(b.items||[])'],
  },
  {
    name: 'sw-update',
    apply: swUpdate,
    markers: ['NAV82_SW_UPDATE', 'updateViaCache:"none"'],
  },
  {
    name: 'update-banner',
    apply: updateBanner,
    markers: ['NAV82_UPDATE_BANNER', 'hardReload', 'fetchVersion', 'isNativeApp'],
  },
  {
    name: 'qr-links',
    apply: qrLinks,
    // Маркер — начало base64 новой картинки: если замена не прошла, его не будет.
    markers: [APK_QR_MARKER, WEB_QR_MARKER],
  },
];
