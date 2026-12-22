/**
 * Если в конце списка святых календаря есть празднование иконы Богородицы
 * («иконы Богородицы „Нечаянная Радость“»), под этой строкой показываем
 * изображение иконы. Сначала — проверенный словарь, затем API ru.wikipedia.org
 * (CORS origin=*). Если картинки нет, ничего не вставляем.
 * Идемпотентен.
 */

const MARKER = '/*NAV82_CALENDAR_ICON*/';
const EM_START = 'function Em({';
const EM_BODY = 'onAudioClose:d}){';

const HELPER = `/*NAV82_CALENDAR_ICON*/
const BgFeastIconCache={};
const BgFeastIconDict={
  "нечаянная радость":"https://upload.wikimedia.org/wikipedia/commons/7/73/Nechayannay_Radost_009.jpg",
  "владимирская":"https://upload.wikimedia.org/wikipedia/commons/c/cb/Vladimirskaja_ikona_Bo%C5%BEiej_Materi.jpg",
  "казанская":"https://upload.wikimedia.org/wikipedia/commons/0/07/%D0%9C%D0%BE%D1%81%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F_%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%B8%D0%BA%D0%BE%D0%BD%D0%B0.jpg",
  "почаевская":"https://upload.wikimedia.org/wikipedia/commons/e/ef/Pochaevskaya.jpg",
  "смоленская":"https://upload.wikimedia.org/wikipedia/commons/1/14/Odigitriya_Smolenskaya_Dionisiy.jpg",
  "тихвинская":"https://upload.wikimedia.org/wikipedia/commons/8/8f/%D0%A2%D0%B8%D1%85%D0%B2%D0%B8%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%B8%D0%BA%D0%BE%D0%BD%D0%B0_%D0%91%D0%BE%D0%B6%D0%B8%D0%B5%D0%B9_%D0%9C%D0%B0%D1%82%D0%B5%D1%80%D0%B8.jpg"
};
async function BgFeastIcon(name){
  const k=String(name||"").trim().toLowerCase();
  if(!k)return"";
  if(BgFeastIconCache[k])return BgFeastIconCache[k];
  for(const key of Object.keys(BgFeastIconDict)){
    if(k.includes(key))return BgFeastIconCache[k]=BgFeastIconDict[key];
  }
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
`;

const HOOK =
  'S.useEffect(()=>{' +
  'const box=document.querySelector(".splash-calendar-body");' +
  'if(!box||box.querySelector(".feast-icon"))return;' +
  'const re=/иконы?\\s+Богородицы\\s+[«"]([^»"]+)[»"]/i;' +
  'const p=Array.from(box.querySelectorAll("p")).reverse().find(x=>re.test((x.textContent||"")));' +
  'if(!p)return;' +
  'const name=((p.textContent||"").match(re)||[])[1];' +
  'if(!name)return;' +
  'BgFeastIcon(name).then(url=>{' +
  'if(!url||box.querySelector(".feast-icon"))return;' +
  'const img=document.createElement("img");img.className="feast-icon";img.src=url;' +
  'img.alt="Икона Богородицы "+name;img.loading="lazy";' +
  'p.insertAdjacentElement("afterend",img)' +
  '}).catch(()=>{})' +
  '},[e]);';

export function apply(js) {
  if (js.includes(MARKER)) return js;
  const i = js.indexOf(EM_START);
  const body = js.indexOf(EM_BODY, i);
  if (i < 0 || body < 0) throw new Error('[calendar-icon] не найден компонент Em');
  const at = body + EM_BODY.length;
  return js.slice(0, i) + HELPER + js.slice(i, at) + HOOK + js.slice(at);
}
