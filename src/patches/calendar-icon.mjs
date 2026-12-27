/**
 * Украшения календаря на стартовом экране (.splash-calendar-body) и в виджете
 * «Православный календарь» (.calendar-body):
 * 1) если в конце списка святых есть празднование иконы Богородицы
 *    («иконы Богородицы „Нечаянная Радость“»), под этой строкой показываем
 *    изображение иконы. Образы берутся из каталога https://pravicon.com/b
 *    (словарь calendar-icons-data.mjs: по одному образу на икону, первый в
 *    каталоге). Если в словаре названия нет — пробуем API ru.wikipedia.org.
 * 2) над строкой «Глас N, …» показываем значок этого гласа (1–8) из «Октоиха».
 * Идемпотентен.
 */

import { ICONS } from './calendar-icons-data.mjs';
import { glasIcon } from './oktoih.mjs';

const MARKER = '/*NAV82_CALENDAR_ICON*/';
const EM_START = 'function Em({';
const EM_BODY = 'onAudioClose:d}){';
const OLD_HOOK = 'S.useEffect(()=>{const box=document.querySelector(".splash-calendar-body")';
const NEW_HOOK = 'S.useEffect(()=>{BgFeastDecorate()},[e]);';

const HELPER = `${MARKER}
const BgFeastIconCache={};
const BgFeastIconDict=${JSON.stringify(ICONS)};
function BgFeastIconNorm(s){
  return String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")
    .toLowerCase().replace(/ё/g,"е")
    .replace(/\\([^)]*\\)/g," ")
    .replace(/[«»"'\\\`]/g," ")
    .replace(/[^а-яa-z0-9\\s-]/g," ")
    .replace(/\\s+/g," ").trim();
}
function BgFeastIconLookup(name){
  const q=BgFeastIconNorm(name);
  if(!q)return"";
  if(BgFeastIconDict[q])return BgFeastIconDict[q];
  let best="",bl=1e9;
  for(const k in BgFeastIconDict){
    if(k.indexOf(q)>=0||q.indexOf(k)>=0){
      if(k.length<bl){bl=k.length;best=k;}
    }
  }
  return best?BgFeastIconDict[best]:"";
}
async function BgFeastIcon(name){
  const k=BgFeastIconNorm(name);
  if(!k)return"";
  if(BgFeastIconCache[k])return BgFeastIconCache[k];
  const hit=BgFeastIconLookup(name);
  if(hit)return BgFeastIconCache[k]=hit;
  try{
    const u="https://ru.wikipedia.org/w/api.php?action=query&titles="+encodeURIComponent(name)+
      "&prop=pageimages&piprop=original&format=json&origin=*";
    const r=await fetch(u);
    const j=await r.json();
    const p=Object.values((j&&j.query&&j.query.pages)||{})[0];
    const src=p&&p.original&&p.original.source||"";
    return BgFeastIconCache[k]=src;
  }catch(e){return BgFeastIconCache[k]=""}
}
function BgFeastZoom(url){
  let box=document.querySelector(".feast-lightbox");
  if(box)box.remove();
  box=document.createElement("div");
  box.className="feast-lightbox";
  const im=document.createElement("img");
  // в лайтбокс — полное изображение, а не миниатюру из каталога
  im.src=url.replace(/_t\\.(jpg|jpeg|png|webp)$/i,".$1");im.alt="";
  box.appendChild(im);
  box.onclick=function(){box.remove();document.removeEventListener("keydown",onKey)};
  function onKey(e){if(e.key==="Escape"){box.remove();document.removeEventListener("keydown",onKey)}}
  document.addEventListener("keydown",onKey);
  document.body.appendChild(box);
}
function BgFeastFixCase(root){
  // «иконы Богородицы …» -> «Икона Богородицы …» (только в текстовых узлах,
  // чтобы не потерять ссылки и разметку внутри строки)
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  let t;
  while((t=w.nextNode())){
    if(!/^\\s*икон[аы](?=\\s|$)/i.test(t.nodeValue))continue;
    const par=t.parentElement;
    const full=((par&&par.textContent)||"").replace(/\\s+/g," ").trim();
    if(!/^икон[аы]\\s+Богородицы/i.test(full))continue;
    t.nodeValue=t.nodeValue.replace(/^(\\s*)икон[аы]/i,"$1Икона");
  }
}
const BgGlasIcons=${JSON.stringify(Array.from({length:9},(_,i)=>i?glasIcon(i):''))};
function BgGlasDecorate(root){
  const ps=root.querySelectorAll("p");
  for(const p of ps){
    if(p.dataset.bgGlas)continue;
    const txt=(p.textContent||"").replace(/\\s+/g," ").trim();
    const m=txt.match(/^Глас\\s+([1-8])(?:\\D|$)/i);
    if(!m)continue;
    const n=+m[1];
    p.dataset.bgGlas=String(n);
    const box=document.createElement("div");
    box.className="bg-glas-icon";
    box.innerHTML=BgGlasIcons[n];
    p.insertAdjacentElement("beforebegin",box);
  }
}
function BgFeastDecorate(){
  const roots=document.querySelectorAll(".splash-calendar-body,.calendar-body");
  for(const root of roots){
    BgFeastFixCase(root);
    BgGlasDecorate(root);
    const spans=root.querySelectorAll("span");
    for(const sp of spans){
      if(sp.dataset.feastIcon)continue;
      const txt=(sp.textContent||"").replace(/\\s+/g," ").trim();
      const m=txt.match(/^икон[аы]?\\s+Богородицы\\s+(.+)$/i);
      if(!m)continue;
      sp.dataset.feastIcon="1";
      let name=m[1].trim();
      const q=name.match(/[«"]([^»"]+)[»"]/);
      if(q)name=q[1].trim();
      name=name.replace(/[.;,]+$/,"").trim();
      if(!name)continue;
      BgFeastIcon(name).then(url=>{
        if(!url)return;
        const anchor=sp.nextElementSibling&&sp.nextElementSibling.tagName==="A"?sp.nextElementSibling:sp;
        const img=document.createElement("img");
        img.className="feast-icon";img.src=url;
        img.alt="Икона Богородицы "+name;img.loading="lazy";
        img.onerror=function(){this.remove()};
        img.onclick=function(){BgFeastZoom(url)};
        anchor.insertAdjacentElement("afterend",img);
      }).catch(()=>{});
    }
  }
}
if(!window.__bgFeastObs){
  window.__bgFeastObs=1;
  try{
    let t=0;
    const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(BgFeastDecorate,80)});
    const start=()=>mo.observe(document.body,{childList:true,subtree:true});
    if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
  }catch(e){}
}
`;

export function apply(js) {
  let out = js;

  // 1. Убрать прежний helper (если он уже встроен) — до function Em({
  const mi = out.indexOf(MARKER);
  if (mi >= 0) {
    const em = out.indexOf(EM_START, mi);
    if (em < 0) throw new Error('[calendar-icon] не найден компонент Em');
    out = out.slice(0, mi) + out.slice(em);
  }

  // 2. Вставить helper перед function Em({
  const em2 = out.indexOf(EM_START);
  if (em2 < 0) throw new Error('[calendar-icon] не найден компонент Em');
  out = out.slice(0, em2) + HELPER + out.slice(em2);

  // 3. Заменить/добавить хук в Em
  const oldHookStart = out.indexOf(OLD_HOOK);
  if (oldHookStart >= 0) {
    const oldHookEnd = out.indexOf('},[e]);', oldHookStart);
    if (oldHookEnd < 0) throw new Error('[calendar-icon] не найден конец прежнего хука');
    out = out.slice(0, oldHookStart) + NEW_HOOK + out.slice(oldHookEnd + '},[e]);'.length);
  } else {
    const body = out.indexOf(EM_BODY);
    if (body < 0) throw new Error('[calendar-icon] не найдено тело Em');
    const at = body + EM_BODY.length;
    out = out.slice(0, at) + NEW_HOOK + out.slice(at);
  }
  return out;
}
