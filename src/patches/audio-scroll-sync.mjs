/**
 * Синхронная прокрутка текста под аудио:
 *  - «Последование ко Св. Причащению» (/assets/pravilo-fotiy.m4a, ~30 мин 47 с)
 *    с задержкой 6 секунд после включения аудио;
 *  - «Три канона совмещенные» (/assets/audio/kanony-all.mp3) без задержки.
 *
 * Позиция текста (scrollTop контейнера .modal-body) соответствует доле
 * прослушанного времени после задержки. Пока не прошло delay секунд, текст
 * остаётся в самом начале; затем проезжает с начала до конца до окончания
 * записи; на паузе остаётся на месте; при перемотке сразу переходит в
 * синхронное место.
 * Идемпотентен (dataset.bgScrollSync + window.__bgAudioScrollSync).
 */

const MARKER = '/*NAV82_AUDIO_SCROLL_SYNC*/';
const ANCHOR = 'function BgAudioPlayer({';

const HELPER = `${MARKER}
(function(){
  var SYNC_RULES=[
    {file:"pravilo-fotiy.m4a",delay:6},
    {file:"kanony-all.mp3",delay:0}
  ];
  function BgAudioScrollBind(){
    for(const panel of document.querySelectorAll(".content-panel")){
      const audio=panel.querySelector('audio[src*="pravilo-fotiy.m4a"],audio[src*="kanony-all.mp3"]');
      const body=panel.querySelector(".modal-body");
      const src=audio?String(audio.getAttribute("src")||""):"";
      const rule=SYNC_RULES.find(r=>src.indexOf(r.file)>=0);
      if(!audio||!body||!rule||audio.dataset.bgScrollSync)continue;
      audio.dataset.bgScrollSync="1";
      const delay=rule.delay;
      const sync=()=>{
        const d=audio.duration;
        if(!isFinite(d)||d<=delay)return;
        const max=body.scrollHeight-body.clientHeight;
        if(max<=0)return;
        const p=Math.max(0,Math.min(1,(audio.currentTime-delay)/(d-delay)));
        const top=p*max;
        if(Math.abs(body.scrollTop-top)>1){
          // CSS задаёт scroll-behavior:smooth!important — при синхронизации
          // плавная анимация отстаёт от аудио (особенно при перемотке и 16x).
          try{body.scrollTo({top,behavior:"instant"})}catch(e){body.scrollTop=top}
        }
      };
      for(const ev of ["loadedmetadata","durationchange","timeupdate","play","playing","pause","seeking","seeked","ratechange","ended"])audio.addEventListener(ev,sync);
      // timeupdate приходит не чаще ~4 раз в секунду и на слабом CPU может
      // запаздывать; пока аудио играет, синхронизируем по кадрам.
      const tick=()=>{
        if(!audio.paused&&!audio.ended)sync();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      try{
        const ro=new ResizeObserver(sync);
        ro.observe(body);
        if(body.firstElementChild)ro.observe(body.firstElementChild);
      }catch(e){}
      (window.__bgAudioScrollSyncFns=window.__bgAudioScrollSyncFns||[]).push(sync);
      sync();
    }
  }
  if(!window.__bgAudioScrollSync){
    window.__bgAudioScrollSync=1;
    try{
      let t=0;
      const mo=new MutationObserver(()=>{
        clearTimeout(t);
        t=setTimeout(()=>{
          BgAudioScrollBind();
          for(const f of window.__bgAudioScrollSyncFns||[])f();
        },60);
      });
      const start=()=>mo.observe(document.body,{childList:true,subtree:true});
      if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
    }catch(e){}
  }
})();
`;

export function apply(js) {
  if (js.includes(MARKER)) return js;
  const at = js.indexOf(ANCHOR);
  if (at < 0) throw new Error('[audio-scroll-sync] не найден BgAudioPlayer');
  return js.slice(0, at) + HELPER + js.slice(at);
}
