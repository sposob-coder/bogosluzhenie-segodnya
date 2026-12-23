/**
 * «Тропари дня» на стартовом экране «Календарь»:
 * при раскрытии тропаря (клик по стрелочке) открытый блок поднимается
 * к верхнему краю страницы. Слушаем событие toggle (не всплывает — ловим
 * на фазе захвата) и пересчитываем позицию после отрисовки.
 * Идемпотентен.
 */

const MARKER = '/*NAV82_TROPARY_TOP*/';

const SCRIPT = `${MARKER}
(function(){
  if(window.__bgTroparyTop)return;
  window.__bgTroparyTop=1;
  function toTop(d){
    if(!d||!d.open)return;
    var r=d.getBoundingClientRect();
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    var bar=document.querySelector(".topbar");
    var off=bar?Math.round(bar.getBoundingClientRect().height):0;
    var top=Math.max(0,Math.round(y+r.top-off-10));
    try{window.scrollTo({top:top,behavior:"smooth"});}catch(e){window.scrollTo(0,top);}
  }
  document.addEventListener("toggle",function(ev){
    var d=ev.target;
    if(!d||d.tagName!=="DETAILS")return;
    if(!d.closest||!d.closest(".splash-tropary"))return;
    if(!d.open)return;
    requestAnimationFrame(function(){requestAnimationFrame(function(){toTop(d);});});
  },true);
})();
`;

export function apply(js) {
  const i = js.indexOf(MARKER);
  if (i >= 0) js = js.slice(0, i);
  return js + SCRIPT;
}
