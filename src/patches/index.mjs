import { apply as header } from './header.mjs';
import { apply as ruleGroup } from './rule-group.mjs';
import { apply as ruleMoveToSvc } from './rule-move-to-svc.mjs';
import { apply as panikhidaView } from './panikhida-view.mjs';
import { apply as prayerCanons } from './prayer-canons.mjs';
import { apply as kanonyAllFull } from './kanony-all-full.mjs';
import { apply as nestedFolders } from './nested-folders.mjs';
import { apply as menuClose } from './menu-close.mjs';
import { apply as swUpdate } from './sw-update.mjs';
import { apply as qrLinks, APK_QR_MARKER, WEB_QR_MARKER } from './qr-links.mjs';
import { apply as updateBanner } from './update-banner.mjs';
import { apply as webProxyFallback } from './web-proxy-fallback.mjs';
import { apply as psalterStases } from './psalter-stases.mjs';
import { apply as settingsRemoveBibleLanguage } from './settings-remove-bible-language.mjs';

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
    markers: [
      '"id":"svc-group"',
      'Последование богослужения',
      '"id":"svc-panikhida"',
      '"id":"moleben"',
      '"id":"bu"',
    ],
  },
  {
    name: 'panikhida-view',
    apply: panikhidaView,
    markers: ['NAV82_PANIKHIDA_VIEW'],
  },
  {
    name: 'kanony-all-full',
    apply: kanonyAllFull,
    markers: ['KANONY_ALL_FULL'],
  },
  {
    name: 'prayer-canons',
    apply: prayerCanons,
    markers: ['"id":"kanon-pokayannyj"', '"id":"kanon-bogorodice"', '"id":"kanon-angelu"', '"id":"kanony-all"', 'assets/audio/kanon-pokayannyj.mp3'],
  },
  {
    name: 'nested-folders',
    apply: nestedFolders,
    markers: ['b.kind==="folder"?u(F)', 'acc.concat(b.items||[])'],
  },
  {
    name: 'menu-close',
    apply: menuClose,
    markers: [
      'className:"modal-fab-close",onClick:t',
      'className:"modal-fab-close",onClick:()=>u(null)',
    ],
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
    name: 'web-proxy-fallback',
    apply: webProxyFallback,
    markers: [
      'NAV82_WEB_PROXY_FALLBACK',
      'BgWorkerUrl',
      'location.hostname.endsWith("github.io")',
      'bogosluzhenie-app.sposob.workers.dev',
    ],
  },
  {
    name: 'psalter-stases',
    apply: psalterStases,
    markers: ['kathisma-slava'],
  },
  {
    name: 'settings-remove-bible-language',
    apply: settingsRemoveBibleLanguage,
    markers: ['/*NAV82_NO_BIBLE_LANG*/'],
  },
  {
    name: 'qr-links',
    apply: qrLinks,
    // Маркер — начало base64 новой картинки: если замена не прошла, его не будет.
    markers: [APK_QR_MARKER, WEB_QR_MARKER],
  },
];
