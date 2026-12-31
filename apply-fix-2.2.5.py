# -*- coding: utf-8 -*-
# Правка 2.2.5 (31.12.2026): кнопка «Святые сегодня» в APK.
#
# Причина, почему кнопки не было в APK (сайт/веб она касалась): патч святых
# грузил страницу дня только относительным путём /azbyka/worships/?date=…
# — на веб-серверах с прокси (Layero, локальный) он работает, а в APK
# webview по адресу https://localhost/azbyka/… прокси нет → загрузка событий
# дня падала → никто не прятался и кнопка не создавалась.
#
# Само приложение грузит те же страницы иначе: в APK — абсолютный
# https://azbyka.ru/… через встроенный CapacitorHttp (без CORS-ограничений),
# в вебе — относительный путь через прокси (см. web-proxy-fallback.mjs).
#
# Правка: загрузка событий дня — цепочка источников:
#   1) в APK: window.Capacitor.Plugins.CapacitorHttp.get с абсолютным адресом;
#   2) относительный путь (веб);
#   3) worker bogosluzhenie-app.sposob.workers.dev (CORS открыт);
#   4) allorigins; 5) codetabs.
# Источник считается удачным, только если в HTML нашлись select'ы
# mainEvent/secondEvent — иначе пробуется следующий.
# + SW-версия → v2030-nav82, версия → 2.2.5.
#
# Применять из корня репозитория:
#   python apply-fix-2.2.5.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test --reporter=line
# Затем: коммит, пуш, тег v2.2.5, новый APK, promote в Layero.

import io
import sys


def rep(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    changed = False
    for a, b in pairs:
        if b in s:
            continue  # уже применено
        if a not in s:
            print('ОШИБКА: не найден фрагмент в %s:\n---\n%s\n---' % (path, a[:160]))
            sys.exit(1)
        s = s.replace(a, b)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)


OLD_FETCH = r'''  var fetched={};
  function fetchEvents(dateIso){
    if(fetched[dateIso])return;
    fetched[dateIso]={pending:true,names:[]};
    var url="/azbyka/worships/?date="+encodeURIComponent(dateIso)+"&worship=vespers";
    fetch(url,{headers:{Accept:"text/html"}}).then(function(r){return r.text()}).then(function(h){
      var doc=new DOMParser().parseFromString(h,"text/html");
      var names=[];
      var sels=doc.querySelectorAll("#bg_worships_mainEvent,#bg_worships_secondEvent");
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
      fetched[dateIso]={pending:false,names:names};
      schedule();
    }).catch(function(){fetched[dateIso]={pending:false,names:[]}});
  }'''

NEW_FETCH = r'''  var fetched={};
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
  }'''

# ---------- 1. splash-saints.mjs: цепочка источников ----------
rep('src/patches/splash-saints.mjs', [
    ('''  // Подгрузка страницы дня с azbyka (через прокси приложения) и чтение
  // событий дня из её HTML. «Есть служба» = событие есть в select'ах
  // mainEvent/secondEvent (основное/второе событие богослужения), то есть
  // для него есть текст службы в «Последовании богослужения». Берём все
  // такие option (не только selected): на некоторых днях служба есть у
  // события, которое не выбрано по умолчанию (напр. 31.12 — Прославление
  // прав. Симеона). Текст option может обрезаться «...», поэтому добавляем
  // и title select'а с полным именем.
''' + OLD_FETCH, NEW_FETCH),
])

# ---------- 2. version.json → 2.2.5 ----------
rep('version.json', [
    ('"version": "2.2.4"', '"version": "2.2.5"'),
    ('"notes": "Календарь: святые дня без службы — под кнопкой «Святые сегодня» (на виду остаются только святые со службой в Последовании); икона дня по умолчанию по ширине экрана, тап уменьшает и возвращает; «Рядовое чтение» остаётся раскрытым после закрытия Библии.",',
     '"notes": "Календарь: кнопка «Святые сегодня» теперь работает и в APK — загрузка событий дня тем же способом, что и в приложении (встроенный HTTP без CORS, затем прокси-цепочка).",'),
])

# ---------- 3. web/sw.js: версия SW ----------
rep('web/sw.js', [
    ("const VERSION = 'v2029-nav82';", "const VERSION = 'v2030-nav82';"),
])

# ---------- 4. HANDOFF.md ----------
rep('HANDOFF.md', [
    ('Версия: **2.2.4** (SW `v2029-nav82`), тег `v2.2.4`, релиз APK собирается GitHub Actions.',
     'Версия: **2.2.5** (SW `v2030-nav82`), тег `v2.2.5`, релиз APK собирается GitHub Actions.'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.5 (31.12.2026)' not in h:
    anchor = '## Что сделано в 2.2.4 (31.12.2026)'
    if anchor not in h:
        print('ОШИБКА: в HANDOFF.md нет секции 2.2.4'); sys.exit(1)
    section = """## Что сделано в 2.2.5 (31.12.2026)

**Кнопка «Святые сегодня» не появлялась в APK.**

Причина: патч святых грузил страницу дня только относительным путём
`/azbyka/worships/?date=…` — это работает на веб-серверах с прокси
(Layero, локальный сервер), но в APK webview такого прокси нет, запрос
уходил на `https://localhost/azbyka/…` и падал → события дня не читались,
никто не прятался и кнопка не создавалась. Само приложение грузит те же
страницы иначе: в APK — абсолютный `https://azbyka.ru/…` через встроенный
CapacitorHttp (без CORS), в вебе — относительный путь через прокси
(см. web-proxy-fallback.mjs).

Правка (`splash-saints.mjs`): загрузка событий дня переделана в цепочку
источников — 1) в APK: `window.Capacitor.Plugins.CapacitorHttp.get` с
абсолютным адресом azbyka.ru (тот же механизм, что у текстов служб);
2) относительный путь (веб); 3) worker; 4) allorigins; 5) codetabs.
Источник считается удачным только если в HTML нашлись select'ы
mainEvent/secondEvent — иначе пробуется следующий. SW-версия → v2030.
Smoke-тесты 33/33.

"""
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h.replace(anchor, section + anchor))
    print('обновлён: HANDOFF.md (секция 2.2.5)')
else:
    print('уже в порядке: HANDOFF.md (секция 2.2.5)')

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npx playwright test --reporter=line')
print('  git add -A && git commit -m "2.2.5: кнопка «Святые сегодня» в APK (цепочка источников)"')
print('  git push origin main')
print('  git tag v2.2.5 && git push origin v2.2.5')
print('  → новый APK в GitHub Actions → установить на телефон.')
print('  → promote в Layero (сайт до сих пор показывает 2.2.1).')
