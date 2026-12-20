/**
 * Патч «Псалтирь»: разбивка кафизм на славы (3 статьи).
 * Идемпотентен + self-heal для сломанного cloneElement.
 */
export function apply(js) {
  if (js.includes('kathisma-slava')) {
    if (js.includes('o.cloneElement(slava,')) {
      js = js.split('o.jsx("div",{key:`slava-118-${pi+1}`},o.cloneElement(slava,{key:`slava-118-${pi+1}`}))').join('o.jsxs("div",{key:`slava-118-${pi+1}`,className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]})');
      js = js.split('o.cloneElement(slava,{key:`slava-${a.number}-${gi+1}`})').join('o.jsxs("div",{key:`slava-${a.number}-${gi+1}`,className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]})');
    }
    return js;
  }
  const needle = 'a.psalms.map(c=>o.jsxs("section",{id:`psalm-${c.number}`,children:[o.jsxs("h3",{children:[';
  const idx = js.indexOf(needle);
  if (idx < 0) throw new Error('[psalter-stases] блок рендера псалмов не найден');
  const endMark = '},c.number))';
  const endIdx = js.indexOf(endMark, idx);
  if (endIdx < 0) throw new Error('[psalter-stases] конец map не найден');

  const stases = {
    1: [[1,2,3],[4,5,6],[7,8]],
    2: [[9,10],[11,12,13],[14,15,16]],
    3: [[17],[18,19,20],[21,22,23]],
    4: [[24,25,26],[27,28,29],[30,31]],
    5: [[32,33],[34,35],[36]],
    6: [[37,38,39],[40,41,42],[43,44,45]],
    7: [[46,47,48],[49,50],[51,52,53,54]],
    8: [[55,56,57],[58,59,60],[61,62,63]],
    9: [[64,65,66],[67],[68,69]],
    10: [[70,71],[72,73,74,75,76]],
    11: [[77],[78,79,80],[81,82,83,84]],
    12: [[85,86,87],[88],[89,90]],
    13: [[91,92,93],[94,95,96],[97,98,99,100]],
    14: [[101,102],[103],[104]],
    15: [[105],[106],[107,108]],
    16: [[109,110,111],[112,113,114],[115,116,117]],
    18: [[119,120,121,122,123],[124,125,126,127,128],[129,130,131,132,133]],
    19: [[134,135,136],[137,138,139],[140,141,142]],
    20: [[143,144],[145,146,147],[148,149,150]],
  };

  const NEW = `(()=>{const ST=${JSON.stringify(stases)};
const slava=o.jsxs("div",{className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]});
const groups=ST[a.number]||[a.psalms.map(p=>p.number)];
const byNum=new Map(a.psalms.map(p=>[p.number,p]));
const renderPsalm=c=>o.jsxs("section",{id:\`psalm-\${c.number}\`,children:[o.jsxs("h3",{children:["Псалом ",c.number]}),o.jsx("p",{children:c.text})]},c.number);
const out=[];
if(a.number===17 && a.psalms.length===1){
  const txt=String(a.psalms[0].text||"");
  const norm=txt.replace(/\\r/g,"");
  const findVerse=(n)=>{
    const marks=["\\n"+n+". ","\\n"+n+".\\n"," "+n+". ","\\n"+n+"."];
    for(const mk of marks){const p=norm.indexOf(mk); if(p>=0) return mk.startsWith("\\n")?p+1:p+1;}
    const re=new RegExp("(^|\\\\s)"+n+"\\\\.");
    const m=re.exec(norm);
    return m?(m.index+m[1].length):-1;
  };
  let i73=findVerse(73), i132=findVerse(132);
  if(i73>0 && i132>i73){
    const parts=[norm.slice(0,i73).trim(),norm.slice(i73,i132).trim(),norm.slice(i132).trim()];
    parts.forEach((part,pi)=>{
      out.push(o.jsxs("section",{id:\`psalm-118-\${pi+1}\`,children:[o.jsx("h3",{children:\`Псалом 118, статья \${pi+1}\`}),o.jsx("p",{children:part})]},\`118-\${pi+1}\`));
      out.push(o.jsxs("div",{key:\`slava-118-\${pi+1}\`,className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]}));
    });
  }else{
    const len=norm.length;
    const parts=[norm.slice(0,Math.floor(len/3)),norm.slice(Math.floor(len/3),Math.floor(2*len/3)),norm.slice(Math.floor(2*len/3))];
    parts.forEach((part,pi)=>{
      out.push(o.jsxs("section",{id:\`psalm-118-\${pi+1}\`,children:[o.jsx("h3",{children:\`Псалом 118, статья \${pi+1}\`}),o.jsx("p",{children:part})]},\`118-\${pi+1}\`));
      out.push(o.jsxs("div",{key:\`slava-118-\${pi+1}\`,className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]}));
    });
  }
  return out;
}
groups.forEach((nums,gi)=>{
  nums.forEach(n=>{const p=byNum.get(n); if(p) out.push(renderPsalm(p));});
  out.push(o.jsxs("div",{key:\`slava-\${a.number}-\${gi+1}\`,className:"kathisma-slava",style:{margin:"14px 0 10px",padding:"10px 12px",borderLeft:"3px solid #c9a227",background:"#fbf6ea",borderRadius:"8px",fontStyle:"italic"},children:[o.jsx("div",{children:"Слава, и ныне:"}),o.jsx("div",{style:{marginTop:4,fontStyle:"normal"},children:"Аллилуия, аллилуия, аллилуия, слава Тебе, Боже. (3 раза)"})]}));
});
return out;
})()`;

  return js.slice(0, idx) + NEW + js.slice(endIdx + endMark.length);
}
