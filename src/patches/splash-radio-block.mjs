/**
 * Рамка и позиция блока радио на «Календаре» (задача от 31.12.2026).
 *
 * Блок «Радио "Вера"» (заголовок + кнопки «Календарь дня», «Евангелие дня»,
 * «Апостольские чтения») обводится рамкой сине-голубого цвета #40D2FB
 * (как радио-акцент форка) с закруглёнными углами, заголовок меняется
 * на «Аудио радио ВЕРА», и весь блок поднимается на страницу:
 * после списка святых дня, перед кнопкой «Глас недели…».
 *
 * Реализация: React-узлы подвала НЕ переносятся — их перерисовка ломает
 * копии. Вместо этого фиксер создаёт свой блок .bg-radio-block внутри
 * .splash-calendar-body (перед .bg-glas-btn) со своим заголовком и
 * КОПИЯМИ кнопок, которые программно нажимают оригиналы. Оригиналы
 * остаются в подвале, но скрываются CSS-ом (.gospel-dock > ...).
 * При перерендере React копии синхронизируются по тексту кнопок.
 * Идемпотентен.
 */

const MARKER = '/*NAV82_RADIO_BLOCK*/';

const SCRIPT = `
/*NAV82_RADIO_BLOCK*/
(function(){
  "use strict";
  var TITLE='Аудио радио ВЕРА';
  function bgRadioFix(){
    var body=document.querySelector(".splash-calendar-body");
    if(!body) return false;
    var glas=body.querySelector(".bg-glas-btn");
    if(!glas) return false;
    var cap=document.querySelector(".gospel-caption");
    var act=document.querySelector(".gospel-actions");
    if(!cap||!act) return false;
    var block=body.querySelector(".bg-radio-block");
    if(!block){
      block=document.createElement("div");
      block.className="bg-radio-block";
      var h=document.createElement("p");
      h.className="gospel-caption bg-radio-caption";
      h.textContent=TITLE;
      var a=document.createElement("div");
      a.className="gospel-actions bg-radio-actions";
      block.appendChild(h);
      block.appendChild(a);
      body.insertBefore(block,glas);
    }
    // копии кнопок: синхронизируем с оригиналами (React может их пересоздать)
    var a=block.querySelector(".bg-radio-actions");
    var orig=act.querySelectorAll(":scope > .gospel-btn");
    var clones=a.querySelectorAll(":scope > .gospel-btn");
    var need=orig.length!==clones.length;
    if(!need){
      for(var i=0;i<orig.length;i++){
        if(orig[i].textContent!==clones[i].textContent){need=true;break}
      }
    }
    if(need){
      a.innerHTML="";
      for(var i=0;i<orig.length;i++){
        (function(n){
          var cl=orig[n].cloneNode(true);
          cl.addEventListener("click",function(){
            var live=document.querySelector(".gospel-dock .gospel-actions .gospel-btn:nth-child("+(n+1)+")");
            if(live)live.click();
          });
          a.appendChild(cl);
        })(i);
      }
    }
    return true;
  }
  function schedule(){
    try{
      var mo=new MutationObserver(function(){try{bgRadioFix()}catch(e){}});
      mo.observe(document.body,{childList:true,subtree:true});
    }catch(e){}
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var ok=false;
      try{ok=bgRadioFix()}catch(e){}
      if(ok&&tries>60)clearInterval(iv);
      if(tries>200)clearInterval(iv);
    },400);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",schedule);
  else schedule();
})();
`;

export function apply(js) {
  if (js.includes(MARKER)) return js;
  return js + SCRIPT;
}
