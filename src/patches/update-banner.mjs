/**
 * NAV82_UPDATE_BANNER — баннер «Доступна версия X».
 *
 * Что было не так:
 *  1. Кнопка «Обновить» всегда вела на GitHub Releases, то есть предлагала
 *     скачать APK даже в веб-версии. Для веба это тупик: пользователь уходил
 *     на сторонний сайт (в РФ он часто недоступен) и возвращался ни с чем.
 *  2. Версия запрашивалась только с raw.githubusercontent.com — единственная
 *     точка отказа, которая к тому же блокируется в России.
 *
 * Что стало:
 *  - в вебе «Обновить» снимает service worker, чистит кэши и перезагружает
 *    страницу с cache-busting параметром — то есть реально обновляет приложение;
 *  - в APK (Capacitor) остаётся ссылка на релиз;
 *  - version.json сначала берётся со своего домена, GitHub — только запасной
 *    вариант.
 */

const START = 'function banner(j){';
const END = '  try{mirror()}';
const MARKER = 'NAV82_UPDATE_BANNER';

const NEW = `/* NAV82_UPDATE_BANNER: «Обновить» обновляет веб-версию, а не ведёт на GitHub */\n  function isNativeApp(){
    try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}
  }
  function hardReload(){
    var go=function(){location.replace(location.pathname+"?_v="+Date.now())};
    try{
      var jobs=[];
      if("serviceWorker" in navigator){
        jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){
          return Promise.all(rs.map(function(r){return r.unregister()}));
        }));
      }
      if(window.caches&&caches.keys){
        jobs.push(caches.keys().then(function(ks){
          return Promise.all(ks.map(function(k){return caches.delete(k)}));
        }));
      }
      if(!jobs.length){go();return}
      Promise.all(jobs).then(go,go);
      setTimeout(go,1500);
    }catch(e){go()}
  }
  function banner(j){
    if(document.getElementById("app-update-banner"))return;
    var d=document.createElement("div");d.id="app-update-banner";
    d.style.cssText="position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#1f2937;color:#f8fafc;border-radius:12px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.45);font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:flex;gap:10px;align-items:center";
    var t=document.createElement("div");t.style.cssText="flex:1";
    t.textContent="Доступна версия "+j.version+(j.notes?" — "+j.notes:"");
    d.appendChild(t);
    var btnStyle="background:#f59e0b;color:#111827;border:0;border-radius:8px;padding:8px 12px;font-weight:600;font-size:14px;cursor:pointer;white-space:nowrap;text-decoration:none";
    if(isNativeApp()&&j.url){
      var a=document.createElement("a");a.href=j.url;a.target="_blank";a.rel="noopener";
      a.textContent="Обновить";a.style.cssText=btnStyle;
      d.appendChild(a);
    }else{
      var b=document.createElement("button");b.type="button";b.textContent="Обновить";
      b.style.cssText=btnStyle;
      b.onclick=function(){
        b.disabled=true;b.textContent="Обновляем…";
        try{localStorage.removeItem("bogosluzheniya_update_dismissed")}catch(e){}
        hardReload();
      };
      d.appendChild(b);
    }
    var x=document.createElement("button");x.type="button";x.textContent="\\u00d7";x.setAttribute("aria-label","Закрыть");
    x.style.cssText="background:transparent;border:0;color:#94a3b8;font-size:22px;line-height:1;padding:2px 6px;cursor:pointer";
    x.onclick=function(){try{localStorage.setItem("bogosluzheniya_update_dismissed",j.version)}catch(e){}d.remove()};
    d.appendChild(x);
    document.body.appendChild(d);
  }
  async function fetchVersion(){
    // В вебе берём version.json со своего домена: быстро и не зависит от
    // доступности GitHub. В APK локальный файл бесполезен (он всегда равен
    // установленной версии), поэтому там сразу идём в сеть.
    var urls=[];
    if(!isNativeApp())urls.push("version.json?ts="+Date.now());
    urls.push("https://raw.githubusercontent.com/sposob-coder/bogosluzhenie-segodnya/main/version.json?ts="+Date.now());
    for(var i=0;i<urls.length;i++){
      try{
        var r=await fetch(urls[i],{cache:"no-store"});
        if(!r.ok)continue;
        var j=JSON.parse(await r.text());
        if(j&&j.version)return j;
      }catch(e){}
    }
    return null;
  }
  async function check(){
    try{
      var j=await fetchVersion();
      if(!j)return;
      if(vcmp(j.version,APP_VERSION)<=0)return;
      try{if(localStorage.getItem("bogosluzheniya_update_dismissed")===j.version)return}catch(e){}
      banner(j);
    }catch(e){}
  }
  `;

export function apply(js) {
  if (js.includes(MARKER)) return js;
  const i = js.indexOf(START);
  if (i === -1) return js;
  const k = js.indexOf(END, i);
  if (k === -1) return js;
  return js.slice(0, i) + NEW + js.slice(k);
}
