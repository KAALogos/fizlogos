const $ = id => document.getElementById(id);
const STORAGE = "fizlogos.postep.v3";
const STORAGE_OLD = "fizlogos.termolab.v1";
const THEME_KEY = "fizlogos.theme.v1";
const THEMES = new Set(["monografia", "laboratorium", "antracyt"]);
const FONT_SCALE_KEY = "fizlogos.fontscale.v1";
const FONT_MIN = 0.9, FONT_MAX = 1.4, FONT_STEP = 0.1;
let currentFontScale = 1;
function applyTheme(theme){
  const t = THEMES.has(theme) ? theme : "monografia";
  document.documentElement.dataset.theme = t;
  document.querySelectorAll("[data-theme-pick]").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.themePick === t)));
  try{ localStorage.setItem(THEME_KEY, t); }catch{/* plik lokalny */}
}
function applyFontScale(val){
  const raw = Number(val);
  const clamped = Number.isFinite(raw) ? Math.min(FONT_MAX, Math.max(FONT_MIN, raw)) : 1;
  const s = Math.round(clamped * 10) / 10;
  currentFontScale = s;
  document.documentElement.style.setProperty("--font-scale", String(s));
  const pct = $("font-pct");
  if(pct) pct.textContent = `${Math.round(s * 100)}%`;
  const dec = document.querySelector('#font-switch [data-font-step="-1"]');
  const inc = document.querySelector('#font-switch [data-font-step="1"]');
  if(dec) dec.disabled = s <= FONT_MIN + 1e-6;
  if(inc) inc.disabled = s >= FONT_MAX - 1e-6;
  try{ localStorage.setItem(FONT_SCALE_KEY, String(s)); }catch{/* plik lokalny */}
}
(() => {
  let saved = "monografia";
  try{ saved = localStorage.getItem(THEME_KEY) || "monografia"; }catch{/* plik lokalny */}
  applyTheme(saved);
  let savedScale = 1;
  try{ const fs = localStorage.getItem(FONT_SCALE_KEY); if(fs) savedScale = Number(fs); }catch{/* plik lokalny */}
  applyFontScale(savedScale);
  document.querySelectorAll("[data-theme-pick]").forEach(btn => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themePick);
      heroFor = null;
      drawHero(sectionOf(state.topic));
      document.querySelectorAll(".sketch canvas").forEach(c => c._redraw?.());
      if(typeof redrawSimLab==="function")redrawSimLab();
    });
  });
  $("font-switch")?.addEventListener("click", event => {
    const stepBtn = event.target.closest("[data-font-step]");
    if(stepBtn){
      applyFontScale(currentFontScale + Number(stepBtn.dataset.fontStep) * FONT_STEP);
      return;
    }
    if(event.target.closest("[data-font-reset]")) applyFontScale(1);
  });
})();
const sidesOf = b => Object.keys(b).filter(key=>/^(cke\d*|own)$/.test(key)).sort((x,y)=>(x==="own")-(y==="own")||x.localeCompare(y,undefined,{numeric:true}));
const SECTIONS = [
  {name:"Metody i pomiary",slug:"metody",dzial:"I",diagram:true},
  {name:"Mechanika",slug:"mechanika",dzial:"II",diagram:true},
  {name:"Bryła sztywna",slug:"bryla",dzial:"III",diagram:true},
  {name:"Grawitacja",slug:"grawitacja",dzial:"IV",diagram:true},
  {name:"Drgania",slug:"drgania",dzial:"V",diagram:true},
  {name:"Termodynamika",slug:"termodynamika",dzial:"VI",diagram:true},
  {name:"Elektrostatyka",slug:"elektrostatyka",dzial:"VII",diagram:true},
  {name:"Prąd elektryczny",slug:"prad",dzial:"VIII",diagram:true},
  {name:"Magnetyzm",slug:"magnetyzm",dzial:"IX",diagram:true},
  {name:"Fale i optyka",slug:"fale-optyka",dzial:"X",diagram:true},
  {name:"Fizyka atomowa",slug:"atomowa",dzial:"XI",diagram:true},
  {name:"Fizyka jądrowa",slug:"jadrowa",dzial:"XII",diagram:true}
];
/* Jawna kolejność tematów w układzie podręczników Nowej Ery (Odkryć fizykę / Zrozumieć fizykę) */
const TOPIC_ORDER = {
  "Metody i pomiary": ["W01", "W02"],
  "Mechanika": ["M1", "M2", "M3", "M4", "M5"],
  "Bryła sztywna": ["B1", "B2", "B3"],
  "Grawitacja": ["G1", "G2", "G3"],
  "Drgania": ["D1", "D2", "D3"],
  "Termodynamika": ["01", "02", "03", "04"],
  "Elektrostatyka": ["E1", "E2", "E3"],
  "Prąd elektryczny": ["P4", "P1", "P2", "P5", "P3"],
  "Magnetyzm": ["MG01", "MG02", "MG03"],
  "Fale i optyka": ["FO01", "FO02", "FO04", "FO03"],
  "Fizyka atomowa": ["FA01", "FA02"],
  "Fizyka jądrowa": ["FJ01", "FJ02", "FJ03", "FJ04", "FJ05"]
};
const sectionOf = t => bundles[t].section||"Termodynamika";
const sectionInfo = name => SECTIONS.find(s=>s.name===name);
const ORDER = SECTIONS.flatMap(s=>{
  const idxs=bundles.map((_,i)=>i).filter(i=>sectionOf(i)===s.name);
  const pref=TOPIC_ORDER[s.name];
  if(!pref)return idxs;
  const rank=i=>{const p=pref.indexOf(bundles[i].code);return p===-1?999:p;};
  return idxs.sort((a,b)=>rank(a)-rank(b));
});
const topicsIn = name => ORDER.filter(t=>sectionOf(t)===name);
const availableSections = SECTIONS.filter(section=>topicsIn(section.name).length);
const visibleTopicsIn = name => topicsIn(name).filter(t=>isTopicVisibleInLevel(t));
const visibleSections = () => SECTIONS.filter(section=>visibleTopicsIn(section.name).length);
const sectionButtons = current => visibleSections().map(section=>
  `<button type="button" data-section-go="${section.name}" aria-pressed="${section.name===current}">${section.dzial}.&nbsp;${section.name}</button>`
).join("");
const numOf = t => {
  const vis=visibleTopicsIn(sectionOf(t));
  const idx=vis.indexOf(t);
  return idx>=0?idx+1:topicsIn(sectionOf(t)).indexOf(t)+1;
};
const sectionNumOf = name => SECTIONS.findIndex(s=>s.name===name)+1;
const topicDottedOf = t => `${sectionNumOf(sectionOf(t))}.${numOf(t)}`;
const normSearch = s => String(s??"").toLowerCase().replace(/ł/g,"l").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const allKeys = bundles.flatMap((b,i)=>sidesOf(b).flatMap(side=>b[side].tasks.map((_,j)=>`${i}-${side}-${j}`)));
function migrate(data){
  if(data.order===2)return data;
  const map={0:2,1:0,2:1};
  const remap=obj=>Object.fromEntries(Object.entries(obj&&typeof obj==="object"?obj:{}).map(([key,value])=>{
    const [head,...rest]=key.split("-");
    return [map[head]===undefined?key:[map[head],...rest].join("-"),value];
  }));
  for(const field of ["answers","attempted","tabs","parts"])data[field]=remap(data[field]);
  for(const key of Object.keys(data.parts))if(data.parts[key]==="tasks")data.parts[key]="cke";
  if(Number.isInteger(data.topic))data.topic=map[data.topic]??0;
  return data;
}
/* Stałe identyfikatory. W pamięci przeglądarki postęp jest zapisany po uid zadania
   (kod tematu : zestaw : numer podzadania, np. "M1:maj-2026:1.2"), a nie po pozycji w tablicy bundles.
   Dzięki temu przestawienie tematów, kroków lub dopisanie nowych nie przesuwa odpowiedzi ucznia.
   W czasie działania strona nadal używa kluczy pozycyjnych "temat-krok-zadanie" – tłumaczenie odbywa się
   wyłącznie przy odczycie i zapisie (fromDisk/toDisk). Zadanie może nadpisać wyliczony uid polem task.uid. */
const slugOf = s => String(s??"").toLowerCase().replace(/ł/g,"l").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const packIdOf = (t,side) => side==="own"?"own":bundles[t][side].book?"zb":slugOf(bundles[t][side].step??bundles[t][side].source);
const packUid = (t,side) => `${bundles[t].code}:${packIdOf(t,side)}`;
const uidOf = key => {
  const [t,side,j]=String(key).split("-"), task=bundles[t]?.[side]?.tasks[j];
  return task?(task.uid??`${packUid(Number(t),side)}:${task.id}`):null;
};
const KEY_OF_UID = new Map(allKeys.map(key=>[uidOf(key),key]));
const TOPIC_OF_CODE = new Map(bundles.map((b,i)=>[b.code,i]));
const SIDE_OF_PACK = new Map(bundles.flatMap((b,t)=>sidesOf(b).map(side=>[packUid(t,side),`${t}-${side}`])));
const topicOf = code => TOPIC_OF_CODE.get(code);
const keyOfUid = uid => KEY_OF_UID.get(uid);
const T_MELT = topicOf("01"), T_WORK = topicOf("02");
const isObj = value => Boolean(value)&&typeof value==="object";
function mapKeys(obj,fn,orphans){
  const out={};
  for(const [key,value] of Object.entries(isObj(obj)?obj:{})){
    const next=fn(key);
    if(next===undefined||next===null){if(orphans)orphans[key]=value;}
    else out[next]=value;
  }
  return out;
}
function toDisk(s){
  const orphans=isObj(s.orphans)?s.orphans:{};
  const keep=(field,mapped)=>({...(orphans[field]??{}),...mapped});
  const parts={};
  for(const [t,step] of Object.entries(s.parts))if(bundles[t]&&(step==="theory"||bundles[t][step]))parts[bundles[t].code]=step==="theory"?"theory":packIdOf(Number(t),step);
  return {
    ver:3,
    topic:bundles[s.topic]?.code,
    lastTopic:Object.fromEntries(Object.entries(s.lastTopic).map(([name,t])=>[name,bundles[t]?.code]).filter(([,code])=>code)),
    compare:s.compare, exam:s.exam, level:s.level||"pr", phase:s.phase, workPhase:s.workPhase,
    seen:keep("seen",mapKeys(s.seen,t=>bundles[t]?.code)),
    parts:keep("parts",parts),
    tabs:keep("tabs",mapKeys(s.tabs,key=>{const [t,side]=key.split("-");return bundles[t]?.[side]?packUid(Number(t),side):null;})),
    answers:keep("answers",mapKeys(s.answers,uidOf)),
    attempted:keep("attempted",mapKeys(s.attempted,uidOf)),
  };
}
function fromDisk(data){
  if(!isObj(data))data={};
  if(data.ver!==3)return {...migrate(data),orphans:{}};   /* stary zapis pozycyjny – kolejność tematów od 9.12.2026 bez zmian */
  const orphans={};
  const keep=(field,fn)=>mapKeys(data[field],fn,orphans[field]={});
  const parts={};orphans.parts={};
  for(const [code,pack] of Object.entries(isObj(data.parts)?data.parts:{})){
    const t=topicOf(code), side=t===undefined?undefined:pack==="theory"?"theory":SIDE_OF_PACK.get(`${code}:${pack}`)?.split("-")[1];
    if(side)parts[t]=side;else orphans.parts[code]=pack;
  }
  return {
    order:2,
    topic:topicOf(data.topic),
    lastTopic:Object.fromEntries(Object.entries(isObj(data.lastTopic)?data.lastTopic:{}).map(([name,code])=>[name,topicOf(code)]).filter(([,t])=>t!==undefined)),
    compare:data.compare, exam:data.exam, level:typeof FizLevels!=="undefined"?FizLevels.normalizeLevel(data.level):"pr", phase:data.phase, workPhase:data.workPhase,
    seen:keep("seen",topicOf),
    tabs:keep("tabs",pack=>SIDE_OF_PACK.get(pack)),
    answers:keep("answers",keyOfUid),
    attempted:keep("attempted",keyOfUid),
    parts,
    orphans,
  };
}
const storage = {
  load(){
    for(const name of [STORAGE,STORAGE_OLD]){
      try{const raw=JSON.parse(localStorage.getItem(name));if(isObj(raw))return fromDisk(raw);}catch{/* uszkodzony zapis – pomijamy */}
    }
    return fromDisk({});
  },
  save(){try{localStorage.setItem(STORAGE,JSON.stringify(toDisk(state)));}catch{/* plik może działać bez zapisu */}}
};
const cache = storage.load();
function parseCourseHash(rawHash){
  const clean=String(rawHash||"").replace(/^#\/?/,"").trim();
  if(!clean)return {kind:"none",section:null,topic:null};
  if(clean.toLowerCase()==="start")return {kind:"home",section:null,topic:null};
  const [slugPart,codePart]=clean.split("/");
  const section=SECTIONS.find(s=>s.slug===slugPart.toLowerCase())||null;
  let topic=null;
  if(codePart){
    const wanted=codePart.trim().toUpperCase();
    const idx=bundles.findIndex(b=>String(b.code).toUpperCase()===wanted);
    if(idx>=0)topic=idx;
  }
  if(section||topic!==null)return {kind:"course",section:section??sectionInfo(sectionOf(topic)),topic};
  return {kind:"none",section:null,topic:null};
}
const initHash = parseCourseHash(location.hash);
const hashSection = initHash.section;
const hashIsHome = initHash.kind==="home";
const lastTopic = cache.lastTopic&&typeof cache.lastTopic==="object"?cache.lastTopic:{};
const validTopic = t => Number.isInteger(t)&&Boolean(bundles[t]);
const hasSavedProgress = validTopic(cache.topic);
const startTopic = () => {
  if(initHash.topic!==null&&validTopic(initHash.topic))return initHash.topic;
  if(validTopic(cache.topic)&&(!hashSection||sectionOf(cache.topic)===hashSection.name))return cache.topic;
  if(hashSection)return validTopic(lastTopic[hashSection.name])&&sectionOf(lastTopic[hashSection.name])===hashSection.name?lastTopic[hashSection.name]:topicsIn(hashSection.name)[0];
  return topicsIn("Metody i pomiary")[0]??topicsIn("Mechanika")[0];
};
const initTopicVal = startTopic();
const initLevelRaw = typeof FizLevels!=="undefined"?FizLevels.normalizeLevel(cache.level):"pr";
const initLevelVal = (initHash.topic!==null&&typeof FizLevels!=="undefined"&&!FizLevels.isTopicInLevel(bundles[initTopicVal]?.code,initLevelRaw))?"pr":initLevelRaw;
const state = {
  order:2,
  view:hashIsHome?"home":hashSection?"course":hasSavedProgress?"course":"home",
  topic:initTopicVal,
  lastTopic,
  compare:cache.compare===true,
  seen:cache.seen&&typeof cache.seen==="object"?cache.seen:{},
  exam:cache.exam===true,
  level:initLevelVal,
  phase:Number.isInteger(cache.phase)&&meltingPhases[cache.phase]?cache.phase:1,
  workPhase:Number.isInteger(cache.workPhase)&&workPhases[cache.workPhase]?cache.workPhase:0,
  tabs:cache.tabs&&typeof cache.tabs==="object"?cache.tabs:{},
  answers:cache.answers&&typeof cache.answers==="object"?cache.answers:{},
  attempted:cache.attempted&&typeof cache.attempted==="object"?cache.attempted:{},
  parts:cache.parts&&typeof cache.parts==="object"?cache.parts:{},
  orphans:cache.orphans??{},   /* zapisy zadań, których dziś nie ma w kursie – przechowywane bez zmian */
};
for(const [key,answer] of Object.entries(state.answers))if(answer?.checked)state.attempted[key]=true;
const attemptsIn = topic => allKeys.filter(key=>key.startsWith(`${topic}-`)&&state.attempted[key]).length;
const activeLevel = () => typeof FizLevels!=="undefined"?FizLevels.normalizeLevel(state.level):"pr";
const isTopicVisibleInLevel = t => typeof FizLevels==="undefined"||FizLevels.isTopicInLevel(bundles[t]?.code,activeLevel());
const topicSize = topic => allKeys.filter(key=>key.startsWith(`${topic}-`)).length;
const stepName = (topic,step,short=false) => {
  if(step==="theory")return "Teoria";
  if(step==="own")return short?"fizLOGOS":"Zadania fizLOGOS";
  const many=sidesOf(bundles[topic]).filter(side=>side!=="own").length>1, label=bundles[topic][step].step??bundles[topic][step].source;
  if(!many&&bundles[topic][step].book)return short?"Zbiór":"Zbiór CKE 2015";
  return many?(short?label:`CKE · ${label}`):(short?"CKE":"Zadania CKE");
};
const stepsOf = topic => state.exam||!intros[topic]?sidesOf(bundles[topic]):["theory",...sidesOf(bundles[topic])];
const sideAttempts = (topic,side) => bundles[topic][side].tasks.filter((_,j)=>state.attempted[`${topic}-${side}-${j}`]).length;
const taskStatus = key => {
  if(!state.attempted[key])return null;
  const [t,side,j]=key.split("-"), task=bundles[t]?.[side]?.tasks[j], ans=state.answers[key];
  if(!task||!ans||(!task.correct&&!task.fields.length))return "manual";
  const graded=evaluate(task,{...ans,values:ans.values??[]}).matches.filter(m=>m!==null);
  return graded.length&&graded.every(Boolean)?"ok":"bad";
};
const MARKS = {ok:["✓","poprawnie"],bad:["✗","do poprawy"],manual:["✎","zapisane, oceń według kryteriów"]};
const markOf = (st,cls) => st?`<span class="${cls} is-${st}" aria-label="${MARKS[st][1]}">${MARKS[st][0]}</span>`:"";
const sideBad = (topic,side) => bundles[topic][side].tasks.filter((_,j)=>taskStatus(`${topic}-${side}-${j}`)==="bad").length;
const stepBad = (topic,step) => step!=="theory"&&sideBad(topic,step)>0;
const stepDone = (topic,step) => step==="theory"?state.seen[topic]===true:sideAttempts(topic,step)===bundles[topic][step].tasks.length;
const partOf = topic => {
  const steps=stepsOf(topic), saved=state.parts[topic];
  if(steps.includes(saved))return saved;
  return steps.find(step=>!stepDone(topic,step))??steps[0];
};
/* Wejście w dział lub temat bez wskazanej sekcji zawsze otwiera teorię (bez teorii i w trybie egzaminu – pierwszą sekcję). */
const entryPart = topic => stepsOf(topic)[0];
/* Odświeżenie strony zostaje w miejscu; adres prowadzący do innego działu lub tematu to nowe wejście. */
if(state.topic!==cache.topic)state.parts[state.topic]=entryPart(state.topic);
const nextStep = () => {
  const steps=stepsOf(state.topic), i=steps.indexOf(partOf(state.topic));
  if(i<steps.length-1)return {topic:state.topic,part:steps[i+1],label:stepName(state.topic,steps[i+1])};
  const k=ORDER.indexOf(state.topic), t=ORDER[k+1];
  if(t!==undefined){
    const other=sectionOf(t)!==sectionOf(state.topic);
    return {topic:t,part:entryPart(t),label:`${other?`${sectionOf(t)} · `:""}Temat ${numOf(t)}: ${bundles[t].title}`};
  }
  return null;
};
const esc = value => String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const SUBSCRIPT = /_\{([^}]+)\}|_([A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)/g;
const rich = value => esc(value).replace(/→\{((?:[^{}]|\{[^{}]*\})+)\}/g,'<span class="vec">$1</span>').replace(SUBSCRIPT,(_,a,b)=>`<sub>${a||b}</sub>`).replace(/\^\{([^}]+)\}|\^([A-Za-z0-9]+)/g,(_,a,b)=>`<sup>${a||b}</sup>`);
const plain = value => String(value??"").replace(SUBSCRIPT,(_,a,b)=>a||b);
const selected = side => {
  const i = state.tabs[`${state.topic}-${side}`];
  return Number.isInteger(i)&&i>=0&&i<(bundles[state.topic][side]?.tasks.length??3)?i:0;
};
const idOf = (side,index=selected(side))=>`${state.topic}-${side}-${index}`;
const answerFor = side => state.answers[idOf(side)] ??= {values:{},note:"",checked:false,hint:false,method:{},strokes:[]};
const taskFor = side => bundles[state.topic][side].tasks[selected(side)];
const canCompare = () => Boolean(bundles[state.topic].cke&&bundles[state.topic].own);
const coachingFor = side => state.exam?null:({"01":meltingCoaching,"02":workCoaching})[bundles[state.topic].code]?.[side]?.[selected(side)]??extraCoaching[uidOf(idOf(side))];

const SUPERSCRIPTS={"⁻":"-","⁺":"+","⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9"};
const plainPowers = value => String(value??"")
  .replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,run=>"^"+[...run].map(c=>SUPERSCRIPTS[c]).join(""))
  .replace(/[{}]/g,"").replace(/[−–]/g,"-").replace(/\u00B5/g,"\u03BC").replace(/\u2126/g,"\u03A9").replace(/℃/g,"°C");

function parseNumber(raw,acceptPercent=false) {
  const text=plainPowers(raw).trim().replace(/^≈\s*/,"");
  // Spacje wewnątrz liczby mogą rozdzielać grupy tysięcy.
  const grouped=text.replace(/\b\d{1,3}(?:\s+\d{3})+\b/g,part=>part.replace(/\s/g,""));
  if(/\d\s+\d/.test(grouped))return NaN;
  const cleaned=grouped.replace(/\s/g,"").replaceAll(",",".").replace(/[×·⋅∙]/g,"*").replace(/[xX](?=10\^)/g,"*");
  if(acceptPercent&&cleaned.endsWith("%"))return parseNumber(cleaned.slice(0,-1))/100;
  const literal="[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?";
  const fraction=new RegExp(`^(${literal})/(${literal})$`);
  const power=new RegExp(`^(${literal})\\*10\\^([+-]?\\d+)$`);
  const expression=cleaned.match(fraction), scientific=cleaned.match(power);
  if(expression)return Number(expression[1])/Number(expression[2]);
  if(scientific)return Number(scientific[1])*10**Number(scientific[2]);
  return new RegExp(`^${literal}$`).test(cleaned)?Number(cleaned):NaN;
}

// Jednostka wpisana po liczbie: porównujemy wymiary i przedrostki, nie zapis (m/s^2 = m/s² = m·s⁻²).
const UNIT_WORDS={lat:"rok",lata:"rok",roku:"rok",kratek:"kratka",kratki:"kratka",stopni:"°",stopnie:"°",deg:"°",sek:"s",ohm:"Ω",oC:"°C"};
const KNOWN_UNIT=/^(?:[pnμmcdhkMGT]?(?:m|g|s|A|K|N|J|W|V|C|Ω|F|H|T|Wb|Pa|Hz|eV|Sv|Bq|Gy|mol|rad|Wh|l)|min|h|au|pc|Mpc|ly|dpt|%|°|°C|u|rok|kratka|cząsteczek|zliczeń|razy|jedn|ujp)$/;

function unitParts(text){
  const powers=Object.create(null);
  const source=plainPowers(text).trim().replace(/^jedn\.$/,"jedn").replace(/Nm(?![a-z])/g,"N·m").replace(/ ziemski(?:ego|e)?/g,"");
  const parts=source.replace(/\s*([/·⋅∙*.()])\s*/g,"$1").replace(/\s+/g,"·");
  let sign=1, grouped=false, needSymbol=true;
  for(const token of parts.split(/([/·⋅∙*.()])/).filter(Boolean)){
    if(token==="("){
      if(grouped||!needSymbol)return null;
      grouped=true;
    }else if(token===")"){
      if(!grouped||needSymbol)return null;
      grouped=false;
    }else if(/^[\/·⋅∙*.]$/.test(token)){
      if(needSymbol||grouped&&token==="/")return null;
      if(!grouped)sign=token==="/"?-1:1;
      needSymbol=true;
    }else{
      const match=token.match(/^([\p{L}°%]+|1)(?:\^?([+-]?\d+))?$/u);
      if(!needSymbol||!match)return null;
      const [,name,power="1"]=match;
      const symbol=UNIT_WORDS[name]??name;
      if(symbol!=="1")powers[symbol]=(powers[symbol]??0)+sign*Number(power);
      needSymbol=false;
    }
  }
  return grouped||needSymbol?null:powers;
}
const unitKey = text => Object.entries(unitParts(text)??{}).filter(([,p])=>p).map(([s,p])=>`${s}^${p}`).sort().join(" ");
const looksLikeUnit = text => {
  const symbols=Object.keys(unitParts(text)??{});
  return symbols.length>0&&symbols.every(symbol=>KNOWN_UNIT.test(symbol));
};

// Zwraca liczbę i ocenę dopisanej jednostki: "" (brak), "ok" albo "other" (inna niż w polu).
function readAnswer(raw,field={}){
  const text=plainPowers(raw).trim().replace(/^≈\s*/,"").replace(/[⋅∙]/g,"·");
  const unit=plainPowers(field.unit).trim();
  const scaled=unit.match(/^10\^(-?\d+)\s*(.*)$/);
  const base=scaled?scaled[2]:unit;
  const hasPower=head=>/10\^|\d[eE]/.test(head);
  // Pole typu „10⁻²⁷ kg”: pełny zapis potęgowy przeliczamy na liczbę w jednostce pola.
  const inFieldScale=(n,head)=>scaled&&hasPower(head)?Number((n/10**Number(scaled[1])).toPrecision(12)):n;
  const direct=parseNumber(text,field.acceptPercent);
  if(Number.isFinite(direct))return {number:inFieldScale(direct,text),unit:""};
  for(let end=text.length-1;end>0;end--){
    let tail=text.slice(end).trim();
    if(!/^(?:[\p{L}°%]|1$|1\/|[·×*]?\s*10\^)/u.test(tail))continue;
    const head=text.slice(0,end), number=parseNumber(head,field.acceptPercent);
    if(head.includes("%")||!Number.isFinite(number))continue;
    const squash=value=>value.replace(/[\s·×*]/g,"");
    if(scaled&&squash(tail)===squash(unit)){
      if(hasPower(head))return {number:NaN,unit:""};
      return {number,unit:"ok"};
    }
    if(unit.includes("μ"))tail=tail.replace(/(^|[\s·/(])u(?=[CmTNVsAF])/g,"$1μ");
    if(tail==="1"&&unit==="1"&&/\s$/.test(head))return {number,unit:"ok"};
    const key=unitKey(tail);
    if(key&&!scaled){
      const conversion=field.scales?.find(item=>item.convert&&unitKey(item.unit)===key);
      if(conversion)return {number:number/conversion.factor,unit:"ok"};
    }
    if(key&&key===unitKey(base)&&(!scaled||hasPower(head)))return {number:inFieldScale(number,head),unit:"ok"};
    // Sam „%” w polu bez procentów zostaje błędem zapisu, jak dotąd.
    return tail!=="%"&&looksLikeUnit(tail)?{number,unit:"other",typed:String(raw).trim().slice(end).trim()}:{number:NaN,unit:""};
  }
  return {number:NaN,unit:""};
}
const answerValue = (raw,field) => {
  const read=readAnswer(raw,field);
  return read.unit==="other"?NaN:read.number;
};
const unitMessage = (field,typed) => `Sprawdź jednostkę: wpisano „${typed}”, a pole wymaga ${field.unit?`„${field.unit}”`:"liczby bez jednostki"}.`;

function evaluate(task,answer){
  if(task.correct){
    const matches=task.correct.map((x,i)=>x===answer.values[i]);
    const count=matches.filter(Boolean).length;
    const score=task.method?null:task.max===2&&matches.length===3?Math.max(0,count-1):count===matches.length?task.max:0;
    return {matches,count,score};
  }
  const matches=task.fields.map((field,i)=>task.anyField&&!String(answer.values[i]??"").trim()
    ?null:matchesExpected(field,answerValue(answer.values[i],field)));
  return {matches,count:matches.filter(Boolean).length,score:null};
}

const near=(field,observed,target)=>{
  if(!Number.isFinite(observed)||!Number.isFinite(target))return false;
  if(field.tol===0)return observed===target;
  const rounding=4*Number.EPSILON*Math.max(Math.abs(observed),Math.abs(target));
  return Math.abs(observed-target)<=field.tol+rounding;
};
const matchesExpected=(field,observed)=>field.openRange
  ?observed>field.openRange[0]&&observed<field.openRange[1]
  :near(field,observed,field.expected)||field.acceptedValues?.includes(observed)===true;

function diagnose(field,n,scale){
  const common=Object.entries(field.common).find(([value])=>near(field,n,Number(value)));
  if(common)return common[1];
  if(scale){
    if(field.acceptPercent&&scale.unit==="%")return "Zapisz wynik jako ułamek albo dopisz znak %.";
    const format=field.unit||"ułamka";
    return `Wartość jest poprawna w ${scale.unit}. Pole wymaga ${format}: ${scale.factor>1?`podziel wynik przez ${scale.factor}`:`pomnóż wynik przez ${Math.round(1/scale.factor)}`}.`;
  }
  if(field.expected>0&&matchesExpected(field,-n))return "Wartość bezwzględna jest poprawna. Sprawdź znak w równaniu oraz to, jaką wielkość podajesz w tym polu.";
  return "Wynik różni się od klucza. Skorzystaj ze wskazówki i sprawdź zależność oraz jednostkę.";
}

let heroFor=null;
function themeVar(name,fallback){
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()||fallback;
}
function drawHero(name="Termodynamika"){
  if(!sectionInfo(name)?.diagram)return;
  const canvas=$("hero-diagram"), c=canvas.getContext("2d");
  if(!c||heroFor===name)return;
  heroFor=name;c.clearRect(0,0,canvas.width,canvas.height);
  const cGrid=themeVar("--border","#DDD6C9"), cAxis=themeVar("--ink","#171614"), cHeat=themeVar("--accent-heat","#B83B24"), cCke=themeVar("--accent-cke","#1B4D6E"), cOwn=themeVar("--accent-own","#235C46");
  c.strokeStyle=cGrid;c.lineWidth=1;
  for(let x=14;x<640;x+=29){c.beginPath();c.moveTo(x,7);c.lineTo(x,213);c.stroke();}
  for(let y=10;y<228;y+=29){c.beginPath();c.moveTo(14,y);c.lineTo(620,y);c.stroke();}
  c.strokeStyle=cAxis;c.lineWidth=1.5;
  c.beginPath();c.moveTo(67,18);c.lineTo(67,198);c.lineTo(615,198);c.stroke();
  function curve(points,color){
    c.strokeStyle=color;c.lineWidth=3.2;c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.stroke();
    points.forEach(([x,y])=>{c.beginPath();c.arc(x,y,4.8,0,Math.PI*2);c.fillStyle=color;c.fill();});
  }
  if(name==="Mechanika"){
    const pts=Array.from({length:9},(_,i)=>[112+i*55,40+158*((i*55)/440)**2]);
    c.setLineDash([6,7]);c.strokeStyle=cCke;c.lineWidth=2.4;c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.stroke();c.setLineDash([]);
    pts.forEach(([x,y])=>{c.beginPath();c.arc(x,y,4.8,0,Math.PI*2);c.fillStyle=cHeat;c.fill();});
    c.strokeStyle=cHeat;c.lineWidth=3;c.beginPath();c.moveTo(112,40);c.lineTo(190,40);c.stroke();
    c.beginPath();c.moveTo(190,40);c.lineTo(180,34);c.lineTo(180,46);c.closePath();c.fillStyle=cHeat;c.fill();
    c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("y",42,30);c.fillText("x",611,224);return;
  }
  if(name==="Grawitacja"){
    const cx=340,cy=112,a=210,b=82,f=Math.sqrt(a*a-b*b);
    c.strokeStyle=cCke;c.lineWidth=2.8;c.beginPath();c.ellipse(cx,cy,a,b,0,0,Math.PI*2);c.stroke();
    c.beginPath();c.arc(cx-f,cy,9,0,Math.PI*2);c.fillStyle=cAxis;c.fill();
    const t=2.2,px=cx+a*Math.cos(t),py=cy-b*Math.sin(t);
    c.setLineDash([5,6]);c.strokeStyle=cGrid;c.lineWidth=1.6;c.beginPath();c.moveTo(cx-f,cy);c.lineTo(px,py);c.stroke();c.setLineDash([]);
    const ux=cx-f-px,uy=cy-py,L=Math.hypot(ux,uy),ex=px+60*ux/L,ey=py+60*uy/L;
    c.strokeStyle=c.fillStyle=cHeat;c.lineWidth=3;c.beginPath();c.moveTo(px,py);c.lineTo(ex,ey);c.stroke();
    const ang=Math.atan2(uy,ux);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-12*Math.cos(ang-0.4),ey-12*Math.sin(ang-0.4));c.lineTo(ex-12*Math.cos(ang+0.4),ey-12*Math.sin(ang+0.4));c.closePath();c.fill();
    c.beginPath();c.arc(px,py,6,0,Math.PI*2);c.fill();
    c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("M",cx-f-10,cy+36);c.fillText("m",px-30,py-10);c.fillText("F",ex+8,ey+20);return;
  }
  if(name==="Prąd elektryczny"){
    c.strokeStyle=cAxis;c.lineWidth=3;c.lineJoin="round";
    c.beginPath();c.moveTo(310,190);c.lineTo(130,190);c.lineTo(130,40);c.lineTo(255,40);c.moveTo(375,40);c.lineTo(550,40);c.lineTo(550,190);c.lineTo(350,190);c.stroke();
    c.fillStyle="#FCFBF8";c.fillRect(255,24,120,32);c.strokeStyle=cCke;c.strokeRect(255,24,120,32);
    c.strokeStyle=cAxis;c.lineWidth=3;c.beginPath();c.moveTo(310,166);c.lineTo(310,214);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(350,176);c.lineTo(350,204);c.stroke();
    c.fillStyle=cHeat;[[200,40,1],[550,115,2],[450,190,3]].forEach(([x,y,d])=>{c.beginPath();if(d===1){c.moveTo(x+9,y);c.lineTo(x-7,y-8);c.lineTo(x-7,y+8);}else if(d===2){c.moveTo(x,y+9);c.lineTo(x-8,y-7);c.lineTo(x+8,y-7);}else{c.moveTo(x-9,y);c.lineTo(x+7,y-8);c.lineTo(x+7,y+8);}c.closePath();c.fill();});
    c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("R",306,100);c.fillText("ℰ",278,186);c.fillText("I",574,122);return;
  }
  if(name==="Elektrostatyka"){
    const P=[200,118],N=[480,118];
    c.strokeStyle=cCke;c.lineWidth=2;
    [-90,-55,-25,0,25,55,90].forEach(h=>{c.beginPath();c.moveTo(P[0]+22,P[1]+Math.sign(h)*Math.min(14,Math.abs(h)/5));c.quadraticCurveTo(340,P[1]+h*1.25,N[0]-22,N[1]+Math.sign(h)*Math.min(14,Math.abs(h)/5));c.stroke();});
    c.beginPath();c.moveTo(346,118+0);c.lineTo(334,111);c.lineTo(334,125);c.closePath();c.fillStyle=cCke;c.fill();
    [[P,"+",cHeat],[N,"−",cAxis]].forEach(([q,s,col])=>{c.beginPath();c.arc(...q,20,0,Math.PI*2);c.fillStyle=col;c.fill();c.fillStyle="#FCFBF8";c.font="bold 26px Georgia";c.textAlign="center";c.fillText(s,q[0],q[1]+9);c.textAlign="start";});
    return;
  }
  if(name==="Drgania"){
    const pts=Array.from({length:111},(_,i)=>[67+i*5,108-78*Math.sin(i*5/88)*Math.exp(-i*5/1400)]);
    c.strokeStyle=cGrid;c.setLineDash([5,6]);c.lineWidth=1.4;c.beginPath();c.moveTo(67,108);c.lineTo(615,108);c.stroke();c.setLineDash([]);
    c.strokeStyle=cCke;c.lineWidth=3;c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.stroke();
    const peak=pts.find(([x])=>x>=67+88*Math.PI/2);c.beginPath();c.arc(...peak,5.5,0,Math.PI*2);c.fillStyle=cHeat;c.fill();
    c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("x",42,30);c.fillText("t",611,224);c.fillText("A",peak[0]-8,peak[1]-14);return;
  }
  if(name==="Bryła sztywna"){
    const cx=300,cy=112,r=78;
    c.strokeStyle=cAxis;c.lineWidth=1.5;c.beginPath();c.moveTo(67,198);c.lineTo(615,198);c.stroke();
    c.strokeStyle=cCke;c.lineWidth=2.8;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
    c.lineWidth=1.6;[0.5,0.5+Math.PI/2].forEach(a=>{c.beginPath();c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));c.lineTo(cx-r*Math.cos(a),cy-r*Math.sin(a));c.stroke();});
    const vec=(x,y,dx)=>{c.strokeStyle=c.fillStyle=cHeat;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx-10,y);c.stroke();c.beginPath();c.moveTo(x+dx,y);c.lineTo(x+dx-12,y-6);c.lineTo(x+dx-12,y+6);c.closePath();c.fill();};
    vec(cx,cy-r,200);vec(cx,cy,100);
    [[cx,cy],[cx,cy+r],[cx,cy-r]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fillStyle=cHeat;c.fill();});
    c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("2v",cx+176,cy-r-12);c.fillText("v",cx+80,cy-10);c.fillText("ω",cx-34,cy-24);return;
  }
  if(name==="Metody i pomiary"){
    const pts=[[130,164,18],[225,138,15],[320,104,19],[415,82,16],[510,50,18]];
    c.strokeStyle=cCke;c.lineWidth=2.6;c.beginPath();c.moveTo(95,176);c.lineTo(565,36);c.stroke();
    c.setLineDash([5,5]);c.strokeStyle=cHeat;c.lineWidth=1.8;
    c.beginPath();c.moveTo(225,137);c.lineTo(415,137);c.lineTo(415,81);c.stroke();c.setLineDash([]);
    c.strokeStyle=cAxis;c.lineWidth=1.8;
    pts.forEach(([x,y,e])=>{c.beginPath();c.moveTo(x,y-e);c.lineTo(x,y+e);c.moveTo(x-5,y-e);c.lineTo(x+5,y-e);c.moveTo(x-5,y+e);c.lineTo(x+5,y+e);c.stroke();c.beginPath();c.arc(x,y,4.8,0,Math.PI*2);c.fillStyle=cHeat;c.fill();});
    c.font="italic 22px Georgia";c.fillStyle=cAxis;c.fillText("y",42,30);c.fillText("x",611,222);
    c.font="italic 19px Georgia";c.fillStyle=cHeat;c.fillText("Δx",310,160);c.fillText("Δy",425,114);return;
  }
  if(name==="Magnetyzm"){
    c.clearRect(0,0,canvas.width,canvas.height);
    c.strokeStyle=cGrid;c.lineWidth=1;
    for(let x=14;x<640;x+=29){c.beginPath();c.moveTo(x,7);c.lineTo(x,213);c.stroke();}
    for(let y=10;y<228;y+=29){c.beginPath();c.moveTo(14,y);c.lineTo(620,y);c.stroke();}
    c.strokeStyle=cCke;c.lineWidth=1.6;
    for(let x=72;x<=572;x+=70){for(let y=46;y<=188;y+=56){c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x+5,y+5);c.moveTo(x+5,y-5);c.lineTo(x-5,y+5);c.stroke();}}
    const cx=320,cy=188,r=126;
    c.setLineDash([7,6]);c.strokeStyle=cAxis;c.lineWidth=2.6;c.beginPath();c.arc(cx,cy,r,Math.PI*1.12,Math.PI*1.88);c.stroke();c.setLineDash([]);
    const ang=Math.PI*1.36,px=cx+r*Math.cos(ang),py=cy+r*Math.sin(ang);
    const arrow=(x1,y1,x2,y2,col)=>{const a=Math.atan2(y2-y1,x2-x1);c.strokeStyle=c.fillStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-12*Math.cos(a-0.4),y2-12*Math.sin(a-0.4));c.lineTo(x2-12*Math.cos(a+0.4),y2-12*Math.sin(a+0.4));c.closePath();c.fill();};
    c.strokeStyle=c.fillStyle=cHeat;
    arrow(px,py,px-Math.sin(ang)*78,py+Math.cos(ang)*78,cCke);
    arrow(px,py,px-Math.cos(ang)*62,py-Math.sin(ang)*62,cHeat);
    c.beginPath();c.arc(px,py,11,0,Math.PI*2);c.fillStyle=cHeat;c.fill();
    c.fillStyle="#FCFBF8";c.font="bold 17px Georgia";c.textAlign="center";c.fillText("−",px,py+5);c.textAlign="start";
    c.font="italic 20px Georgia";c.fillStyle=cCke;c.fillText("v",px+64,py-34);c.fillStyle=cHeat;c.fillText("F",px+32,py+62);c.font="13px Georgia";c.fillText("L",px+46,py+66);
    c.font="italic 22px Georgia";c.fillStyle=cAxis;c.fillText("B",582,42);return;
  }
  if(name==="Fale i optyka"){
    c.clearRect(0,0,canvas.width,canvas.height);
    c.strokeStyle=cGrid;c.lineWidth=1;
    for(let x=14;x<640;x+=29){c.beginPath();c.moveTo(x,7);c.lineTo(x,213);c.stroke();}
    for(let y=10;y<228;y+=29){c.beginPath();c.moveTo(14,y);c.lineTo(620,y);c.stroke();}
    const bx=160,s1=82,s2=142,sx=470;
    c.strokeStyle=cAxis;c.lineWidth=5;c.beginPath();c.moveTo(bx,18);c.lineTo(bx,s1-9);c.moveTo(bx,s1+9);c.lineTo(bx,s2-9);c.moveTo(bx,s2+9);c.lineTo(bx,206);c.stroke();
    c.save();c.beginPath();c.rect(bx+2,16,sx-bx-2,192);c.clip();
    [28,56,84,112,140,168,196,224,252,280].forEach(rad=>{
      c.strokeStyle=cCke;c.globalAlpha=Math.max(0.22,0.85-rad/360);c.lineWidth=1.8;
      c.beginPath();c.arc(bx,s1,rad,-Math.PI/2,Math.PI/2);c.stroke();
      c.beginPath();c.arc(bx,s2,rad,-Math.PI/2,Math.PI/2);c.stroke();
    });
    c.restore();c.globalAlpha=1;
    c.strokeStyle=cAxis;c.lineWidth=2.2;c.beginPath();c.moveTo(sx,16);c.lineTo(sx,208);c.stroke();
    c.strokeStyle=cHeat;c.lineWidth=2.8;c.beginPath();
    for(let y=18;y<=206;y+=2){const u=(y-112)/26,inten=Math.cos(u*Math.PI/2)**2*Math.exp(-u*u*0.09);const px=sx+8+inten*96;if(y===18)c.moveTo(px,y);else c.lineTo(px,y);}
    c.stroke();
    c.font="italic 19px Georgia";c.fillStyle=cHeat;c.fillText("I(y)",542,38);
    c.fillStyle=cAxis;c.fillText("d",bx-24,118);return;
  }
  if(name==="Fizyka atomowa"){
    c.clearRect(0,0,canvas.width,canvas.height);
    c.strokeStyle=cGrid;c.lineWidth=1;
    for(let x=14;x<640;x+=29){c.beginPath();c.moveTo(x,7);c.lineTo(x,213);c.stroke();}
    for(let y=10;y<228;y+=29){c.beginPath();c.moveTo(14,y);c.lineTo(620,y);c.stroke();}
    const levels=[[1,188,"-13,6 eV"],[2,98,"-3,4 eV"],[3,62,"-1,5 eV"],[4,42,"-0,85 eV"]];
    levels.forEach(([n,y,ev])=>{
      c.strokeStyle=n===2?cCke:cAxis;c.lineWidth=n<=3?2.6:1.8;
      c.beginPath();c.moveTo(118,y);c.lineTo(445,y);c.stroke();
      c.font="15px Georgia";c.fillStyle=cAxis;c.fillText(`n=${n}`,72,y+5);
      c.font="13px Georgia";c.fillStyle=cCke;c.fillText(ev,458,y+5);
    });
    c.strokeStyle=c.fillStyle=cHeat;c.lineWidth=3;c.beginPath();c.moveTo(265,62);c.lineTo(265,98);c.stroke();
    c.beginPath();c.moveTo(265,98);c.lineTo(258,86);c.lineTo(272,86);c.closePath();c.fill();
    c.beginPath();
    for(let i=0;i<=80;i++){const x=278+i*1.85,y=80-11*Math.sin(i*0.42)*Math.sin(Math.PI*i/80);if(i===0)c.moveTo(x,y);else c.lineTo(x,y);}
    c.strokeStyle=cHeat;c.lineWidth=2.5;c.stroke();
    c.beginPath();c.moveTo(430,80);c.lineTo(418,74);c.lineTo(418,86);c.closePath();c.fillStyle=cHeat;c.fill();
    c.font="italic 20px Georgia";c.fillText("hf",342,60);return;
  }
  if(name==="Fizyka jądrowa"){
    const pts=Array.from({length:96},(_,i)=>[67+i*5.5,198-156*Math.pow(0.5,(i*5.5)/152)]);
    c.strokeStyle=cCke;c.lineWidth=3;c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.stroke();
    [1,2,3].forEach(k=>{
      const x=67+k*152,y=198-156*Math.pow(0.5,k);
      c.setLineDash([5,5]);c.strokeStyle=cHeat;c.lineWidth=1.5;
      c.beginPath();c.moveTo(67,y);c.lineTo(x,y);c.lineTo(x,198);c.stroke();c.setLineDash([]);
      c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fillStyle=cHeat;c.fill();
      c.font="14px Georgia";c.fillStyle=cAxis;c.fillText(k===1?"T₁/₂":`${k}T₁/₂`,x-16,218);
    });
    c.font="13px Georgia";c.fillStyle=cAxis;c.fillText("1",48,46);c.fillText("½",46,125);c.fillText("¼",46,163);c.fillText("⅛",46,184);
    c.font="italic 19px Georgia";c.fillText("N/N₀",12,26);c.fillText("t",610,218);return;
  }
  curve([[112,170],[223,82],[427,82],[552,32]],cHeat);
  curve([[112,170],[223,132],[427,132],[552,63]],cCke);
  c.font="italic 24px Georgia";c.fillStyle=cAxis;c.fillText("T",42,30);c.fillText("t",611,224);
}

function syncLevelUi(){
  const lvl=activeLevel();
  document.body.dataset.level=lvl;
  document.querySelectorAll("#level-switch [data-level-pick]").forEach(btn=>{
    btn.setAttribute("aria-pressed",String(btn.dataset.levelPick===lvl));
  });
}
function renderChrome(){
  syncLevelUi();
  if(state.view==="home"){
    document.body.dataset.view="home";
    document.body.dataset.mode=state.exam?"exam":"study";
    document.title="fizLOGOS · Strona startowa";
    $("home-view").hidden=false;
    $("course-view").hidden=true;
    $("toc-toggle").hidden=true;
    $("home-open")?.setAttribute("aria-pressed","true");
    if(typeof cleanupSimLab==="function")cleanupSimLab();
    renderHome();
    updateProgress();
    return;
  }
  document.body.dataset.view="course";
  $("home-view").hidden=true;
  $("course-view").hidden=false;
  $("toc-toggle").hidden=false;
  $("home-open")?.setAttribute("aria-pressed","false");
  const b=bundles[state.topic], sec=sectionInfo(sectionOf(state.topic));
  state.lastTopic[sec.name]=state.topic;
  document.title=`fizLOGOS · ${sec.name}`;
  $("section-title").textContent=sec.name;
  const hero=$("hero-diagram").closest(".hero-inner");
  hero.classList.toggle("hero-inner-without-diagram",!sec.diagram);
  hero.querySelector(".hero-art").hidden=!sec.diagram;
  drawHero(sec.name);
  $("section-eyebrow").textContent=`${activeLevel()==="pp"?"Fizyka podstawowa":"Matura z fizyki"} · Dział ${sec.dzial}`;
  const visSecs=visibleSections();
  $("sections").innerHTML=visSecs.length>1?`<button type="button" class="section-switch" data-open-sections aria-controls="toc">Wszystkie działy (${visSecs.length}) ▾</button>`:"";
  if(location.hash!==`#${sec.slug}`)try{history.replaceState(null,"",`#${sec.slug}`);}catch{/* plik lokalny */}
  $("topic-tag").textContent=`§ ${topicDottedOf(state.topic)} · ${b.tag}`;
  $("topic-title").textContent=b.title;
  $("transfer").textContent=b.transfer??"";
  const part=partOf(state.topic), theory=part==="theory";
  $("part-tabs").innerHTML=stepsOf(state.topic).map((step,i)=>{
    const bad=stepBad(state.topic,step), done=stepDone(state.topic,step)?(bad?"bad":"true"):"false";
    const isTheory=step==="theory";
    const secCnt=isTheory?(intros[state.topic].html.match(/<h4>/g)||[]).length:0;
    const hasSim=isTheory&&typeof SIMS!=="undefined"&&Boolean(SIMS[bundles[state.topic].code]);
    const info=isTheory?`${secCnt} sekcji · plansze${hasSim?" + symulacja":""}`:`${sideAttempts(state.topic,step)}/${bundles[state.topic][step].tasks.length} sprawdzone${bad?` · ${sideBad(state.topic,step)} do poprawy`:""}`;
    return `${i?'<span class="part-arrow" aria-hidden="true">→</span>':""}<button type="button" class="${isTheory?"is-theory-tab":""}" data-part="${step}" aria-pressed="${step===part}" data-done="${done}">
      <span class="part-no">${done==="true"?"✓":done==="bad"?"✗":i+1}</span><span><strong><span class="wide-label">${stepName(state.topic,step)}</span><span class="narrow-label">${stepName(state.topic,step,true)}</span></strong><small>${info}</small></span></button>`;
  }).join("");
  const strip=$("part-tabs"), current=strip.querySelector('[aria-pressed="true"]');
  if(current&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft+=current.getBoundingClientRect().left-strip.getBoundingClientRect().left-24;
  $("compare").hidden=theory||!canCompare()||!["cke","own"].includes(part);
  $("compare").setAttribute("aria-pressed",state.compare);
  $("panels").hidden=theory;
  $("bridge").hidden=theory||state.exam||!b.transfer||!canCompare()||sideAttempts(state.topic,"cke")+sideAttempts(state.topic,"own")<b.cke.tasks.length+b.own.tasks.length;
  const next=nextStep();
  $("next-step").hidden=theory||!next;
  $("next-step").innerHTML=next?`<button type="button" class="check" data-go="${next.topic}:${next.part}">Dalej: ${rich(next.label)} <span aria-hidden="true">→</span></button>`:"";
  renderIntro();
  if(typeof renderSimLab==="function"){
    if(theory&&!state.exam&&SIMS[bundles[state.topic].code])renderSimLab(state.topic,$("sim-lab"));
    else{cleanupSimLab();$("sim-lab").hidden=true;$("sim-lab").replaceChildren();}
  }
  renderScienceLesson();
  renderToc();
  document.body.dataset.mode=state.exam?"exam":"study";
  document.body.dataset.section=sec.slug;
  $("mode").setAttribute("aria-pressed",String(state.exam));
  $("mode").setAttribute("aria-label",state.exam?"Tryb egzaminu — kliknij, aby wrócić do trybu nauki":"Tryb nauki — kliknij, aby włączyć tryb egzaminu");
  const pill=$("mode-pill");
  if(pill)pill.textContent=state.exam?"Tryb egzaminu":"Tryb nauki";
  updateProgress();
}

const tocOpen=new Set();
let tocQuery="";
const sectionsOf = topic => (intros[topic]?.html.match(/<h4>.*?<\/h4>/g)??[]).map(h=>h.slice(4,-5));
function ensureTocShell(){
  const toc=$("toc");
  if(toc.querySelector("#toc-tree"))return;
  toc.innerHTML=`<div class="toc-head"><strong>Spis treści</strong><button type="button" class="toc-close" data-toc-close aria-label="Zamknij spis treści">×</button></div>
  <div class="toc-search-wrap"><input type="search" id="toc-search" placeholder="Szukaj działu lub tematu…" aria-label="Szukaj działu lub tematu" autocomplete="off"></div>
  <div id="toc-tree" class="toc-tree"></div>`;
  toc.querySelector("#toc-search").addEventListener("input",event=>{
    tocQuery=event.target.value;
    renderToc();
  });
}
function clearTocQuery(){
  if(!tocQuery)return;
  tocQuery="";
  const inp=$("toc-search");
  if(inp)inp.value="";
}
function renderToc(){
  ensureTocShell();
  const part=partOf(state.topic), toc=$("toc"), tree=$("toc-tree");
  toc.querySelectorAll("details[data-topic-toc]").forEach(node=>node.querySelector("summary").getAttribute("aria-current")==="true"?tocOpen.delete(node.dataset.topicToc):node.open?tocOpen.add(node.dataset.topicToc):tocOpen.delete(node.dataset.topicToc));
  const item=(t,step)=>step==="theory"
    ?sectionsOf(t).map((title,i)=>`<li><button type="button" data-toc-go="${t}:theory" data-section="${i}">${title}</button></li>`).join("")
    :bundles[t][step].tasks.map((task,j)=>`<li><button type="button" data-toc-go="${t}:${step}" data-subtask="${j}" aria-current="${t===state.topic&&step===part&&!state.compare&&j===(Number.isInteger(state.tabs[`${t}-${step}`])?state.tabs[`${t}-${step}`]:0)?"true":"false"}"><span class="toc-id">${task.id}</span> ${rich(task.title)}${state.attempted[`${t}-${step}-${j}`]?" "+markOf(taskStatus(`${t}-${step}-${j}`),"toc-done"):""}</button></li>`).join("");
  const current=sectionOf(state.topic);
  const visSecs=visibleSections();
  const rawQ=tocQuery.trim(), q=normSearch(rawQ);
  const renderTopicItem=t=>{
    const b=bundles[t], steps=stepsOf(t), done=steps.filter(step=>stepDone(t,step)).length;
    const isOpen=!q?(t===state.topic||tocOpen.has(String(t))):(t===state.topic);
    return `<li><details data-topic-toc="${t}" ${isOpen?"open":""}><summary data-topic-sum="${t}" aria-current="${t===state.topic}"${t===state.topic?' class="toc-current"':""}><span class="toc-no">${topicDottedOf(t)}</span><span class="toc-title">${rich(b.title)}</span><small>${done===steps.length?"ukończony":`${done}/${steps.length} kroków`}</small></summary>
    <ol class="toc-steps">${steps.map(step=>`<li><button type="button" class="toc-step" data-toc-go="${t}:${step}" aria-current="${t===state.topic&&step===part?"location":"false"}">${stepName(t,step)}${stepDone(t,step)?" "+markOf(stepBad(t,step)?"bad":"ok","toc-done"):""}</button>
      ${t===state.topic&&step===part?`<ol class="toc-items">${item(t,step)}</ol>`:""}</li>`).join("")}</ol></details></li>`;
  };
  const groups=[];
  for(const sec of visSecs){
    const topics=visibleTopicsIn(sec.name);
    const secMatches=!q||normSearch(sec.name).includes(q)||sec.dzial.toLowerCase()===q;
    const matchedTopics=q?topics.filter(t=>normSearch(bundles[t].title).includes(q)||normSearch(bundles[t].code).includes(q)||topicDottedOf(t).includes(q)):topics;
    if(q&&!secMatches&&!matchedTopics.length)continue;
    const isCurrentSec=sec.name===current;
    const isExpanded=Boolean(q?true:isCurrentSec);
    const listToShow=q&&!secMatches?matchedTopics:topics;
    groups.push(`<div class="toc-mod-group${isExpanded?" is-open":""}">
      <div class="toc-sections" role="group" aria-label="Dział ${sec.dzial}">
        <button type="button" class="toc-mod-row" data-section-go="${esc(sec.name)}" aria-pressed="${isCurrentSec}" aria-expanded="${isExpanded}">${sec.dzial}.&nbsp;<span class="toc-sec-name">${esc(sec.name)}</span><span class="toc-sec-chev" aria-hidden="true">${isExpanded?"▾":"›"}</span></button>
      </div>
      ${isExpanded?`<ol class="toc-topics">${listToShow.map(renderTopicItem).join("")}</ol>`:""}
    </div>`);
  }
  tree.innerHTML=groups.length?groups.join(""):`<div class="toc-empty">Brak wyników dla „${esc(rawQ)}”.</div>`;
  spyToc();
}
function spyToc(){
  const part=partOf(state.topic);
  if(part!=="theory"){
    const task=bundles[state.topic][part].tasks[selected(part)];
    $("toc-where").textContent=state.compare?`Temat ${numOf(state.topic)} · zadania`:`${stepName(state.topic,part,true)} ${task.id} ${plain(task.title)}`;return;
  }
  const line=$("part-tabs").getBoundingClientRect().bottom+60;
  const heads=[...$("topic-intro").querySelectorAll("h4")];
  let current=0;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<line)current=i;});
  $("toc-where").textContent=sectionsOf(state.topic)[current].replace(/<[^>]+>/g,"");
  const buttons=$("toc").querySelectorAll("[data-section]");
  buttons.forEach(btn=>btn.setAttribute("aria-current","false"));
  [...buttons].find(btn=>btn.dataset.tocGo===`${state.topic}:theory`&&Number(btn.dataset.section)===current)?.setAttribute("aria-current","true");
}
function setToc(open){
  $("toc").classList.toggle("open",open);document.body.classList.toggle("toc-open",open);$("toc-toggle").setAttribute("aria-expanded",open);
  if(open){renderToc();$("toc").querySelector('button[aria-current="true"],button[aria-current="location"]')?.scrollIntoView({block:"center"});}
}
$("toc-toggle").addEventListener("click",()=>setToc(!$("toc").classList.contains("open")));
document.addEventListener("click",event=>{if($("toc").classList.contains("open")&&!event.target.closest("#toc,#toc-toggle,[data-open-sections]"))setToc(false);});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("toc").classList.contains("open")){setToc(false);$("toc-toggle").focus();}});
let spyQueued=false;
window.addEventListener("scroll",()=>{if(spyQueued)return;spyQueued=true;requestAnimationFrame(()=>{spyQueued=false;spyToc();});},{passive:true});
$("toc").addEventListener("click",event=>{
  if(event.target.closest("[data-toc-close]")){setToc(false);$("toc-toggle").focus();return;}
  const sec=event.target.closest("[data-section-go]");
  if(sec){clearTocQuery();goSection(sec.dataset.sectionGo);renderToc();return;}
  const sum=event.target.closest("summary[data-topic-sum]");
  if(sum){
    const t=Number(sum.dataset.topicSum);
    if(t!==state.topic){event.preventDefault();clearTocQuery();goTo(t,entryPart(t));setToc(false);}
    else if(tocQuery){clearTocQuery();renderToc();}
    return;
  }
  const btn=event.target.closest("[data-toc-go]");if(!btn)return;
  const [t,part]=btn.dataset.tocGo.split(":"), topic=Number(t);
  clearTocQuery();
  if(btn.dataset.subtask!==undefined)state.tabs[`${topic}-${part}`]=Number(btn.dataset.subtask);
  goTo(topic,part);
  const offset=$("part-tabs").getBoundingClientRect().height+12;
  let target=null;
  if(btn.dataset.section!==undefined)target=$("topic-intro").querySelectorAll("h4")[Number(btn.dataset.section)];
  if(btn.dataset.subtask!==undefined)target=document.querySelector(`#panels [data-side="${part}"]`);
  if(target)window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-offset});
  setToc(false);
});
function goSection(name){
  if(name===sectionOf(state.topic))return;
  const saved=state.lastTopic[name], vis=visibleTopicsIn(name);
  const t=validTopic(saved)&&sectionOf(saved)===name&&isTopicVisibleInLevel(saved)?saved:(vis[0]??topicsIn(name)[0]);
  goTo(t,entryPart(t),{scroll:false});
  window.scrollTo({top:0});
}
$("sections").addEventListener("click",event=>{if(event.target.closest("[data-open-sections]")){setToc(true);$("toc").scrollTop=0;}});
const FIG_STYLE_KEY="fizlogos.figstyle.v1";
function readFigStyle(){try{const v=localStorage.getItem(FIG_STYLE_KEY);return v==="feynman"?"feynman":"quanta";}catch{return"quanta";}}
function applyFigStyle(box,next){
  const val=next==="feynman"?"feynman":"quanta";
  try{localStorage.setItem(FIG_STYLE_KEY,val);}catch{/* plik lokalny */}
  box.querySelectorAll("figure[data-fig-style]").forEach(f=>{
    f.dataset.figStyle=val;
    f.querySelectorAll("[data-fig-style-pick]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.figStylePick===val)));
  });
  box.querySelectorAll("[data-global-fig-style]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.globalFigStyle===val)));
}
function addFigPlayButton(bar,svg){
  const btn=document.createElement("button");
  btn.type="button";btn.className="quiet fig-play";
  let paused=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sync=()=>{
    if(paused){svg.pauseAnimations();svg.setCurrentTime(1.2);}else svg.unpauseAnimations();
    btn.textContent=paused?"Odtwórz":"Pauza";
  };
  btn.addEventListener("click",()=>{
    paused=!paused;
    if(paused)svg.pauseAnimations();else svg.unpauseAnimations();
    btn.textContent=paused?"Odtwórz":"Pauza";
  });
  bar.prepend(btn);
  sync();
}
function bindDualFigures(box){
  const active=readFigStyle();
  box.querySelectorAll("svg[data-dual-style]").forEach(svg=>{
    const fig=svg.closest("figure");
    if(!fig)return;
    fig.dataset.figStyle=active;
    if(fig.querySelector(".fig-style-bar"))return;
    const bar=document.createElement("div");
    bar.className="fig-style-bar";
    bar.innerHTML=`<span class="fig-style-label">Styl planszy</span><div class="fig-style-switch" role="group" aria-label="Styl planszy"><button type="button" data-fig-style-pick="quanta" aria-pressed="${active==="quanta"}">Quanta</button><button type="button" data-fig-style-pick="feynman" aria-pressed="${active==="feynman"}">Feynman</button></div>`;
    bar.addEventListener("click",e=>{
      const btn=e.target.closest("[data-fig-style-pick]");
      if(btn)applyFigStyle(box,btn.dataset.figStylePick);
    });
    fig.insertBefore(bar,svg);
    if(svg.querySelector(".fig-motion"))addFigPlayButton(bar,svg);
  });
  box.querySelector(".theory-spotlight-bar")?.addEventListener("click",e=>{
    const btn=e.target.closest("[data-global-fig-style]");
    if(btn){applyFigStyle(box,btn.dataset.globalFigStyle);return;}
    if(e.target.closest("[data-scroll-sim]")){
      const sim=$("sim-lab");
      if(sim&&!sim.hidden)sim.scrollIntoView({behavior:"smooth",block:"start"});
    }
  });
}

function renderIntro(){
  const box=$("topic-intro"), intro=intros[state.topic];
  box.hidden=!intro||partOf(state.topic)!=="theory";
  if(box.hidden){box.replaceChildren();return;}
  const firstSide=sidesOf(bundles[state.topic])[0];
  const label=firstSide==="own"?"Zadania fizLOGOS":bundles[state.topic][firstSide].book?"Zbiór CKE 2015":"Zadania CKE";
  const figCnt=(intro.html.match(/<svg\b/g)||[]).length;
  const figWord=figCnt===1?"plansza":figCnt<5?"plansze":"plansz";
  const hasSim=typeof SIMS!=="undefined"&&Boolean(SIMS[bundles[state.topic].code]);
  const activeStyle=readFigStyle();
  const spotlight=`<div class="theory-spotlight-bar">
    <div class="theory-spotlight-meta">
      <span class="theory-badge">Ilustrowana teoria</span>
      <span class="theory-meta-text">${figCnt?`${figCnt} ${figWord}`:""}${figCnt&&hasSim?" · ":""}${hasSim?"symulacja powyżej":""}</span>
    </div>
    <div class="theory-spotlight-actions">
      ${hasSim?'<button type="button" class="theory-jump-btn" data-scroll-sim>↑ Symulacja</button>':""}
      ${figCnt?`<div class="fig-style-switch" role="group" aria-label="Styl wszystkich plansz w temacie"><button type="button" data-global-fig-style="quanta" aria-pressed="${activeStyle==="quanta"}">Quanta</button><button type="button" data-global-fig-style="feynman" aria-pressed="${activeStyle==="feynman"}">Feynman</button></div>`:""}
    </div>
  </div>`;
  box.innerHTML=`<div class="intro-box">${spotlight}<div class="intro-body">${intro.html}</div>
    <div class="intro-next"><button type="button" class="check" data-go="${state.topic}:${firstSide}">Dalej: ${label} <span aria-hidden="true">→</span></button></div></div>`;
  bindDualFigures(box);
}

function renderScienceLesson(){
  const lesson=$("science-lesson"), work=state.topic===T_WORK;
  lesson.hidden=(state.topic!==T_MELT&&!work)||state.exam||partOf(state.topic)==="theory"||(state.topic===T_MELT&&attemptsIn(T_MELT)===0);
  if(lesson.hidden){lesson.replaceChildren();return;}
  const steps=work?workPhases:meltingPhases, index=work?state.workPhase:state.phase;
  const p=steps[index], image="own-2";
  const caption=work?p.caption:`Zaznaczony ${p.interval.replace("Odcinek","odcinek")}`;
  const alt="Temperatura próbki. AB: wzrost od 20 do 30°C. BC: stałe 30°C. CD: wzrost od 30 do 40°C.";
  lesson.innerHTML=`<section class="melting-lesson ${work?"work-lesson":""}" aria-labelledby="phase-title">
    <div class="phase-copy">
      <p class="phase-label">${work?"Podstawy pracy i bilansu energii":"Wykres temperatury w funkcji czasu"}</p>
      <div class="phase-switch" aria-label="${work?"Stany i drogi na wykresie":"Etap ogrzewania"}">${steps.map((step,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===index}">${step.label}</button>`).join("")}</div>
      <div class="phase-content" aria-live="polite">
        <p class="phase-interval">${rich(p.interval)}</p><h3 id="phase-title">${rich(p.title)}</h3>
        <p>${rich(p.text)}</p><p class="phase-equation"><strong>${rich(p.eq)}</strong><span>${rich(p.meaning)}</span></p>
      </div>
    </div>
    <figure class="phase-chart">
      <div>${work?lessonFigures[p.figure].replace("<svg ",`<svg aria-label="${esc(plain(p.caption))}" `):
        `<img src="${ART[image]}" alt="${alt}"><span class="phase-window" style="--start:${p.start}%;--span:${p.end-p.start}%;" aria-hidden="true"></span>`}</div>
      <figcaption>${rich(work?caption:`${caption} · wykres z zadania fizLOGOS`)}</figcaption>
    </figure>
  </section>`;
}

function updateProgress(){
  if(state.view==="home"){
    const n=allKeys.filter(key=>state.answers[key]?.checked).length;
    $("progress").textContent=`${n} / ${allKeys.length} oddanych`;
    const fill=$("progress-fill");
    if(fill)fill.style.width=`${allKeys.length?(n/allKeys.length)*100:0}%`;
    if(typeof refreshTrainerBadge==="function")refreshTrainerBadge();
    return;
  }
  const own=new Set(topicsIn(sectionOf(state.topic)).map(String)), keys=allKeys.filter(key=>own.has(key.split("-")[0]));
  const n=keys.filter(key=>state.answers[key]?.checked).length;
  $("progress").textContent=`${n} / ${keys.length} oddanych`;
  const fill=$("progress-fill");
  if(fill)fill.style.width=`${keys.length?(n/keys.length)*100:0}%`;
  if(typeof refreshTrainerBadge==="function")refreshTrainerBadge();
}

const blocksHtml = (list,cls) => (list||[]).map(b=>b.t==="table"?`<div class="intro-table"><table>${b.rows.map((r,i)=>`<tr>${r.map(c=>i||b.head===false?`<td>${rich(c)}</td>`:`<th>${rich(c)}</th>`).join("")}</tr>`).join("")}</table></div>`:`<p class="${cls}">${rich(b.x)}</p>`).join("");
const figList = list => {
  const arr=list||[];
  if(!arr.length)return "";
  if(arr.length===1)return diagram(arr[0].key,arr[0].alt);
  return `<div class="fig-grid" data-count="${arr.length}">${arr.map(f=>diagram(f.key,f.alt)).join("")}</div>`;
};
function fitFigGrids(root){
  if(!root)return;
  root.querySelectorAll(".fig-grid .diagram img").forEach(img=>{
    const mark=()=>{
      const w=img.naturalWidth,h=img.naturalHeight;
      if(!w||!h)return;
      const ratio=w/h;
      img.closest(".diagram")?.classList.toggle("is-wide",ratio>=2.1||(w>=640&&ratio>=1.05));
    };
    if(img.complete&&img.naturalWidth)mark();
    else img.addEventListener("load",mark,{once:true});
  });
}
function isChoiceFigTask(task){
  if(!task?.correct||task.correct.length!==1||!Array.isArray(task.promptFigs)||task.promptFigs.length<2)return false;
  const choices=task.rowChoices?.[0]||task.choices||[];
  if(choices.length!==task.promptFigs.length)return false;
  return Boolean(task.choiceFigs||/\.png\b/i.test(task.options?.[0]||""));
}
function parseLabeledOptions(line,choices){
  if(!line||!Array.isArray(choices)||choices.length<2||/\.png\b/i.test(line))return null;
  const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const pattern=choices.map((ch,idx)=>`${idx?"\\s*,\\s*":"^"}${escRe(ch)}\\s*[–—-]\\s*(.+?)`).join("")+"$";
  const m=String(line).trim().match(new RegExp(pattern));
  if(!m)return null;
  return choices.map((ch,idx)=>({ch,text:m[idx+1].trim().replace(/,$/,"")}));
}
function diagram(key,alt,extra=""){
  return `<button class="diagram ${extra}" type="button" data-zoom="${key}" aria-label="Powiększ wykres">
    <img alt="${esc(plain(alt))}" src="${ART[key]}"><span class="zoom-icon" aria-hidden="true">+</span></button>`;
}

function choicesMarkup(task,answer,side){
  if(isChoiceFigTask(task)){
    const choices=task.rowChoices?.[0]||task.choices;
    const legend=task.options?.[0]&&!/\.png\b/i.test(task.options[0])?task.options[0]:"Wybierz właściwy rysunek";
    return `<div class="choice-list"><fieldset class="choice-row choice-row-figs"><legend class="choice-fig-legend">${rich(legend)}</legend><div class="choice-fig-grid">${choices.map((ch,j)=>{
      const fig=task.promptFigs[j];
      const altTxt=`Wariant ${ch}: ${plain(fig.alt)}`;
      return `<div class="choice-fig-card">
        <label class="choice-fig-option"><input type="radio" name="${side}-0" value="${ch}" data-value="0" ${answer.values[0]===ch?"checked":""} aria-label="${ch}">
          <span class="choice-fig-card-inner"><span class="choice-fig-badge">${ch}</span><span class="choice-fig-media"><img alt="${esc(altTxt)}" src="${ART[fig.key]}"></span></span>
        </label>
        <button type="button" class="choice-fig-zoom" data-zoom="${fig.key}" data-alt="${esc(altTxt)}" aria-label="Powiększ wariant ${ch}">+</button>
      </div>`;
    }).join("")}</div></fieldset></div>`;
  }
  return `<div class="choice-list">${task.options.map((line,i)=>{
    const choices=task.rowChoices?.[i]||task.choices||["P","F"];
    const parsed=parseLabeledOptions(line,choices);
    if(parsed){
      const maxLen=Math.max(...parsed.map(o=>plain(o.text).length));
      const gridCls=choices.length===3&&maxLen<=28?"is-three-col":(choices.length===2||choices.length===4)&&maxLen<=44?"is-two-col":"is-one-col";
      return `<fieldset class="choice-row choice-row-cards"><legend class="sr-only">${rich(line)}</legend><div class="choice-card-grid ${gridCls}">${parsed.map(o=>`<label class="choice-card"><input type="radio" name="${side}-${i}" value="${o.ch}" data-value="${i}" ${answer.values[i]===o.ch?"checked":""} aria-label="${o.ch}"><span class="choice-card-inner"><span class="choice-card-key">${o.ch}</span><span class="choice-card-text">${rich(o.text)}</span></span></label>`).join("")}</div></fieldset>`;
    }
    return `<fieldset class="choice-row"><legend>${rich(line)}</legend>
    <div class="choices">${choices.map(ch=>`<label><input type="radio" name="${side}-${i}" value="${ch}" data-value="${i}"
      ${answer.values[i]===ch?"checked":""} aria-label="${ch==="P"?"Prawda":ch==="F"?"Fałsz":ch}"><span>${ch}</span></label>`).join("")}</div></fieldset>`;
  }).join("")}</div>`;
}

function fieldsMarkup(task,answer){
  return task.fields.map((field,i)=>`<label class="number-row"><span>${rich(field.label)}</span>
    <span class="number-box"><input data-value="${i}" value="${esc(answer.values[i])}" autocomplete="off" inputmode="text"
      placeholder="${field.acceptPercent?"ułamek lub %":"np. 2,5"}" spellcheck="false"><span class="unit">${rich(field.unit)}</span></span></label>`).join("");
}

function feedbackMarkup(task,answer,coaching){
  if(!answer.checked)return "";
  if(state.exam)return '<div class="response">Odpowiedź zapisana. Wróć do trybu nauki, aby ją omówić.</div>';
  const {matches,count,score}=evaluate(task,answer);
  if(task.correct){
    const message=score===null
      ?`${count}/${matches.length} poprawnych wskazań. Punkty zależą też od ${task.drawing?"szkicu":"uzasadnienia"}.`
      :task.noPoints?`${count}/${matches.length} poprawnych wskazań`:`${score}/${task.max} pkt · ${count}/${matches.length} poprawnych wskazań`;
    if(coaching?.probes?.length&&count!==matches.length)return '<div class="response learn-feedback"><strong>Spróbuj jeszcze raz</strong><p>Sprawdź swój krok poniżej albo odsłoń wskazówkę.</p></div>';
    return `<div class="response"><strong>${message}</strong><ul>${matches.map((ok,i)=>`<li><strong>${task.single?"Wybór":`Wiersz ${i+1}`}</strong> · ${ok?"Poprawnie":"Sprawdź: "+rich(task.correct[i])}. ${rich(task.explanations[i])}</li>`).join("")}</ul></div>`;
  }
  if(!task.fields.length)return '<div class="response"><strong>Uzasadnienie zapisane.</strong><p>Porównaj je z rozwiązaniem i kryteriami poniżej.</p></div>';
  const carried=state.topic===T_WORK&&task.id==="2.3"?carriedWork(task,answer):[];
  const list=matches.map((ok,i)=>{
    if(ok===null)return "";
    const field=task.fields[i];
    const raw=answer.values[i];
    const read=readAnswer(raw,field), n=read.number;
    const scale=field.acceptPercent&&String(raw).trimEnd().endsWith("%")
      ?undefined:field.scales?.find(item=>matchesExpected(field,n/item.factor));
    const message=ok?"Wynik jest poprawny.":carried[i]?"Twój wynik zgadza się z bilansem, jeśli użyjesz pracy wpisanej w zadaniu 2.2.":read.unit==="other"&&!scale?unitMessage(field,read.typed):!coaching?.probes?.length||scale?diagnose(field,n,scale):
      "Sprawdź jeden krok poniżej. Zacznij od tego, który budzi Twoje wątpliwości.";
    return `<li><strong>${rich(field.label)}</strong> · ${rich(message)}</li>`;
  }).join("");
  const previous=carried.filter(Boolean);
  return `<div class="response"><strong>${count}/${matches.filter(ok=>ok!==null).length} poprawnych wyników</strong><ul>${list}</ul></div>
  ${previous.length?`<aside class="carried"><strong>Sprawdź pracę w zadaniu 2.2</strong>
  <ul>${previous.map(row=>`<li>${rich(row)}</li>`).join("")}</ul>
  <button type="button" class="quiet" data-action="previous-work">Wróć do zadania 2.2</button></aside>`:""}`;
}

function carriedWork(task,answer){
  const workIndex=bundles[T_WORK].own.tasks.findIndex(t=>t.id==="2.2"), workAnswer=state.answers[`${T_WORK}-own-${workIndex}`];
  if(!workAnswer?.checked)return [];
  const fmt=new Intl.NumberFormat("pl-PL",{maximumFractionDigits:4});
  const workFields=bundles[T_WORK].own.tasks[workIndex].fields;
  return task.fields.map((field,i)=>{
    const heat=answerValue(answer.values[i],field), work=answerValue(workAnswer.values[i],workFields[i]);
    if(!Number.isFinite(work)||near(workFields[i],work,workFields[i].expected)||
      !near(field,heat,1200+work)||near(field,heat,field.expected))return null;
    const path=i===0?"AB":"ACB";
    return `Na drodze ${path} Twój wynik ${fmt.format(heat)} J jest równy 1200 J + ${fmt.format(work)} J. To prawidłowy bilans dla pracy wpisanej przez Ciebie w zadaniu 2.2. Sprawdź pole pod wykresem odpowiadającym tej drodze przemiany.`;
  });
}

function hintMarkup(task,answer,coach){
  if(state.exam)return "";
  if(!coach)return answer.hint?`<div class="hint"><strong>Wskazówka.</strong> ${rich(task.hint)}</div>`:"";
  const count=answer.hintLevel??0;
  return count?`<ol class="hint-ladder">${coach.hints.slice(0,count).map((hint,i)=>`<li><span>${i+1}</span><p>${rich(hint)}</p></li>`).join("")}</ol>`:"";
}

function probeResult(step,answer,i){
  if(!answer.probeChecks?.[i])return "";
  const read=readAnswer(answer.probeValues?.[i],step), n=read.number;
  if(read.unit==="other")return `<p class="probe-result" data-ok="false" role="status">${rich(unitMessage(step,read.typed))}</p>`;
  if(!Number.isFinite(n))return '<p class="probe-result" data-ok="false" role="status">Wpisz liczbę lub ułamek i sprawdź ten krok.</p>';
  const ok=Math.abs(n-step.expected)<0.00001;
  const alternative=step.alternatives[String(n)];
  return `<p class="probe-result" data-ok="${ok}" role="status">${rich(ok?step.good:alternative||step.retry)}</p>`;
}

function probesMarkup(coach,answer){
  if(!coach.probes?.length||!answer.checked&&!answer.probeOpen)return "";
  return `<section class="probe-card"><h5>Sprawdź obliczenia krok po kroku</h5><p>Wpisz swoje wyniki pośrednie. Każdy możesz sprawdzić osobno.</p>
    ${coach.probes.map((step,i)=>`<div class="probe-step">
      <label><span class="probe-index">${i+1}</span><span>${rich(step.label)}</span>
        <span class="probe-value"><input type="text" inputmode="decimal" autocomplete="off" data-probe="${i}" value="${esc(answer.probeValues?.[i])}">${rich(step.unit)}</span></label>
      <button type="button" class="quiet" data-probe-check="${i}">Sprawdź krok</button>
      ${probeResult(step,answer,i)}
    </div>`).join("")}
    ${answer.checked?'<button type="button" class="quiet retry" data-action="retry">Wróć do odpowiedzi ↑</button>':""}
  </section>`;
}

function reasonMarkup(coach,answer,task,side){
  if(!coach?.reason||!answer.checked||evaluate(task,answer).count!==task.fields.length)return "";
  const reason=coach.reason;
  return `<fieldset class="reason-card"><legend>${rich(reason.title)}</legend><p>${rich(reason.question)}</p>
    ${reason.options.map(([label],i)=>`<label><input type="radio" name="reason-${side}" data-reason="${i}" ${answer.reason===i?"checked":""}><span>${rich(label)}</span></label>`).join("")}
    <div data-reason-feedback role="status">${reasonFeedback(reason,answer.reason)}</div>
  </fieldset>`;
}

function reasonFeedback(reason,i){
  if(!reason.options[i])return "";
  return `<p class="probe-result" data-ok="${i===0}">${rich(reason.options[i][1])}</p>`;
}

function solutionHtml(w){
  const list=(tag,items)=>`<${tag}>${items.map(x=>`<li>${rich(x)}</li>`).join("")}</${tag}>`;
  return `<div class="wyj"><h5>Co wiemy</h5>${list("ul",w.wiemy)}<h5>Krok po kroku</h5>${list("ol",w.kroki)}<h5>Wynik</h5><p>${rich(w.wynik)}</p><h5>Typowy błąd</h5><p>${rich(w.blad)}</p></div>`;
}

function renderPanel(side){
  const b=bundles[state.topic][side], task=taskFor(side), ans=answerFor(side);
  const coach=coachingFor(side);
  const official=side!=="own";
  const solution=task.key||task.explanations.map((s,i)=>`${task.single?"":i+1+". "}${task.correct[i]} — ${s}`).join(" ");
  const full=WYJASNIENIA[uidOf(idOf(side,selected(side)))];
  // rozwiązanie i klucz dopiero po próbie (także błędnej) albo po „Nie wiem”; starszy postęp je otwiera
  const unlocked=Boolean(state.attempted[idOf(side)]||ans.gaveUp||Object.keys(ans.probeChecks??{}).length);
  return `<article class="panel ${official?"cke":"own"}" data-side="${side}">
    <div class="panel-inner">
      <header class="panel-header"><span class="badge">${official?"Zadanie CKE":"Zadanie fizLOGOS"}</span><span class="source-label">${b.source}</span></header>
      <h3>${rich(b.name)}</h3>${task.zbior?blocksHtml(task.lead,"intro"):`<p class="intro">${rich(b.intro)}</p>`}
      ${task.zbior?figList(task.leadFigs):b.img?diagram(b.img,b.alt):""}
      <div class="meta-links">${official?(b.book?`<span>${rich(b.book)}</span>`:b.paper?`<a href="${b.paper}" target="_blank" rel="noopener">Oryginał CKE ↗</a>${state.exam||!unlocked?"":`<a href="${b.key}" target="_blank" rel="noopener">Klucz CKE ↗</a>`}`:`<span>Arkusz ${rich(b.sheet)}</span>`):"<span>Zadania fizLOGOS</span>"}</div>
      <div class="task-nav" aria-label="Podzadania ${official?"CKE":"fizLOGOS"}">${b.tasks.map((t,i)=>`<button type="button" data-task="${i}" aria-current="${i===selected(side)?"step":"false"}">${t.id}
       ${state.answers[idOf(side,i)]?.checked?markOf(taskStatus(idOf(side,i))??"manual","done"):""}</button>`).join("")}</div>
      <div class="task-head"><h4>${rich(task.title||`Zadanie ${task.id}`)}</h4>${task.noPoints?"":`<span class="points">0–${task.max} pkt</span>`}</div>
      ${task.promptBlocks?blocksHtml(task.promptBlocks,"prompt"):`<p class="prompt">${rich(task.prompt)}</p>`}${task.zbior&&!isChoiceFigTask(task)?figList(task.promptFigs):""}
      ${coach?`<aside class="plain-brief"><strong>Co masz zrobić?</strong><p>${rich(coach.plain)}</p></aside>
      <div class="why"><button type="button" class="quiet" data-action="theory" aria-expanded="${!!ans.theory}">Dlaczego to działa? <span aria-hidden="true">${ans.theory?"−":"+"}</span></button>
      ${ans.theory?`<p>${rich(coach.explain)}</p>`:""}</div>`:""}
      ${task.extra?diagram(task.extra,task.extraAlt||"Cztery warianty wykresu oznaczone A, B, C i D.","task-extra"):""}
      ${task.correct?choicesMarkup(task,ans,side):fieldsMarkup(task,ans)}
      ${task.drawing?`<div class="sketch"><canvas width="510" height="250" aria-label="${task.drawing==="grid"?"Pole szkicu w kratkę":"Pole szkicu p od V"}; alternatywnie opisz szkic w polu rozumowania"></canvas><div class="sketch-bar"><span>Szkicuj myszą lub dotykiem.</span><button type="button" class="quiet" data-action="clear-sketch">Wyczyść szkic</button></div></div>`:""}
      ${!task.correct||task.method?`<label class="notes">Tok rozumowania<textarea data-note placeholder="Zapisz użyte zależności i wnioski.">${esc(ans.note)}</textarea></label>`:""}
      <div class="actions">
        <button type="button" class="check" data-action="check">${state.exam?"Zapisz odpowiedź":"Sprawdź odpowiedź"}</button>
        ${state.exam?"":coach?`<button type="button" class="quiet" data-action="hint" ${(ans.hintLevel??0)>=coach.hints.length?'disabled':""}>${(ans.hintLevel??0)>=coach.hints.length?"Odsłonięto wszystkie wskazówki":`Wskazówka ${(ans.hintLevel??0)+1} z ${coach.hints.length}`}</button>
        ${ans.probeOpen||ans.checked||!coach.probes?.length?"":'<button type="button" class="quiet" data-action="probe">Sprawdź swój tok</button>'}`:'<button type="button" class="quiet" data-action="hint">Wskazówka</button>'}
        ${state.exam||unlocked?"":'<button type="button" class="quiet" data-action="give-up">Nie wiem, pokaż rozwiązanie</button>'}
        ${selected(side)<b.tasks.length-1?'<button type="button" class="quiet" data-action="next">Następne podzadanie →</button>':""}
      </div>
      <div data-message role="status">${feedbackMarkup(task,ans,coach)}${hintMarkup(task,ans,coach)}</div>
      ${coach?probesMarkup(coach,ans):""}
      ${reasonMarkup(coach,ans,task,side)}
       ${state.exam||!unlocked?'':`<details class="solution"><summary>Rozwiązanie${task.checks?.length?" i kryteria metody":""}</summary>
       ${full?solutionHtml(full):`<p>${rich(solution)}</p>`}${task.zbior?figList(task.keyFigs):""}${task.uwaga?`<p class="uwaga-fiz"><strong>Uwaga fizLOGOS.</strong> ${rich(task.uwaga)}</p>`:""}${task.checks?.length?`<p><strong>Samoocena toku rozumowania</strong></p>${task.checks.map((line,i)=>`<label><input type="checkbox" data-method="${i}" ${ans.method[i]?"checked":""}>${rich(line)}</label>`).join("")}`:""}
       <p class="task-standard">${rich(task.note||(!task.correct?"Sprawdzanie automatyczne dotyczy wpisanych wyników. Oceń swoją metodę rozwiązania na podstawie kryteriów.":""))}</p></details>`}
      ${coach?`<div class="skill-note"><strong>Ćwiczysz tę umiejętność</strong><p>${rich(coach.skill)}</p>
        <small>${b.req||"Podstawa programowa 2024"} · ${rich(task.pp)}</small>
        ${coach.link?`<button type="button" class="related" data-related="${coach.link.index}">${rich(coach.link.label)} <span aria-hidden="true">→</span></button>`:""}
      </div>`:`<p class="task-standard">${b.req||"Podstawa 2024"} · ${rich(task.pp)}</p>`}
    </div>
  </article>`;
}

function sketch(canvas,answer,grid=false){
  const c=canvas.getContext("2d");
  if(!c)return;
  const w=canvas.width,h=canvas.height,x0=45,y0=215,dx=120,dy=43;
  function draw(){
    c.clearRect(0,0,w,h);c.lineWidth=1;c.strokeStyle="#DDD6C9";
    if(grid){for(let x=15;x<w;x+=20){c.beginPath();c.moveTo(x,5);c.lineTo(x,h-5);c.stroke();}for(let y=5;y<h;y+=20){c.beginPath();c.moveTo(15,y);c.lineTo(w-15,y);c.stroke();}}
    else{for(let i=0;i<=6;i++){c.beginPath();c.moveTo(x0+i*dx/2,20);c.lineTo(x0+i*dx/2,y0);c.stroke();}
    for(let i=0;i<=4;i++){c.beginPath();c.moveTo(x0,y0-i*dy);c.lineTo(460,y0-i*dy);c.stroke();}
    c.strokeStyle="#171614";c.beginPath();c.moveTo(x0,18);c.lineTo(x0,y0);c.lineTo(475,y0);c.stroke();
    c.fillStyle="#171614";c.font="15px Georgia";c.fillText("p / p₁",7,24);c.fillText("V / V₁",451,240);
    for(let i=0;i<=3;i++)c.fillText(String(i),x0+i*dx-4,234);
    for(let i=1;i<=4;i++)c.fillText(String(i),x0-23,y0-i*dy+5);}
    c.lineWidth=2.5;c.strokeStyle=themeVar("--accent-heat","#B83B24");c.lineCap="round";c.lineJoin="round";
    for(const stroke of answer.strokes){if(!stroke.length)continue;c.beginPath();c.moveTo(...stroke[0]);stroke.slice(1).forEach(p=>c.lineTo(...p));c.stroke();}
  }
  canvas._redraw=draw;
  let active;
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [Math.round((e.clientX-r.left)*w/r.width),Math.round((e.clientY-r.top)*h/r.height)];
  }
  canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);active=[point(e)];answer.strokes.push(active);draw();});
  canvas.addEventListener("pointermove",e=>{if(active&&active.length<3000){active.push(point(e));draw();}});
  const end=()=>{active=null;storage.save();};
  canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);draw();
}

function countAllReview(){
  const set=new Set(allKeys.filter(k=>taskStatus(k)==="bad"));
  try{
    const raw=JSON.parse(localStorage.getItem("fizlogos.trening.v3")||"{}");
    if(Array.isArray(raw.examBadUids))raw.examBadUids.forEach(uid=>{const k=keyOfUid(uid);if(k&&taskStatus(k)!=="ok")set.add(k);});
  }catch{/* brak zapisu */}
  return set.size;
}
function renderHome(){
  const box=$("home-view");
  if(!box)return;
  const lvl=activeLevel(), isPP=lvl==="pp";
  const visSecs=visibleSections();
  const visTopics=ORDER.filter(t=>isTopicVisibleInLevel(t));
  const visTopicSet=new Set(visTopics.map(String));
  const scopeKeys=isPP?allKeys.filter(k=>visTopicSet.has(k.split("-")[0])):allKeys;
  const totalTasks=scopeKeys.length;
  const doneTasks=scopeKeys.filter(k=>state.answers[k]?.checked).length;
  const totalPct=totalTasks?Math.round((doneTasks/totalTasks)*100):0;
  const reviewCnt=countAllReview();
  const simTopics=visTopics.filter(t=>typeof SIMS!=="undefined"&&SIMS[bundles[t].code]);
  const defaultCont=visTopics[0]??state.topic;
  const contTopic=(hasSavedProgress||doneTasks>0)&&isTopicVisibleInLevel(state.topic)?state.topic:defaultCont;
  const contSec=sectionInfo(sectionOf(contTopic));
  const contLabel=doneTasks>0||hasSavedProgress?`Kontynuuj: ${contSec.dzial}. ${contSec.name} · ${bundles[contTopic].title}`:`Zacznij od ${contSec.dzial}. ${contSec.name}`;

  const sectionCards=visSecs.map(sec=>{
    const topics=visibleTopicsIn(sec.name);
    const keys=allKeys.filter(k=>topics.includes(Number(k.split("-")[0])));
    const done=keys.filter(k=>state.answers[k]?.checked).length;
    const bad=keys.filter(k=>taskStatus(k)==="bad").length;
    const pct=keys.length?Math.round((done/keys.length)*100):0;
    const sims=topics.filter(t=>typeof SIMS!=="undefined"&&SIMS[bundles[t].code]).length;
    const preview=topics.slice(0,3).map(t=>bundles[t].title).join(" · ")+(topics.length>3?" · …":"");
    return `<button type="button" class="home-sec-card" data-home-section="${esc(sec.name)}">
      <span class="home-sec-num" aria-hidden="true">${sec.dzial}</span>
      <span class="home-sec-main">
        <h3 class="home-sec-title">${esc(sec.name)}</h3>
        <span class="home-sec-preview">${esc(preview)}</span>
        <span class="home-sec-meta">${topics.length} ${topics.length===1?"temat":topics.length<5?"tematy":"tematów"} · ${keys.length} zadań${sims?` · ${sims} ${sims===1?"symulacja":sims<5?"symulacje":"symulacji"}`:""}</span>
      </span>
      <span class="home-sec-side">
        <span class="home-sec-status">${done}/${keys.length} (${pct}%)${bad?` · <strong class="is-bad-txt">${bad} do poprawy</strong>`:""}</span>
        <span class="home-sec-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
        <span class="home-sec-open">Otwórz →</span>
      </span>
    </button>`;
  }).join("");

  const simCards=simTopics.map(t=>{
    const b=bundles[t], sec=sectionInfo(sectionOf(t)), sim=SIMS[b.code];
    const sub=sim?.title&&sim.title!==b.title?b.title:sec.name;
    return `<button type="button" class="home-sim-card" data-home-sim="${t}">
      <span class="home-sim-code">${sec.dzial} · ${esc(b.code)}</span>
      <strong>${esc(sim?.title||b.title)}</strong>
      <small>${esc(sub)}</small>
    </button>`;
  }).join("");

  const totalFigs=Object.values(intros).reduce((acc,it)=>acc+((it?.html?.match(/<svg\b/g)||[]).length),0);

  box.innerHTML=`
    <div class="wrap home-wrap">
      <section class="home-hero">
        <div class="home-hero-copy">
          <p class="eyebrow"><span></span> ${isPP?"Fizyka · Poziom podstawowy":"Matura z fizyki · Poziom rozszerzony"}</p>
          <h1>fizLOGOS</h1>
          <p class="home-lead">Kurs w porządku podręcznikowym: każdy dział zaczyna się od interaktywnej animacji i ilustrowanej teorii (${totalFigs} ilustracji, ${simTopics.length} symulacji), a dalej prowadzi przez zadania maturalne i kartę wzorów — także offline.</p>
          <div class="home-hero-actions">
            <button type="button" class="home-btn-primary" data-home-continue="${contTopic}">${rich(contLabel)} →</button>
            <button type="button" class="home-btn-secondary" data-start-tour>Przewodnik (60 s)</button>
          </div>
        </div>
        <div class="home-progress-card">
          <span class="home-prog-label">Postęp całego kursu</span>
          <strong class="home-prog-num">${doneTasks} / ${totalTasks}</strong>
          <small class="home-prog-sub">rozwiązanych zadań (${totalPct}%)${reviewCnt?` · ${reviewCnt} do poprawy`:""}</small>
          <div class="home-prog-track" aria-hidden="true"><span style="width:${totalPct}%"></span></div>
          <p class="home-prog-note">${visTopics.length} tematów · ${totalFigs} ilustracji · ${simTopics.length} symulacji.</p>
        </div>
      </section>

      <section class="home-block" aria-labelledby="home-tools-title">
        <h2 id="home-tools-title" class="home-block-title">Co chcesz zrobić?</h2>
        <div class="home-tools-grid">
          <button type="button" class="home-tool-card is-featured-tool" data-home-scroll="home-sections">
            <span class="home-tool-icon" aria-hidden="true">I–XII</span>
            <strong>Spis działów i teoria</strong>
            <p>${visSecs.length} działów i ${visTopics.length} tematów — każdy otwiera się animacją i ilustracjami, a potem zadaniami CKE.</p>
          </button>
          <button type="button" class="home-tool-card" data-home-scroll="home-sims">
            <span class="home-tool-icon" aria-hidden="true">▶</span>
            <strong>Laboratorium symulacji</strong>
            <p>Bezpośredni dostęp do ${simTopics.length} interaktywnych doświadczeń z animacją i widokiem statycznym.</p>
          </button>
          <button type="button" class="home-tool-card" data-home-open="trainer">
            <span class="home-tool-icon" aria-hidden="true">✓</span>
            <strong>Trening i próbna matura</strong>
            <p>Losuj arkusz z zegarem, ćwicz wykresy CKE i wracaj do kolejki „Do poprawy”${reviewCnt?` (${reviewCnt})`:""}.</p>
          </button>
          <button type="button" class="home-tool-card" data-home-open="formulas">
            <span class="home-tool-icon" aria-hidden="true">Σ</span>
            <strong>Karta wzorów CKE</strong>
            <p>Przeszukuj 121 wzorów i 30 stałych fizycznych z opisami symboli oraz warunkami stosowania.</p>
          </button>
        </div>
      </section>

      <section class="home-block" id="home-sections" aria-labelledby="home-sections-title">
        <div class="home-block-head">
          <h2 id="home-sections-title" class="home-block-title">Spis rozdziałów (${visSecs.length} ${isPP?"działów PP":"działów"})</h2>
          <span class="home-block-sub">Wybierz dział — otworzy się od animacji i teorii pierwszego tematu</span>
        </div>
        <div class="home-sections-list">${sectionCards}</div>
      </section>

      <section class="home-block" id="home-sims" aria-labelledby="home-sims-title">
        <div class="home-block-head">
          <h2 id="home-sims-title" class="home-block-title">Laboratorium symulacji (${simTopics.length})</h2>
          <span class="home-block-sub">Otwórz dowolne doświadczenie jednym kliknięciem</span>
        </div>
        <div class="home-sims-grid">${simCards}</div>
      </section>
    </div>
  `;
}
function openHome({push=true}={}){
  state.view="home";
  if(typeof setToc==="function")setToc(false);
  if(push&&location.hash!=="#start")try{history.pushState(null,"","#start");}catch{/* plik lokalny */}
  update();
  window.scrollTo({top:0});
}
function openCourse(topic=state.topic,part=partOf(topic),{scroll=true,push=true}={}){
  const wasHome=state.view==="home";
  state.view="course";
  state.topic=validTopic(topic)?topic:startTopic();
  if(part)state.parts[state.topic]=part;
  const sec=sectionInfo(sectionOf(state.topic));
  if(push&&location.hash!==`#${sec.slug}`)try{history.pushState(null,"",`#${sec.slug}`);}catch{/* plik lokalny */}
  goTo(state.topic,partOf(state.topic),{scroll});
  if(wasHome&&!scroll)window.scrollTo({top:0});
}
function renderPanels(){
  if(state.view==="home"){
    $("panels").innerHTML="";
    return;
  }
  const part=partOf(state.topic);
  const sides=part==="theory"?[]:state.compare&&canCompare()&&["cke","own"].includes(part)?["cke","own"]:[part];
  $("panels").classList.toggle("single",sides.length===1);
  document.body.dataset.compare=sides.length===2?"split":"single";
  $("panels").innerHTML=sides.map(renderPanel).join("");
  fitFigGrids($("panels"));
  $("panels").querySelectorAll(".sketch canvas").forEach(canvas=>{const side=canvas.closest("[data-side]").dataset.side;sketch(canvas,answerFor(side),taskFor(side).drawing==="grid");});
}

function update({focusSelector}={}){
  storage.save();renderChrome();renderPanels();
  if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
}

$("compare").addEventListener("click",()=>{state.compare=!state.compare;update({focusSelector:"#compare"});});
function goTo(topic,part,{scroll=true}={}){
  if(state.view==="course"&&partOf(state.topic)==="theory"&&(topic!==state.topic||part!=="theory"))state.seen[state.topic]=true;
  state.view="course";
  state.topic=topic;state.parts[topic]=part;$("bridge").open=false;
  const sec=sectionInfo(sectionOf(topic));
  if(location.hash!==`#${sec.slug}`)try{history.replaceState(null,"",`#${sec.slug}`);}catch{/* plik lokalny */}
  update({focusSelector:`#part-tabs [data-part="${part}"]`});
  if(!scroll)return;
  const target=[$("sim-lab"),$("topic-intro"),$("science-lesson"),$("panels")].find(node=>node&&!node.hidden);
  const tabs=$("part-tabs").getBoundingClientRect();
  window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-tabs.height-12});
}
document.querySelector(".workspace").addEventListener("click",event=>{
  const go=event.target.closest("[data-go]");
  if(go){const [topic,part]=go.dataset.go.split(":");goTo(Number(topic),part);return;}
  const btn=event.target.closest("[data-part]");if(!btn)return;
  const stuck=$("part-tabs").getBoundingClientRect().top<=1;
  if(partOf(state.topic)==="theory"&&btn.dataset.part!=="theory")state.seen[state.topic]=true;
  state.parts[state.topic]=btn.dataset.part;update({focusSelector:`#part-tabs [data-part="${btn.dataset.part}"]`});
  if(!stuck)return;
  const target=[$("sim-lab"),$("topic-intro"),$("science-lesson"),$("panels")].find(node=>node&&!node.hidden);
  const tabs=$("part-tabs").getBoundingClientRect();
  window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-tabs.height-12});
});
$("science-lesson").addEventListener("click",event=>{
  const button=event.target.closest("[data-phase]");if(!button)return;
  const i=Number(button.dataset.phase);
  if(state.topic===T_WORK)state.workPhase=i;else state.phase=i;
  storage.save();renderScienceLesson();
  $("science-lesson").querySelector(`[data-phase="${i}"]`)?.focus({preventScroll:true});
});
$("mode").addEventListener("click",()=>{state.exam=!state.exam;update();});
$("exam-exit")?.addEventListener("click",()=>{state.exam=false;update({focusSelector:"#mode"});});
$("panels").addEventListener("input",event=>{
  const node=event.target, panel=node.closest("[data-side]");if(!panel)return;
  const answer=answerFor(panel.dataset.side);
  if(node.hasAttribute("data-value")){answer.probeOpen=answer.probeOpen||answer.checked;answer.values[node.dataset.value]=node.value;answer.checked=false;}
  else if(node.hasAttribute("data-probe")){
    (answer.probeValues??={})[node.dataset.probe]=node.value;
    if(answer.probeChecks)delete answer.probeChecks[node.dataset.probe];
    node.closest(".probe-step").querySelector(".probe-result")?.remove();
  }
  else if(node.hasAttribute("data-reason")){
    answer.reason=Number(node.dataset.reason);
    panel.querySelector("[data-reason-feedback]").innerHTML=reasonFeedback(coachingFor(panel.dataset.side).reason,answer.reason);
  }
  else if(node.hasAttribute("data-note"))answer.note=node.value;
  else if(node.hasAttribute("data-method"))answer.method[node.dataset.method]=node.checked;
  else return;
  if(node.hasAttribute("data-value")){
    panel.querySelector("[data-message]").innerHTML=hintMarkup(taskFor(panel.dataset.side),answer,coachingFor(panel.dataset.side));
    panel.querySelector('[aria-current="step"] .done')?.remove();
    panel.querySelector(".reason-card")?.remove();
  }
  updateProgress();storage.save();
});
$("panels").addEventListener("click",event=>{
  const btn=event.target.closest("button");if(!btn)return;
  const side=btn.closest("[data-side]")?.dataset.side;if(!side)return;
  const task=taskFor(side), answer=answerFor(side), prefix=`[data-side="${side}"] `;
  const coach=coachingFor(side);
  if(btn.dataset.zoom){
    const dialog=$("zoom"),img=dialog.querySelector("img");
    img.src=ART[btn.dataset.zoom];img.alt=btn.querySelector("img")?.alt||btn.dataset.alt||"";dialog.showModal();return;
  }
  if(btn.hasAttribute("data-task")||btn.dataset.action==="next"){
    const next=btn.hasAttribute("data-task")?Number(btn.dataset.task):selected(side)+1;
    state.tabs[`${state.topic}-${side}`]=next;
    update({focusSelector:`${prefix}[data-task="${next}"]`});return;
  }
  if(btn.dataset.action==="hint"){
    if(coach)answer.hintLevel=Math.min((answer.hintLevel??0)+1,coach.hints.length);
    else answer.hint=!answer.hint;
    const last=coach&&answer.hintLevel===coach.hints.length;
    update({focusSelector:`${prefix}[data-action="${last?"check":"hint"}"]`});return;
  }
  if(btn.dataset.action==="give-up"){
    answer.gaveUp=true;update();
    const box=document.querySelector(`${prefix}details.solution`);
    box.open=true;box.querySelector("summary").focus({preventScroll:true});box.scrollIntoView({block:"nearest"});return;
  }
  if(coach&&btn.dataset.action==="theory"){answer.theory=!answer.theory;update({focusSelector:`${prefix}[data-action="theory"]`});return;}
  if(coach&&btn.dataset.action==="probe"){
    answer.probeOpen=true;update({focusSelector:`${prefix}[data-probe="0"]`});
    document.activeElement.scrollIntoView({block:"nearest"});return;
  }
  if(coach&&btn.dataset.probeCheck!==undefined){
    const i=Number(btn.dataset.probeCheck);
    (answer.probeChecks??={})[i]=true;storage.save();
    const row=btn.closest(".probe-step");
    row.querySelector(".probe-result")?.remove();
    row.insertAdjacentHTML("beforeend",probeResult(coach.probes[i],answer,i));
    if(!btn.closest(".panel").querySelector("details.solution")){
      update({focusSelector:`${prefix}[data-probe-check="${i}"]`});
    }
    return;
  }
  if(coach&&btn.dataset.action==="retry"){
    const input=btn.closest(".panel").querySelector("[data-value]");
    input.focus();input.scrollIntoView({block:"nearest"});return;
  }
  if(coach&&btn.dataset.action==="previous-work"){
    const workIndex=bundles[T_WORK].own.tasks.findIndex(t=>t.id==="2.2");
    state.tabs[`${T_WORK}-own`]=workIndex;
    const selector=`${prefix}[data-task="${workIndex}"]`;
    update({focusSelector:selector});document.querySelector(selector)?.scrollIntoView({block:"center"});return;
  }
  if(coach&&btn.dataset.related!==undefined){
    const target=side==="cke"?"own":"cke", i=Number(btn.dataset.related);
    state.tabs[`${state.topic}-${target}`]=i;
    if(!state.compare)state.parts[state.topic]=target;
    const selector=`[data-side="${target}"] [data-task="${i}"]`;
    update({focusSelector:selector});document.querySelector(selector)?.scrollIntoView({block:"center"});return;
  }
  if(btn.dataset.action==="clear-sketch"){answer.strokes=[];update({focusSelector:`${prefix}[data-action="clear-sketch"]`});return;}
  if(btn.dataset.action==="check"){
    if(!task.correct&&!task.fields.length&&!String(answer.note??"").trim()&&!answer.strokes.length){
      btn.closest(".panel").querySelector("[data-message]").innerHTML='<div class="response error">Zapisz uzasadnienie w polu „Tok rozumowania”.</div>';return;
    }
    const size=task.correct?.length??task.fields.length;
    const entries=Array.from({length:size},(_,i)=>String(answer.values[i]??"").trim());
    if(task.anyField?entries.every(v=>!v):entries.some(v=>!v)){
      const instruction=task.anyField?"Uzupełnij co najmniej jedno pole odpowiedzi.":"Uzupełnij wszystkie pola odpowiedzi.";
      btn.closest(".panel").querySelector("[data-message]").innerHTML=`<div class="response error">${instruction}</div>`;return;
    }
    if(task.fields&&entries.some((value,i)=>value&&!Number.isFinite(readAnswer(value,task.fields[i]).number))){
      btn.closest(".panel").querySelector("[data-message]").innerHTML='<div class="response error">Wpisz liczbę, ułamek lub zapis w postaci 3,36e2. Jednostkę możesz dopisać, jak podaną przy polu.</div>';return;
    }
    answer.checked=true;state.attempted[idOf(side)]=true;update({focusSelector:`${prefix}[data-action="check"]`});
  }
});
$("zoom").addEventListener("click",event=>{if(event.target===$("zoom"))$("zoom").close();});
$("brand-home")?.addEventListener("click",event=>{event.preventDefault();openHome();});
$("home-open")?.addEventListener("click",()=>openHome());
$("level-switch")?.addEventListener("click",event=>{
  const btn=event.target.closest("[data-level-pick]");
  if(!btn)return;
  const next=typeof FizLevels!=="undefined"?FizLevels.normalizeLevel(btn.dataset.levelPick):"pr";
  if(state.level===next)return;
  state.level=next;
  if(state.view==="course"&&!isTopicVisibleInLevel(state.topic)){
    const fallback=ORDER.find(t=>isTopicVisibleInLevel(t));
    if(fallback!==undefined){state.topic=fallback;state.parts[fallback]=entryPart(fallback);}
  }
  update();
});
$("home-view")?.addEventListener("click",event=>{
  const cont=event.target.closest("[data-home-continue]");
  if(cont){const t=Number(cont.dataset.homeContinue);openCourse(t,entryPart(t),{scroll:false});return;}
  const sec=event.target.closest("[data-home-section]");
  if(sec){
    const name=sec.dataset.homeSection;
    const vis=visibleTopicsIn(name);
    const saved=state.lastTopic[name], t=validTopic(saved)&&sectionOf(saved)===name&&isTopicVisibleInLevel(saved)?saved:(vis[0]??topicsIn(name)[0]);
    openCourse(t,entryPart(t),{scroll:false});return;
  }
  const sim=event.target.closest("[data-home-sim]");
  if(sim){openCourse(Number(sim.dataset.homeSim),"theory",{scroll:true});return;}
  const open=event.target.closest("[data-home-open]");
  if(open){
    if(open.dataset.homeOpen==="trainer")$("trainer-open").click();
    else if(open.dataset.homeOpen==="formulas"){
      formulaState.scope="all";formulaState.q="";$("formulas-q").value="";renderFormulas();$("formulas").showModal();$("formulas-q").focus();
    }
    return;
  }
  const scr=event.target.closest("[data-home-scroll]");
  if(scr){document.getElementById(scr.dataset.homeScroll)?.scrollIntoView({behavior:"smooth",block:"start"});}
});
window.addEventListener("hashchange",()=>{
  const parsed=parseCourseHash(location.hash);
  if(parsed.kind==="home"){openHome({push:false});return;}
  if(parsed.kind==="course"){
    if(parsed.topic!==null&&validTopic(parsed.topic)){
      if(!isTopicVisibleInLevel(parsed.topic))state.level="pr";
      openCourse(parsed.topic,entryPart(parsed.topic),{scroll:false,push:false});
      window.scrollTo({top:0});
      return;
    }
    if(parsed.section){
      const sec=parsed.section;
      const vis=visibleTopicsIn(sec.name);
      const saved=state.lastTopic[sec.name], t=validTopic(saved)&&sectionOf(saved)===sec.name&&isTopicVisibleInLevel(saved)?saved:(vis[0]??topicsIn(sec.name)[0]);
      if(!isTopicVisibleInLevel(t))state.level="pr";
      openCourse(t,entryPart(t),{scroll:false,push:false});
      window.scrollTo({top:0});
    }
  }
});

/* Kopia zapasowa postępu (eksport i import JSON) */
window.FizBackup=(()=>{
  const safeParseLS=key=>{try{const v=localStorage.getItem(key);return v?JSON.parse(v):null;}catch{return null;}};
  function exportPayload(){
    return {
      schema:"fizlogos.backup.v1",
      exportedAt:new Date().toISOString(),
      progress:toDisk(state),
      trainer:safeParseLS("fizlogos.trening.v3"),
      challenges:safeParseLS("fizlogos.challenges.v1"),
      prefs:{
        theme:document.documentElement.dataset.theme||"monografia",
        fontScale:currentFontScale
      }
    };
  }
  function downloadJson(){
    const payload=exportPayload();
    const json=JSON.stringify(payload,null,2);
    const stamp=new Date().toISOString().slice(0,10);
    const blob=new Blob([json],{type:"application/json;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=`fizlogos-postep-${stamp}.json`;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return payload;
  }
  function importJsonText(raw){
    let parsed;
    try{parsed=typeof raw==="string"?JSON.parse(raw):raw;}catch{return {ok:false,error:"Nieprawidłowy plik JSON."};}
    if(!isObj(parsed))return {ok:false,error:"Plik nie zawiera obiektu kopii zapasowej."};
    const prog=parsed.schema==="fizlogos.backup.v1"?parsed.progress:(parsed.ver===3?parsed:null);
    if(!isObj(prog))return {ok:false,error:"Nierozpoznany format kopii zapasowej fizLOGOS."};
    try{
      localStorage.setItem(STORAGE,JSON.stringify(prog));
      if(isObj(parsed.trainer))localStorage.setItem("fizlogos.trening.v3",JSON.stringify(parsed.trainer));
      if(parsed.challenges!==undefined&&parsed.challenges!==null)localStorage.setItem("fizlogos.challenges.v1",JSON.stringify(parsed.challenges));
    }catch{/* plik lokalny */}
    const restored=fromDisk(prog);
    if(validTopic(restored.topic))state.topic=restored.topic;
    state.lastTopic=isObj(restored.lastTopic)?restored.lastTopic:{};
    state.compare=restored.compare===true;
    state.exam=restored.exam===true;
    state.level=typeof FizLevels!=="undefined"?FizLevels.normalizeLevel(restored.level):"pr";
    state.seen=isObj(restored.seen)?restored.seen:{};
    state.parts=isObj(restored.parts)?restored.parts:{};
    state.tabs=isObj(restored.tabs)?restored.tabs:{};
    state.answers=isObj(restored.answers)?restored.answers:{};
    state.attempted=isObj(restored.attempted)?restored.attempted:{};
    state.orphans=isObj(restored.orphans)?restored.orphans:{};
    for(const [k,ans] of Object.entries(state.answers))if(ans?.checked)state.attempted[k]=true;
    if(isObj(parsed.prefs)){
      if(THEMES.has(parsed.prefs.theme))applyTheme(parsed.prefs.theme);
      if(Number.isFinite(Number(parsed.prefs.fontScale)))applyFontScale(Number(parsed.prefs.fontScale));
    }
    if(typeof window.reloadTrainerStore==="function")window.reloadTrainerStore();
    update();
    return {ok:true,answersCount:Object.keys(state.answers).length};
  }
  const setStatus=(msg,err=false)=>{
    const el=$("backup-status");
    if(!el)return;
    el.textContent=msg;
    el.classList.toggle("is-err",err);
  };
  $("backup-export")?.addEventListener("click",()=>{
    downloadJson();
    setStatus("Zapisano kopię postępu.");
  });
  $("backup-import")?.addEventListener("click",()=>$("backup-file")?.click());
  $("backup-file")?.addEventListener("change",event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{
      const res=importJsonText(String(reader.result||""));
      if(res.ok)setStatus(`Wczytano postęp (${res.answersCount} odpowiedzi).`);
      else setStatus(res.error||"Nie udało się wczytać pliku.",true);
      event.target.value="";
    };
    reader.readAsText(file,"utf-8");
  });
  return {exportPayload,downloadJson,importJsonText};
})();
update();

// Karta wzorów CKE: wzory bieżącego działu, wyszukiwanie w całej karcie, opisy symboli (poza trybem egzaminu)
const formulaHtml = value => rich(value).replace(/→\{([^}]+)\}/g,'<span class="vec">$1</span>');
const formulaKey = value => String(value).replace(/→\{([^}]+)\}/g,"$1").replace(/[_^]\{([^}]+)\}/g,"$1").replace(/[_^]/g,"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").toLowerCase();
const formulaState = {scope:"dzial",q:""};
function formulaItem([id,,,name,expr]){
  const info=!state.exam&&KARTA_OPISY[id];
  const head=`<span class="f-name">${formulaHtml(name)}</span><span class="f-expr">${formulaHtml(expr)}</span>`;
  if(!info)return `<li class="formula" data-formula="${id}"><div class="f-row">${head}</div></li>`;
  const symbols=(info.symbole||[]).map(([sym,desc,unit])=>`<tr><th scope="row">${formulaHtml(sym)}</th><td>${formulaHtml(desc)}</td><td>${formulaHtml(unit||"")}</td></tr>`).join("");
  return `<li class="formula" data-formula="${id}"><details><summary class="f-row">${head}</summary><div class="f-info">${symbols?`<table class="f-symbols"><caption>Symbole</caption><tbody>${symbols}</tbody></table>`:""}${info.warunki?`<p class="f-when"><strong>Kiedy stosować:</strong> ${formulaHtml(info.warunki)}</p>`:""}</div></details></li>`;
}
function renderFormulas(){
  const sec=sectionInfo(sectionOf(state.topic)), q=formulaKey(formulaState.q.trim());
  const inScope=d=>formulaState.scope==="all"||q||d.split(" ").includes(sec.slug);
  const starts=t=>formulaKey(t).split(/[^a-z0-9ąćęńóśźżα-ωℰ]+/).some(w=>w.startsWith(q))||(q.includes(" ")&&formulaKey(t).includes(q));
  const hit=(group,name,expr)=>!q||starts(group)||starts(name)||formulaKey(expr).replace(/\s+/g,"").includes(q.replace(/\s+/g,""));
  const rows=KARTA.filter(r=>inScope(r[2])&&hit(r[1],r[3],r[4]));
  const groups=[...new Set(rows.map(r=>r[1]))];
  const consts=STALE.filter(([n,v,d])=>inScope(d)&&hit("",n,v));
  $("formulas-title").textContent=formulaState.scope==="all"||q?"Karta wzorów":`Karta wzorów · ${sec.dzial}. ${sec.name}`;
  $("formulas-list").innerHTML=(groups.map(g=>`<section class="f-group"><h3>${esc(g)}</h3><ul>${rows.filter(r=>r[1]===g).map(formulaItem).join("")}</ul></section>`).join("")
    +(consts.length?`<section class="f-group"><h3>Stałe i jednostki</h3><ul>${consts.map(([n,v])=>`<li class="formula"><div class="f-row"><span class="f-name">${formulaHtml(n)}</span><span class="f-expr">${formulaHtml(v)}</span></div></li>`).join("")}</ul></section>`:""))
    ||`<p class="f-empty">${q?"Brak wzoru pasującego do wyszukiwania.":"Na karcie CKE nie ma wzorów przypisanych do tego działu."} <button type="button" data-scope="all">Pokaż całą kartę</button></p>`;
  $("formulas-list").insertAdjacentHTML("beforeend",`<p class="f-note">${esc(KARTA_UWAGA)}</p>`);
  document.querySelectorAll("#formulas [data-scope]").forEach(btn=>btn.setAttribute("aria-pressed",btn.dataset.scope===formulaState.scope&&!q));
}
$("formulas-pdf").href=KARTA_PDF;
$("formulas-open").addEventListener("click",()=>{formulaState.q="";$("formulas-q").value="";renderFormulas();$("formulas").showModal();$("formulas-q").focus();});
$("formulas").addEventListener("click",event=>{
  if(event.target===$("formulas")||event.target.closest("[data-formulas-close]")){$("formulas").close();return;}
  const scope=event.target.closest("[data-scope]");
  if(scope){formulaState.scope=scope.dataset.scope;formulaState.q="";$("formulas-q").value="";renderFormulas();}
});
$("formulas-q").addEventListener("input",event=>{formulaState.q=event.target.value;renderFormulas();});
