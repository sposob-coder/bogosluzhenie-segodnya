/**
 * "Три канона вместе/объединённые": открывать полный текст сразу (3 канона подряд),
 * без нерабочих ссылок.
 */
export function apply(js) {
  if (js.includes('/*KANONY_ALL_FULL*/')) return js;
  const needle = "async function fm(e){const t=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,n=BgPrayersLocal[e]||await Dd(t),r=new DOMParser().parseFromString(n,\"text/html\")";
  if (!js.includes(needle)) throw new Error('[kanony-all-full] fm() anchor not found');
  const inject = `async function fm(e){/*KANONY_ALL_FULL*/const __isAll=(e===am["kanony-all"]||e===(am&&am["kanony-all"]));
  if(__isAll){
    const ids=["kanon-pokayannyj","kanon-bogorodice","kanon-angelu"];
    const parts=[];
    for(const id of ids){
      try{
        const path=am[id]||id;
        const t=Ot.isNativePlatform()?\`\${Vl}\${path}\`:\`\${Rd}\${path}\`;
        const n=BgPrayersLocal[id]||BgPrayersLocal[path]||await Dd(t);
        const r=new DOMParser().parseFromString(n,"text/html");
        const l=r.querySelector(".article-single-content")||r.querySelector(".entry-content")||r.querySelector(".post-content")||r.querySelector("main")||r.querySelector(".content")||r.body;
        if(l){ const c=l.cloneNode(true); c.querySelectorAll("script, style, header, footer, nav, .site-header, .site-footer, .day-settings-today, #mainogl, .audioframe, [class*=audio], [class*=player], .bg_forreaders, .vignette, .icon_fixed, .decor-box, .translate, .gprayer, p[style*='font-size: 14px']").forEach(s=>s.remove()); c.querySelectorAll("a[href]").forEach(a=>{const sp=r.createElement("span"); sp.innerHTML=a.innerHTML; a.replaceWith(sp);}); Ql(c); parts.push('<section class="kanon-part">'+c.innerHTML+'</section>'); }
      }catch(err){ parts.push('<p>Не удалось загрузить канон: '+id+'</p>'); }
    }
    return parts.join('<hr style="margin:18px 0;border:0;border-top:1px solid #d8c9a8"/>');
  }
  const t=Ot.isNativePlatform()?\`\${Vl}\${e}\`:\`\${Rd}\${e}\`,n=BgPrayersLocal[e]||await Dd(t),r=new DOMParser().parseFromString(n,"text/html")`;
  return js.replace(needle, inject);
}
