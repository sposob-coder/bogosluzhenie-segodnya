import { apply as header } from './header.mjs';
import { apply as ruleGroup } from './rule-group.mjs';
import { apply as ruleMoveToSvc } from './rule-move-to-svc.mjs';
import { apply as panikhidaView } from './panikhida-view.mjs';
import { apply as prayerCanons } from './prayer-canons.mjs';
import { apply as kanonyAllFull } from './kanony-all-full.mjs';
import { apply as kanonyAllText } from './kanony-all-text.mjs';
import { apply as nestedFolders } from './nested-folders.mjs';
import { apply as menuClose } from './menu-close.mjs';
import { apply as swUpdate } from './sw-update.mjs';
import { apply as qrLinks, APK_QR_MARKER, WEB_QR_MARKER } from './qr-links.mjs';
import { apply as updateBanner } from './update-banner.mjs';
import { apply as webProxyFallback } from './web-proxy-fallback.mjs';
import { apply as psalterStases } from './psalter-stases.mjs';
import { apply as settingsRemoveBibleLanguage } from './settings-remove-bible-language.mjs';
import { apply as closeNoDupes } from './close-no-dupes.mjs';
import { apply as splashError } from './splash-error.mjs';
import { apply as splashEnhance } from './splash-enhance.mjs';
import { apply as calendarIcon } from './calendar-icon.mjs';
import { apply as troparyTop } from './tropary-top.mjs';
import { apply as velikiyPost } from './velikiy-post.mjs';
import { apply as chtiFixes } from './chti-fixes.mjs';
import { apply as pascha } from './pascha.mjs';
import { apply as oktoih } from './oktoih.mjs';
import { apply as audioScrollSync } from './audio-scroll-sync.mjs';
import { apply as azbykaEmptyFallback } from './azbyka-empty-fallback.mjs';
import { apply as prayerRows } from './prayer-rows.mjs';
import { apply as menuPrayersGroups } from './menu-prayers-groups.mjs';
import { apply as settingsSimplify } from './settings-simplify.mjs';
import { apply as splashServices } from './splash-services.mjs';
import { apply as splashSaints } from './splash-saints.mjs';
import { apply as chtiLock } from './chti-lock.mjs';
import { apply as bibleAlias } from './bible-alias.mjs';
import { apply as splashRadioBlock } from './splash-radio-block.mjs';
import { apply as triodPost } from './triod-postnaya.mjs';
import { apply as triodTsvet } from './triod-tsvetnaya.mjs';
import { apply as splashPlayerInline } from './splash-player-inline.mjs';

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
    markers: ['KANONY_ALL_FULL', 'KANONY_ALL_DIRECT', '__isAll=e===am["kanony-all"]'],
  },
  {
    name: 'kanony-all-text',
    apply: kanonyAllText,
    markers: ['/*NAV82_KANONY_TEXT*/', 'BgKanonyText', 'n=__isAll?BgKanonyText:BgPrayersLocal[e]'],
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
    name: 'prayer-rows',
    apply: prayerRows,
    markers: ['"lbl":"Ангелу Хранителю"},{"id":"kanony-all"', '"lbl":"Три канона совмещенные"},{"id":"communion"'],
  },
  {
    name: 'menu-prayers-groups',
    apply: menuPrayersGroups,
    markers: ['/*NAV82_PRAYERS_GROUPS*/', 'className:"menu-group-title"'],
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
    markers: ['NAV82_UPDATE_BANNER', 'hardReload', 'fetchVersion', 'isNativeApp', 'window.open(j.url,"_system")'],
  },
  {
    name: 'web-proxy-fallback',
    apply: webProxyFallback,
    markers: [
      'NAV82_WEB_PROXY_FALLBACK',
      'BgWorkerUrl',
      'location.hostname.endsWith("github.io")',
      'bogosluzhenie-app.sposob.workers.dev',
      'api.codetabs.com/v1/proxy?quest=',
      'setTimeout(()=>ctl.abort(),12000)',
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
    name: 'close-no-dupes',
    apply: closeNoDupes,
    markers: ['x.querySelector(".modal-fab-close")||'],
  },
  {
    name: 'splash-error',
    apply: splashError,
    markers: ['/*NAV82_SPLASH_ERROR*/'],
  },
  {
    name: 'splash-enhance',
    apply: splashEnhance,
    markers: [
      '/*NAV82_SPLASH_ENHANCE*/',
      '/*NAV82_SPLASH_REORDER*/',
      'Радио «Вера»',
      'Тропари дня',
      'className:"splash-section-btn"',
      'className:"splash-tropary-body",hidden:!trOpen',
      'BgReadingsModal,{data:$,date:e',
      'splash-readings-open',
    ],
  },
  {
    name: 'calendar-icon',
    apply: calendarIcon,
    markers: ['/*NAV82_CALENDAR_ICON*/', 'BgFeastIcon(name)', 'BgGlasDecorate(root)', 'BgGlasCardHtml'],
  },
  {
    name: 'tropary-top',
    apply: troparyTop,
    markers: ['/*NAV82_TROPARY_TOP*/', '.splash-tropary'],
  },
  {
    name: 'qr-links',
    apply: qrLinks,
    // Маркер — начало base64 новой картинке: если замена не прошла, его не будет.
    markers: [APK_QR_MARKER, WEB_QR_MARKER],
  },
  {
    name: 'velikiy-post',
    apply: velikiyPost,
    markers: ['"id":"velikiy-post"', '"vp-kanon"', 'VP_CALENDAR='],
  },
  {
    name: 'chti-fixes',
    apply: chtiFixes,
    markers: [
      '/*NAV82_CHTI_FIXES*/',
      '/*NAV82_CHTI_NOSWIPE*/',
      '__bgSetSt',
      'rule-desk-bottom',
      'bogosluzheniya_rule_order_v2',
      'onPointerDown:i=>n(i,e.id,!1)',
      'G&&(b.kind==="folder"?u(F):I(F))',
      'b==="tropary"?r("Тропарь дня",(e&&e.troparyHtml)',
    ],
  },
  {
    name: 'pascha',
    apply: pascha,
    markers: ['"id":"pascha"', '"pa-calendar"', 'PA_CALENDAR=', 'b==="pascha"?u(b):'],
  },
  {
    name: 'oktoih',
    apply: oktoih,
    markers: ['"id":"oktoih"', '"ok-g1"', '"ok-g8"', 'b==="oktoih"?u(b):', 'const BgOkAudio=', 'ok-g1-tropar.mp3', 'ok-stihira-text'],
  },
  {
    name: 'audio-scroll-sync',
    apply: audioScrollSync,
    markers: ['/*NAV82_AUDIO_SCROLL_SYNC*/', 'BgAudioScrollBind', 'pravilo-fotiy.m4a', 'kanony-all.mp3'],
  },
  {
    name: 'azbyka-empty-fallback',
    apply: azbykaEmptyFallback,
    markers: ['/*NAV82_AZBYKA_EMPTY_FALLBACK*/', 'BgPageEmpty', 'BgShortUrl', 'size=short'],
  },
  {
    name: 'settings-simplify',
    apply: settingsSimplify,
    markers: [
      '/*NAV82_SETTINGS_SIMPLIFY*/',
      'children:"Данные храма"',
      'children:"Данные сохраняются на телефоне и подставляются в текст службы"',
      'font-size-h',
      'Ur=S.useCallback(async(_={auto:!0,days:1,services:Mm.slice(),dates:[]})',
      'Qo=S.useRef(!1);',
    ],
  },
  {
    name: 'splash-services',
    apply: splashServices,
    markers: ['/*NAV82_SPLASH_SERVICES*/', 'BgSplashSvcRow', 'className:"splash-svc"', 'onService:__bgSvc'],
  },
  {
    name: 'splash-saints',
    apply: splashSaints,
    markers: ['/*NAV82_SPLASH_SAINTS*/', 'Святые сегодня', 'bg-saints-rest'],
  },
  {
    name: 'chti-lock',
    apply: chtiLock,
    markers: ['/*NAV82_CHTI_PULL*/', 'BgRuleDefaultOrder.slice()', '__bgDeskPull'],
  },
  {
    name: 'bible-alias',
    apply: bibleAlias,
    markers: ['/*NAV82_BIBLE_ALIAS*/', 'juda:"jude"'],
  },
  {
    name: 'splash-radio-block',
    apply: splashRadioBlock,
    markers: ['/*NAV82_RADIO_BLOCK*/', 'bgRadioFix', 'Аудио радио ВЕРА'],
  },
  {
    name: 'triod-postnaya',
    apply: triodPost,
    markers: ['TRIOD_SVC_IC=', '"id":"vp-t1"', '"id":"vp-t2"', 'BgTriodClean'],
  },
  {
    name: 'triod-tsvetnaya',
    apply: triodTsvet,
    markers: ['"id":"pc-t1"', '"id":"pc-g1"', '"id":"pc-g8"', 'BgTriodNextC', 'triod-c/'],
  },
  {
    name: 'splash-player-inline',
    apply: splashPlayerInline,
    markers: ['/*NAV82_PLAYER_INLINE*/', 'BgGospelPortal', 'bg-radio-player-slot'],
  },
];
