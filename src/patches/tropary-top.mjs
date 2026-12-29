/**
 * Стартовый экран «Календарь»:
 *  - при раскрытии тропаря (клик по стрелочке) открытый блок поднимается
 *    к верхнему краю страницы;
 *  - кнопки-секции «Тропари дня» и «Рядовое чтение» (задача от 28.12.2026)
 *    при раскрытии тоже подтягивают секцию к верхнему краю страницы.
 *  - «Рядовое чтение»: список ссылок грузится по сети уже после клика, поэтому
 *    после первого подтягивания контент дорастает и секция уезжает вниз.
 *    Пока пользователь сам не скроллит (до ~3 с), позицию догоняем повторно.
 *  - Секции «Тропари дня» и «Рядовое чтение» стоят у низа страницы: после них
 *    контента мало, и стандартный скролл не может поднять секцию к верху.
 *    Пока секция открыта, под страницей добавляется распорный отступ ровно
 *    на недостающую высоту (снимается при закрытии секции).
 * Слушаем события на фазе захвата и пересчитываем позицию после отрисовки.
 * Идемпотентен.
 */

const MARKER = '/*NAV82_TROPARY_TOP*/';

const SCRIPT = `${MARKER}
(function(){
  if(window.__bgTroparyTop)return;
  window.__bgTroparyTop=1;
  function spacer(){
    var el=document.getElementById("__bgScrollSpacer");
    if(!el){
      el=document.createElement("div");
      el.id="__bgScrollSpacer";
      el.style.height="0px";
      document.body.appendChild(el);
    }
    return el;
  }
  function toTop(d){
    if(!d)return;
    if(d.tagName==="DETAILS"&&!d.open)return;
    var r=d.getBoundingClientRect();
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    var bar=document.querySelector(".topbar");
    var off=bar?Math.round(bar.getBoundingClientRect().height):0;
    var target=Math.max(0,Math.round(y+r.top-off-10));
    // Секции внизу страницы нельзя доскроллить до верха: после них контента
    // меньше, чем нужно. Пока секция открыта, добавляем под страницей
    // распорный отступ ровно на недостающую высоту (убираем при закрытии).
    var doc=document.documentElement;
    var maxScroll=Math.max(0,doc.scrollHeight-window.innerHeight);
    var need=Math.max(0,target-maxScroll);
    if(need>0){
      var sp=spacer();
      sp.style.height=Math.min(need,3000)+"px";
      maxScroll=Math.max(0,doc.scrollHeight-window.innerHeight);
    }
    var top=Math.min(target,maxScroll);
    try{window.scrollTo({top:top,behavior:"smooth"});}catch(e){window.scrollTo(0,top);}
  }
  function dropSpacer(){
    var el=document.getElementById("__bgScrollSpacer");
    if(el)el.remove();
  }
  document.addEventListener("toggle",function(ev){
    var d=ev.target;
    if(!d||d.tagName!=="DETAILS")return;
    if(!d.closest||!d.closest(".splash-tropary"))return;
    if(!d.open)return;
    requestAnimationFrame(function(){requestAnimationFrame(function(){toTop(d);});});
  },true);
  // Кнопки-секции на «Календаре» («Тропари дня», «Рядовое чтение»):
  // при раскрытии секция подтягивается к верхнему краю страницы.
  document.addEventListener("click",function(ev){
    var b=ev.target.closest&&ev.target.closest(".splash-section-btn");
    if(!b)return;
    var box=b.closest(".splash-tropary")||b.closest(".splash-readings")||b;
    // React обновит aria-expanded после клика — проверяем это в двойном rAF,
    // иначе на момент клика атрибут ещё "false" и подтяжка пропускается.
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      var open=box===b?b.getAttribute("aria-expanded")==="true":!0;
      if(!open){dropSpacer();return;}
      toTop(box);
      // Для «Рядового чтения» контент догружается по сети: пока пользователь
      // не скроллит сам, догоняем позицию по мере роста секции.
      if(!(box.classList&&box.classList.contains("splash-readings")))return;
      var t0=Date.now(),touched=!1,iv=null;
      var stop=function(){
        if(iv){clearInterval(iv);iv=null;}
        window.removeEventListener("wheel",touch,!0);
        window.removeEventListener("touchmove",touch,!0);
      };
      var touch=function(){touched=!0;stop();};
      window.addEventListener("wheel",touch,{capture:!0,passive:!0});
      window.addEventListener("touchmove",touch,{capture:!0,passive:!0});
      iv=setInterval(function(){
        if(!b.isConnected||b.getAttribute("aria-expanded")!=="true"||
           touched||Date.now()-t0>3000){stop();return;}
        toTop(box);
      },350);
    });});
  },true);
})();
`;

export function apply(js) {
  const i = js.indexOf(MARKER);
  if (i >= 0) js = js.slice(0, i);
  return js + SCRIPT;
}
