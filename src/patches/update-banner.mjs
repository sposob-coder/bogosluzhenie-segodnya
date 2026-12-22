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
 *  - в APK (Capacitor) «Обновить» открывает APK внешним браузером:
 *    обычный <a href> перехватывается глобальным обработчиком ссылок
 *    и уходит в окно чтения с Азбуки (отсюда HTTP 404);
 *  - version.json сначала берётся со своего домена, GitHub — только запасной
 *    вариант.
 */

const START = 'function banner(j){';
const END = '  try{mirror()}';
const MARKER = 'NAV82_UPDATE_BANNER';

// Самоисцеление уже собранного бандла: ссылка <a> заменяется кнопкой.
const OLD_NATIVE =
  '    if(isNativeApp()&&j.url){\n' +
  '      var a=document.createElement("a");a.href=j.url;a.target="_blank";a.rel="noopener";\n' +
  '      a.textContent="Обновить";a.style.cssText=btnStyle;\n' +
  '      d.appendChild(a);\n' +
  '    }else{';
const NEW_NATIVE =
  '    if(isNativeApp()&&j.url){\n' +
  '      var a=document.createElement("button");a.type="button";\n' +
  '      a.textContent="Обновить";a.style.cssText=btnStyle;\n' +
  '      a.onclick=function(){\n' +
  '        try{\n' +
  '          var w=window.open(j.url,"_blank","noopener,noreferrer");\n' +
  '          if(!w&&j.url)location.href=j.url;\n' +
  '        }catch(e){try{location.href=j.url}catch(e2){}}\n' +
  '      };\n' +
  '      d.appendChild(a);\n' +
  '    }else{';

const NEW = `/* NAV82_UPDATE_BANNER: «Обновить» обновляет веб-версию, а не ведёт на GitHub */\n  function isNativeApp(){
    try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}
  }
  function hardReload(){
    var done=false;
    var go=function(){
      if(done)return; done=true;
      try{location.replace(location.pathname+location.search+(location.search?"&":"?")+"_v="+Date.now()+location.hash)}catch(e){location.reload()}
    };
    try{
      window.__bgHardReloading=true;
      var jobs=[];
      if("serviceWorker" in navigator){
        jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){
          return Promise.all(rs.map(function(r){return r.unregister()}));
        }).catch(function(){}));
      }
      if(window.caches&&caches.keys){
        jobs.push(caches.keys().then(function(ks){
          return Promise.all(ks.map(function(k){return caches.delete(k)}));
        }).catch(function(){}));
      }
      Promise.race([
        Promise.all(jobs).catch(function(){}),
        new Promise(function(res){setTimeout(res,2500)})
      ]).then(go,go);
      setTimeout(go,3000);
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
      var a=document.createElement("button");a.type="button";
      a.textContent="Обновить";a.style.cssText=btnStyle;
      a.onclick=function(){
        var w=null;
        try{w=window.open(j.url,"_system")}catch(e){}
        if(!w){try{w=window.open(j.url,"_blank","noopener,noreferrer")}catch(e){}}
        if(!w&&j.url){try{location.href=j.url}catch(e){}}
      };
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

const OLD_HARD = "  function hardReload(){\n    var go=function(){location.replace(location.pathname+\"?_v=\"+Date.now())};\n    try{\n      var jobs=[];\n      if(\"serviceWorker\" in navigator){\n        jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){\n          return Promise.all(rs.map(function(r){return r.unregister()}));\n        }));\n      }\n      if(window.caches&&caches.keys){\n        jobs.push(caches.keys().then(function(ks){\n          return Promise.all(ks.map(function(k){return caches.delete(k)}));\n        }));\n      }\n      if(!jobs.length){go();return}\n      Promise.all(jobs).then(go,go);\n      setTimeout(go,1500);\n    }catch(e){go()}\n  }";
const FIXED_HARD = "  function hardReload(){\n    var done=false;\n    var go=function(){\n      if(done)return; done=true;\n      try{location.replace(location.pathname+location.search+(location.search?\"&\":\"?\")+\"_v=\"+Date.now()+location.hash)}catch(e){location.reload()}\n    };\n    try{\n      window.__bgHardReloading=true;\n      var jobs=[];\n      if(\"serviceWorker\" in navigator){\n        jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){\n          return Promise.all(rs.map(function(r){return r.unregister()}));\n        }).catch(function(){}));\n      }\n      if(window.caches&&caches.keys){\n        jobs.push(caches.keys().then(function(ks){\n          return Promise.all(ks.map(function(k){return caches.delete(k)}));\n        }).catch(function(){}));\n      }\n      Promise.race([\n        Promise.all(jobs).catch(function(){}),\n        new Promise(function(res){setTimeout(res,2500)})\n      ]).then(go,go);\n      setTimeout(go,3000);\n    }catch(e){go()}\n  }";

const OLD_OPEN_RE =
  /var w=window\.open\(j\.url,"_blank","noopener,noreferrer"\);[\s\S]*?if\(!w&&j\.url\)location\.href=j\.url;/;
const NEW_OPEN =
  'var w=null;\n' +
  '        try{w=window.open(j.url,"_system")}catch(e){}\n' +
  '        if(!w){try{w=window.open(j.url,"_blank","noopener,noreferrer")}catch(e){}}\n' +
  '        if(!w&&j.url){try{location.href=j.url}catch(e){}}';

/** Для Android Capacitor внешний браузер открывается через "_system". */
function upgradeOpen(js) {
  if (js.includes('window.open(j.url,"_system")')) return js;
  return js.replace(OLD_OPEN_RE, NEW_OPEN);
}

export function apply(js) {
  if (js.includes(MARKER)) {
    // Upgrade previously-patched bundle: fix double-reload/crash on update.
    let out = js;
    if (out.includes(OLD_HARD)) out = out.replace(OLD_HARD, FIXED_HARD);
    // also try CRLF-normalized match in already-built bundles
    const oldCrlf = OLD_HARD.replace(/\n/g, '\r\n');
    const fixedCrlf = FIXED_HARD.replace(/\n/g, '\r\n');
    if (out.includes(oldCrlf)) out = out.replace(oldCrlf, fixedCrlf);
    // Внешняя ссылка <a> перехватывается обработчиком статей — меняем на кнопку.
    if (out.includes(OLD_NATIVE)) out = out.replace(OLD_NATIVE, NEW_NATIVE);
    const oldNativeCrlf = OLD_NATIVE.replace(/\n/g, '\r\n');
    const newNativeCrlf = NEW_NATIVE.replace(/\n/g, '\r\n');
    if (out.includes(oldNativeCrlf)) out = out.replace(oldNativeCrlf, newNativeCrlf);
    return upgradeOpen(out);
  }
  const i = js.indexOf(START);
  if (i === -1) return js;
  const k = js.indexOf(END, i);
  if (k === -1) return js;
  return upgradeOpen(js.slice(0, i) + NEW + js.slice(k));
}
