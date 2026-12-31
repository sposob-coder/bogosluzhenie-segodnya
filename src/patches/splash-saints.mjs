/**
 * «Календарь»: святые дня без службы — под кнопкой «Святые сегодня»
 * (задача от 30.12.2026, уточнение пользователя).
 *
 * Критерий «есть служба» — не иконка знака azbyka (она бывает и без текста
 * службы, например у свт. Модеста), а выбранные события дня: <option
 * selected> в select'ах #bg_worships_mainEvent и #bg_worships_secondEvent
 * страницы azbyka. Святые, чьи имена совпадают с выбранными событиями,
 * остаются на виду как есть. Остальные убираются под кнопку-секцию
 * «Святые сегодня» в стиле .splash-section-btn («Тропари дня»,
 * «Рядовое чтение», «Глас недели N»): кнопка стоит на месте первого
 * убранного святого, раскрывается прямо на странице и сворачивает список.
 *
 * Важно: абзац календаря может содержать сразу нескольких святых
 * («<img знак> <span>имя</span> <a Житие>. <img знак> <span>имя</span> …»),
 * поэтому переносим не абзац целиком, а отдельные записи святого — иначе
 * вместе со святым без службы исчез бы и святой со службой из того же абзаца.
 *
 * Список событий берётся из уже отрисованного DOM (pm() сохраняет select'ы
 * в contentHtml). Если событий нет (данные ещё не загружены) — ничего не
 * сворачиваем; MutationObserver перепроверит после отрисовки.
 *
 * Идемпотентен.
 */

const MARKER = '/*NAV82_SPLASH_SAINTS*/';

const SCRIPT = `${MARKER}
(function(){
  if(window.__bgSplashSaints)return;
  window.__bgSplashSaints=1;

  // Нормализация имени: убираем ударения, регистр, пунктуацию и скобочный
  // мусор, чтобы «прор. Дании́ла (VI-V вв. до Р. Х.)» совпадало с
  // «Пророк Даниил» из option.
  function norm(s){
    return String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")
      .toLowerCase().replace(/ё/g,"е")
      .replace(/\\([^)]*\\)/g," ")
      .replace(/[^а-яa-z0-9\\s-]/g," ")
      .replace(/\\s+/g," ").trim();
  }
  // Абзац со святыми дня: в нём есть ссылка «Житие» на якорь #bg_desc_text.
  // Внимание: Ql() переписывает href в абсолютный URL, поэтому сравниваем
  // якорь в конце, а не всё значение атрибута.
  function isLifeLink(a){
    var h=(a.getAttribute&&a.getAttribute("href"))||"";
    return /#bg_desc_text$/.test(h);
  }
  function saintParas(root){
    var ps=root.querySelectorAll("p"),out=[];
    for(var i=0;i<ps.length;i++){
      var p=ps[i];
      if(p.dataset.bgSaints)continue;
      var as=p.querySelectorAll("a"),found=false;
      for(var j=0;j<as.length;j++){if(isLifeLink(as[j])){found=true;break}}
      if(!found)continue;
      out.push(p);
    }
    return out;
  }
  // Разбиение абзаца на записи отдельных святых. Запись = необязательная
  // иконка служебности (<img> — прямой ребёнок p), <span> с именем,
  // необязательная ссылка «Житие» и завершающий текст ". ".
  function splitEntries(p){
    var out=[],cur=[],hasSpan=false;
    var nodes=p.childNodes;
    for(var i=0;i<nodes.length;i++){
      var n=nodes[i],tag=n.nodeName;
      if((tag==="IMG"||tag==="SPAN")&&hasSpan){out.push(cur);cur=[];hasSpan=false}
      cur.push(n);
      if(tag==="SPAN")hasSpan=true;
      if(n.nodeType===3&&/^\\.\\s*$/.test(n.nodeValue||"")){
        out.push(cur);cur=[];hasSpan=false;
      }
    }
    if(cur.length)out.push(cur);
    return out.filter(function(e){
      for(var k=0;k<e.length;k++)if(e[k].nodeName==="SPAN")return true;
      return false;
    });
  }
  function entryName(entry){
    var s="";
    for(var i=0;i<entry.length;i++)if(entry[i].nodeName==="SPAN")s+=" "+(entry[i].textContent||"");
    return s;
  }
  // Выбранные события дня из панели «События дня» (select.control-select
  // .event-select, рендерится в окне «Последование богослужения» из
  // mainEvents/secondEvents). На стартовом экране панели нет — тогда
  // подгружаем страницу дня сами и читаем select'ы azbyka из её HTML.
  function eventsFromDom(){
    var names=[];
    var sels=document.querySelectorAll(
      ".event-select,#bg_worships_mainEvent,#bg_worships_secondEvent");
    for(var i=0;i<sels.length;i++){
      var opts=sels[i].querySelectorAll("option[selected]");
      if(!opts.length)opts=sels[i].querySelectorAll("option");
      for(var j=0;j<opts.length;j++){
        var t=(opts[j].textContent||"").replace(/\\s+/g," ").trim();
        if(t&&t!=="-")names.push(norm(t));
      }
    }
    return names;
  }
  var fetched={};
  // Источники страницы дня — тем же способом, что и у самого приложения
  // (см. web-proxy-fallback): в APK запросы идут через встроенный HTTP
  // (CapacitorHttp, без CORS-ограничений) на абсолютный адрес azbyka.ru;
  // в вебе — относительный путь через прокси сервера; затем worker и
  // запасные CORS-прокси. Источник считается удачным, только если в HTML
  // нашлись select'ы событий дня — иначе пробуем следующий.
  function capGet(url){
    try{
      var C=window.Capacitor;
      if(C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.CapacitorHttp){
        return C.Plugins.CapacitorHttp.get({url:url,responseType:"text",headers:{"Accept-Language":"ru-RU,ru;q=0.9",Accept:"text/html"}}).then(function(n){
          if(n&&n.status>=200&&n.status<300)return typeof n.data==="string"?n.data:JSON.stringify(n.data);
          throw new Error("HTTP "+(n&&n.status));
        });
      }
    }catch(_){}
    return null;
  }
  function parseEvents(h){
    try{
      var doc=new DOMParser().parseFromString(h,"text/html");
      var sels=doc.querySelectorAll("#bg_worships_mainEvent,#bg_worships_secondEvent");
      if(!sels.length)return null;
      var names=[];
      for(var i=0;i<sels.length;i++){
        var opts=sels[i].querySelectorAll("option");
        for(var j=0;j<opts.length;j++){
          var t=(opts[j].textContent||"").replace(/\\s+/g," ").trim();
          // «-» и «Храм …» — не имена святых, службу не заменяют
          if(t&&t!=="-"&&!/^Храм\\s/i.test(t))names.push(norm(t));
        }
        var tt=(sels[i].getAttribute("title")||"").replace(/^[^\\n]*\\n/,"").replace(/\\s+/g," ").trim();
        if(tt&&tt!=="-"&&!/^Храм\\s/i.test(tt))names.push(norm(tt));
      }
      return names;
    }catch(_){return null}
  }
  function fetchEvents(dateIso){
    if(fetched[dateIso])return;
    fetched[dateIso]={pending:true,names:[]};
    var q="?date="+encodeURIComponent(dateIso)+"&worship=vespers";
    var abs="https://azbyka.ru/worships/"+q;
    var done=function(names){fetched[dateIso]={pending:false,names:names||[]};schedule()};
    var sources=[];
    var cap=capGet(abs);
    if(cap)sources.push(cap);
    sources.push(fetch("/azbyka/worships/"+q,{headers:{Accept:"text/html"}}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.text();
    }));
    sources.push(fetch("https://bogosluzhenie-app.sposob.workers.dev/azbyka/worships/"+q,{headers:{Accept:"text/html"}}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.text();
    }));
    sources.push(fetch("https://api.allorigins.win/raw?url="+encodeURIComponent(abs),{headers:{Accept:"text/html"}}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.text();
    }));
    sources.push(fetch("https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(abs),{headers:{Accept:"text/html"}}).then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.text();
    }));
    (function next(i){
      if(i>=sources.length){done([]);return}
      sources[i].then(function(h){
        var names=parseEvents(h);
        if(names&&names.length)done(names);else next(i+1);
      }).catch(function(){next(i+1)});
    })(0);
  }
  function currentIso(){
    var inp=document.querySelector('input[type="date"]');
    var v=inp&&inp.value||"";
    return /^\\d{4}-\\d{2}-\\d{2}$/.test(v)?v:"";
  }
  function selectedEvents(){
    var fromDom=eventsFromDom();
    if(fromDom.length)return fromDom;
    var iso=currentIso();
    if(!iso)return[];
    fetchEvents(iso);
    var f=fetched[iso];
    return f&&!f.pending?f.names:[];
  }
  // Запись «про кого-то со службой», если нормализованное имя записи
  // содержит имя любого выбранного события или его начало. Имена в option
  // и в списке могут отличаться хвостом и обрезаться «...»
  // («...Никострата казнохранитель...»), поэтому сравниваем префиксы:
  // первые 3–6 слов события (без учёта «...»).
  function hasServiceEvent(name,names){
    var t=norm(name);
    if(!t)return false;
    for(var i=0;i<names.length;i++){
      var n=names[i].replace(/\\.{3}|…/g," ").replace(/\\s+/g," ").trim();
      if(!n)continue;
      if(t.indexOf(n)>=0)return true;
      var words=n.split(" ");
      for(var w=6;w>=3;w--){
        if(words.length<w)continue;
        var pre=words.slice(0,w).join(" ");
        if(pre.length>=20&&t.indexOf(pre)>=0)return true;
      }
    }
    return false;
  }
  function build(root){
    var names=selectedEvents();
    if(!names.length)return; // события ещё не отрисованы — ждём
    var paras=saintParas(root);
    if(!paras.length)return;

    var wrap=null,body=null,moved=0;
    for(var i=0;i<paras.length;i++){
      var p=paras[i];
      var entries=splitEntries(p);
      var hide=[],any=false;
      for(var k=0;k<entries.length;k++){
        hide.push(!hasServiceEvent(entryName(entries[k]),names));
        if(hide[k])any=true;
      }
      if(!any)continue;
      if(!wrap){
        wrap=document.createElement("div");
        wrap.className="bg-saints-rest";
        var btn=document.createElement("button");
        btn.type="button";
        btn.className="splash-section-btn bg-saints-btn";
        btn.setAttribute("aria-expanded","false");
        btn.setAttribute("aria-label","Показать святых дня без службы в Последовании");
        btn.textContent="Святые сегодня";
        body=document.createElement("div");
        body.className="bg-saints-body";
        body.hidden=true;
        wrap.appendChild(btn);
        wrap.appendChild(body);
        btn.onclick=function(){
          var open=body.hidden;
          body.hidden=!open;
          btn.setAttribute("aria-expanded",open?"true":"false");
        };
      }
      // Собираем новый порядок узлов вместо абзаца: оставшиеся на виду
      // записи — в p, первая убранная запись — на месте кнопки, убранные
      // записи — в p внутри раскрываемого тела кнопки.
      var frag=document.createDocumentFragment();
      var keepP=null,restP=null;
      for(var k=0;k<entries.length;k++){
        if(hide[k]){
          if(keepP){frag.appendChild(keepP);keepP=null}
          if(!wrap.parentNode)frag.appendChild(wrap);
          if(!restP){
            restP=document.createElement("p");
            restP.dataset.bgSaints="1";
            body.appendChild(restP);
          }
          for(var j=0;j<entries[k].length;j++)restP.appendChild(entries[k][j]);
          moved++;
        }else{
          restP=null;
          if(!keepP){keepP=document.createElement("p");frag.appendChild(keepP)}
          for(var j=0;j<entries[k].length;j++)keepP.appendChild(entries[k][j]);
        }
      }
      p.parentNode.replaceChild(frag,p);
    }
    return moved>0;
  }
  function run(){
    var roots=document.querySelectorAll(".splash-calendar-body");
    for(var i=0;i<roots.length;i++){
      var root=roots[i];
      if(root.querySelector(".bg-saints-rest"))continue;
      build(root);
    }
  }
  function schedule(){
    clearTimeout(schedule.t);
    schedule.t=setTimeout(run,150);
  }
  try{
    var mo=new MutationObserver(schedule);
    var start=function(){mo.observe(document.body,{childList:true,subtree:true})};
    if(document.body)start();
    else document.addEventListener("DOMContentLoaded",start);
  }catch(e){}
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",schedule);
  }else{
    schedule();
  }
  // Данные календаря приходят по сети: перепроверяем в первые секунды,
  // пока секция не появилась.
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(document.querySelector(".bg-saints-rest")||tries>150){clearInterval(iv);return}
    run();
  },400);
})();
`;

export function apply(js) {
  const i = js.indexOf(MARKER);
  if (i >= 0) js = js.slice(0, i);
  return js + SCRIPT;
}
