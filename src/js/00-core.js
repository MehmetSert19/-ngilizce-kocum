"use strict";
/* let append/replaceChildren skip null/false children, like h() does */
for (const m of ["append","replaceChildren","prepend"]){ const orig=Element.prototype[m]; Element.prototype[m]=function(...k){ return orig.apply(this,k.flat(Infinity).filter(x=>x!=null&&x!==false)); }; }
/* ================= helpers ================= */
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  for (const [k,v] of Object.entries(props||{})){
    if (v==null || v===false) continue;
    if (k==='class') el.className = v;
    else if (k==='style') el.setAttribute('style', v);
    else if (k.startsWith('on') && typeof v==='function') el.addEventListener(k.slice(2), v);
    else if (k==='value') el.value = v;
    else el.setAttribute(k, v===true ? '' : v);
  }
  for (const c of kids.flat(Infinity)){ if (c==null||c===false) continue; el.append(c instanceof Node ? c : String(c)); }
  return el;
}
const $ = s => document.querySelector(s);
const ICONS = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  puzzle:'<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z"/>',
  book:'<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  ear:'<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 6s-1 5-4 5a3 3 0 0 1-3-3"/><path d="M10 9a2 2 0 1 1 4 0c0 1.5-2 2-2 4"/>',
  pen:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 1-2 0-5 0-7z"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
  bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  play:'<path d="M7 5v14l12-7z"/>', stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  vol:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  check:'<path d="M5 12l5 5 9-10"/>', plus:'<path d="M12 5v14M5 12h14"/>', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  turtle:'<path d="M4 15a8 6 0 0 1 16 0z"/><path d="M20 15h2M6 15l-1 3M18 15l1 3"/>',
};
function icon(name){ const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('fill','none'); s.setAttribute('stroke','currentColor'); s.setAttribute('stroke-width','2'); s.setAttribute('stroke-linecap','round'); s.setAttribute('stroke-linejoin','round'); s.setAttribute('aria-hidden','true'); s.innerHTML=ICONS[name]||''; return s; }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>t.hidden=true,2600); }
function spinner(text){ return h('div',{class:'row muted'},h('span',{class:'spin'}),text||'Öğretmenin hazırlıyor…'); }
const todayKey = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const startOfDay = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime(); };
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const norm = s => String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){ const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let prev=[...Array(n+1).keys()]; for(let i=1;i<=m;i++){ const cur=[i]; for(let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1)); prev=cur; } return prev[n]; }
function rich(t){ return String(t).split(/\*\*(.+?)\*\*/).map((x,i)=>i%2?h('b',{},x):x); }
function paras(text){ return String(text||'').split(/\n\s*\n|\n/).filter(s=>s.trim()).map(p=>h('p',{},rich(p.trim()))); }
const CLAUDE_URL='https://claude.ai/artifact/U3CquLBCZ8sWmjugZBHNVS';
function aiOffNote(what){ return h('div',{class:'note small'},(what||'Bu bölüm yapay zekâ ile çalışıyor.')+' Ücretsiz kullanmak için ',h('a',{href:CLAUDE_URL,target:'_blank',rel:'noopener'},'Claude linkinde aç'),' ya da Ayarlar’dan kendi API anahtarını gir.'); }
const PACKS={};
async function pack(name){ if(PACKS[name]!==undefined) return PACKS[name]; try{ const r=await fetch('data/'+name+'.json'); PACKS[name]=r.ok?await r.json():null; }catch(e){ PACKS[name]=null; } return PACKS[name]; }
function slug(w){ return String(w).toLowerCase().replace(/[^a-z']+/g,'-').replace(/^-|-$/g,''); }
function hash(s){ let x=0; for(const c of s) x=(x*31+c.charCodeAt(0))|0; return Math.abs(x); }
const LEVELS=['A1','A2','B1','B2','C1','C2'];
function wordsIn(t){ const s=String(t||'').trim(); return s?s.split(/\s+/).length:0; }

/* ================= storage =================
   artifact: per-person private db docs under data/users/<id>/
   installed app: localStorage only (+ JSON backup)                       */
const DEFAULT = ()=>({v:2, level:null, test:null, settings:{newPerDay:12, ttsRate:0.9, voice:'', theme:''},
  xp:0, lessons:{}, gstate:{}, days:{}, errors:[], writings:[], speaking:[], reading:{done:{}, stage:0}, wstage:{}, coach:null, custom:[], created:todayKey()});
let S = DEFAULT();
let CARDS = {};            // id -> {e,i,r,l,d,k,b}
const CARD_SHARDS = 8;
let store = {mode:'local'};
const caps = {sample:null, tts:null, dict:null, user:null};
const APP = { isArtifact: false };
function lsGet(k){ try{ const v=localStorage.getItem('ik_'+k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function lsSet(k,v){ try{ if(v==null) localStorage.removeItem('ik_'+k); else localStorage.setItem('ik_'+k, JSON.stringify(v)); }catch(e){} }
function withTimeout(p,ms){ return Promise.race([p, new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout',message:'Zaman aşımı'}),ms))]); }
async function use(name){ try{ return window.claude && window.claude.use ? await window.claude.use(name) : null; }catch(e){ return null; } }
function mergeState(saved){ const b=DEFAULT(); const o={...b,...(saved||{})}; o.settings={...b.settings,...(saved&&saved.settings||{})}; o.reading={...b.reading,...(saved&&saved.reading||{})}; return o; }

async function rawGet(key){
  if (store.mode==='db'){ const s=await withTimeout(store.db.doc(store.base+'/'+key).get(),10000); return s.exists?JSON.parse(JSON.stringify(s.data())):null; /* db data can be read-only: work on a copy */ }
  return lsGet(key);
}
async function rawSet(key,data){ lsSet(key,data); if(store.mode==='db'){ if(data==null) await store.db.doc(store.base+'/'+key).delete(); else await store.db.doc(store.base+'/'+key).set(data); } }

async function initStore(){
  const [user, db] = await Promise.all([use('user'), use('db')]);
  caps.user=user;
  if (db && user){
    try{ const id=await user.id(); store={mode:'db', db, base:'data/users/'+id}; APP.isArtifact=true; }catch(e){ store={mode:'local'}; }
  }
  let st=null;
  try{ st = await rawGet('state'); }catch(e){ st = lsGet('state'); }
  if (!st && store.mode==='db'){ st = lsGet('state'); }
  S = mergeState(st);
  // load card shards
  CARDS={};
  const shards = await Promise.all([...Array(CARD_SHARDS)].map((_,i)=>rawGet('cards_'+i).catch(()=>lsGet('cards_'+i))));
  shards.forEach(sh=>{ if(sh&&sh.c) Object.assign(CARDS, sh.c); });
  // migrate v1 (cards inside state)
  if (st && st.cards && typeof st.cards==='object'){ for(const [id,c] of Object.entries(st.cards)) if(!CARDS[id]) CARDS[id]=c; delete S.cards; for(let i=0;i<CARD_SHARDS;i++) dirtyKeys.add('cards_'+i); dirtyKeys.add('state'); scheduleFlush(); }
  S.v=2;
}
const dirtyKeys=new Set(); let flushTimer=null; let chain=Promise.resolve();
function save(){ dirtyKeys.add('state'); lsSet('state',S); scheduleFlush(); }
function saveCard(id){ dirtyKeys.add('cards_'+(hash(id)%CARD_SHARDS)); scheduleFlush(); }
function scheduleFlush(){ clearTimeout(flushTimer); flushTimer=setTimeout(flush,1500); }
function shardData(i){ const c={}; for(const [id,v] of Object.entries(CARDS)) if(hash(id)%CARD_SHARDS===i) c[id]=v; return {c}; }
function flush(){
  if (!dirtyKeys.size) return;
  if (S.errors.length>400) S.errors=S.errors.slice(-400);
  if (S.writings.length>100) S.writings=S.writings.slice(-100);
  if (S.speaking.length>100) S.speaking=S.speaking.slice(-100);
  const keys=[...dirtyKeys]; dirtyKeys.clear();
  for (const k of keys){
    const data = k==='state' ? JSON.parse(JSON.stringify(S)) : shardData(Number(k.split('_')[1]));
    chain = chain.then(()=>rawSet(k,data)).catch(()=>{ dirtyKeys.add(k); toast('İlerleme kaydedilemedi, tekrar denenecek.'); clearTimeout(flushTimer); flushTimer=setTimeout(flush,8000); });
  }
}
async function docGet(key){ try{ return await rawGet(key); }catch(e){ return lsGet(key); } }
async function docSet(key,data){ try{ await rawSet(key,data); }catch(e){} }
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') flush(); });

function day(k=todayKey()){ if(!S.days||typeof S.days!=='object'||Object.isFrozen(S.days)) S.days={...(S.days||{})}; let d=S.days[k]; if(!d||Object.isFrozen(d)){ d={sec:0,newCount:0,reviews:0,xp:0,...(d||{})}; S.days[k]=d; } if(!d.done||Object.isFrozen(d.done)) d.done={...(d.done||{})}; return d; }
function markDone(task){ const d=day(); if(!d.done[task]){ d.done[task]=true; addXP(20); save(); toast('Bugünkü planda işaretlendi ✓  +20 XP'); } }
function addXP(n){ S.xp=(S.xp||0)+n; const d=day(); d.xp=(d.xp||0)+n; save(); updateStatus(); }
function streak(){ let n=0; const d=new Date(); const ok=k=>{ const x=S.days[k]; return x && (x.sec>=900 || Object.keys(x.done||{}).length>=2); };
  if(!ok(todayKey(d))) d.setDate(d.getDate()-1);
  while(ok(todayKey(d))){ n++; d.setDate(d.getDate()-1); } return n; }
let lastAct = Date.now();
['pointerdown','keydown','scroll','input'].forEach(e=>addEventListener(e,()=>lastAct=Date.now(),{passive:true}));
setInterval(()=>{ if(document.visibilityState==='visible' && Date.now()-lastAct<90000){ const d=day(); const before=Math.floor(d.sec/60); d.sec+=15; if(Math.floor(d.sec/60)!==before){ save(); updateStatus(); } } },15000);

/* ================= AI (Claude) =================
   artifact: claude.use('sample')  ·  installed app: user's own Anthropic API key */
function profile(){
  const errs = S.errors.slice(-10).map(e=>`"${e.o}" -> "${e.c}"`).join('; ');
  const bank = bankWords().length;
  return `Öğrenci profili: Türk yetişkin, Boğaziçi hazırlık okumuş ama paslanmış. Hedef: dört beceride C1. Tahmini seviye: ${S.level||'B1 (test yapılmadı)'}. Konuşma en zayıf beceri. Kumbaradaki (kalıcı bildiği) kelime sayısı: ${bank}. Son hataları: ${errs||'henüz yok'}.`;
}
function aiAvailable(){ return !!caps.sample || !!lsGet('apikey'); }
function aiErr(e){
  const c = e && e.code;
  if (c==='nokey') return 'Bu kurulu sürümde yapay zekâ için Ayarlar’dan Anthropic API anahtarını girmen gerekiyor. Ücretsiz kullanım için uygulamayı claude.ai linkinden aç.';
  if (c==='not_granted') return 'Claude erişimine izin verilmedi. Sayfanın İzinler menüsünden açabilirsin.';
  if (c==='rate_limited') return 'Çok sık istek gönderildi. Bir dakika bekleyip tekrar dene.';
  if (c==='auth') return 'API anahtarı geçersiz görünüyor. Ayarlar’dan kontrol et.';
  if (c==='refusal') return 'Bu istek yanıtlanamadı. Farklı bir ifadeyle tekrar dene.';
  return 'Öğretmen şu an yanıt veremedi'+(e&&e.message?' ('+e.message+')':'')+'. Tekrar dene.';
}
async function apiCall(prompt, {effort='low', maxTokens=8000}={}){
  const key=lsGet('apikey'); if(!key) throw {code:'nokey'};
  const res = await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{
    'content-type':'application/json','x-api-key':key,'anthropic-version':'2026-10-21',
    'anthropic-dangerous-direct-browser-access':'true','anthropic-beta':'server-side-fallback-2026-07-01'},
    body:JSON.stringify({model:lsGet('model')||'claude-opus-5-5',max_tokens:maxTokens,output_config:{effort},fallbacks:'default',
      messages:typeof prompt==='string'?[{role:'user',content:prompt}]:prompt})});
  if (res.status===401||res.status===403) throw {code:'auth'};
  if (res.status===429) throw {code:'rate_limited'};
  const j = await res.json().catch(()=>null);
  if (!res.ok) throw {code:'upstream', message:(j&&j.error&&j.error.message)||('HTTP '+res.status)};
  if (j.stop_reason==='refusal') throw {code:'refusal'};
  return (j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
}
function parseJSON(t){ const s=String(t); const a=s.indexOf('{'), b=s.lastIndexOf('}'); if(a<0||b<a) throw {code:'invalid_json',message:'Yanıt okunamadı'}; return JSON.parse(s.slice(a,b+1)); }
async function askText(prompt, opts={}){
  if (caps.sample){ const r=await caps.sample(prompt,{modelTier:opts.tier||'default',cache:false}); return r.text; }
  if (!lsGet('apikey')) throw {code:'nokey'};
  return apiCall(prompt, {effort:opts.effort||'low'});
}
async function askJSON(prompt, opts={}){
  const p = prompt + '\n\nYanıt olarak SADECE geçerli JSON döndür, başka hiçbir metin yazma.';
  if (caps.sample) return caps.sample.json(p,{modelTier:opts.tier||'default',cache:false});
  if (!lsGet('apikey')) throw {code:'nokey'};
  return parseJSON(await apiCall(p,{effort:opts.effort||'low'}));
}
function errBox(e, retry){ return h('div',{class:'stack'},h('p',{class:'note bad'},aiErr(e)), retry?h('div',{class:'row'},h('button',{onclick:retry},'Tekrar dene')):null, e&&e.code==='nokey'?h('a',{class:'btn',href:'#ayarlar'},'Ayarlara git'):null); }

/* ================= speech =================
   artifact: Claude voices (tts) + dictation · installed app: browser speechSynthesis + SpeechRecognition */
function bestVoice(){ try{ const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)); return vs.find(v=>v.name===S.settings.voice)||vs.find(v=>/en-GB/i.test(v.lang)&&/Google|Natural|Siri|Daniel|Serena/i.test(v.name))||vs.find(v=>/en-US/i.test(v.lang))||vs[0]; }catch(e){ return null; } }
async function speak(text, rate){
  rate = rate || S.settings.ttsRate; text=String(text||'').slice(0,2000); if(!text) return;
  if (caps.tts){ try{ await caps.tts.speak(text,{language:'en', rate}); return; }catch(e){ if(e&&['viewer_stopped','stopped'].includes(e.code)) return; if(e&&e.code==='not_granted'){ toast('Seslendirme kapalı.'); return; } } }
  if ('speechSynthesis' in window){ return new Promise(res=>{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); const v=bestVoice(); if(v){u.voice=v;u.lang=v.lang;} else u.lang='en-GB'; u.rate=rate; u.onend=res; u.onerror=res; speechSynthesis.speak(u); }); }
  toast('Seslendirme bu cihazda yok.');
}
function stopSpeak(){ try{ caps.tts&&caps.tts.stop(); }catch(e){} try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){} }
function speakBtn(text, label, rate){ return h('button',{type:'button','aria-label':'Dinle',onclick:()=>speak(typeof text==='function'?text():text, rate)}, icon('vol'), label==null?'Dinle':label); }

/* browser speech recognition wrapped in the same interface as the dictation capability */
function browserDictation(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR) return null;
  let rec=null; const L={p:[],f:[],s:[]};
  const emit=(k,v)=>L[k].forEach(f=>f(v));
  return {
    onPartial:f=>L.p.push(f), onFinal:f=>L.f.push(f), onState:f=>L.s.push(f),
    start(){ return new Promise((res,rej)=>{ try{ rec=new SR(); rec.lang='en-US'; rec.interimResults=true; rec.continuous=true;
      rec.onresult=e=>{ let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const r=e.results[i]; if(r.isFinal) emit('f',{text:r[0].transcript.trim()}); else interim+=r[0].transcript; } if(interim) emit('p',{text:interim.trim()}); };
      rec.onstart=()=>{ emit('s',{state:'listening'}); res(); }; rec.onend=()=>emit('s',{state:'idle',reason:'stopped'});
      rec.onerror=e=>{ emit('s',{state:'idle',reason:e.error}); if(e.error==='not-allowed') rej({code:'not_granted'}); };
      rec.start(); }catch(err){ rej(err); } }); },
    stop(){ try{ rec&&rec.stop(); }catch(e){} return Promise.resolve(); },
  };
}
const DICT = {target:null, btn:null, base:'', t0:0, onDone:null};
function setupDictation(){
  const d=caps.dict; if(!d) return;
  d.onPartial(({text})=>{ if(DICT.target){ DICT.target.value=(DICT.base+' '+text).trim(); } });
  d.onFinal(({text})=>{ if(DICT.target){ DICT.base=(DICT.base+' '+text).trim(); DICT.target.value=DICT.base; DICT.target.dispatchEvent(new Event('input')); } });
  d.onState(({state})=>{ const on = state==='listening'||state==='starting'; if(DICT.btn){ DICT.btn.classList.toggle('on',on); if(!DICT.btn.classList.contains('mic')){ DICT.btn.replaceChildren(icon(on?'stop':'mic'), on?'Durdur':'Konuş'); DICT.btn.classList.toggle('primary',on); } }
    if(state==='idle' && DICT.onDone){ const f=DICT.onDone; DICT.onDone=null; setTimeout(()=>f((Date.now()-DICT.t0)/1000),250); } });
}
function dictListening(){ return DICT.btn && DICT.btn.classList.contains('on'); }
function micButton(target, opts={}){
  if (!caps.dict) return h('span',{class:'tiny muted'},'Mikrofon bu görünümde yok (Chrome, Android ve Claude masaüstü uygulamasında çalışır). Sesli söyleyip yazarak devam edebilirsin.');
  const b = opts.big ? h('button',{type:'button',class:'mic','aria-label':'Konuş'},icon('mic')) : h('button',{type:'button'},icon('mic'),'Konuş');
  b.onclick = ()=>{
    const d=caps.dict;
    if (DICT.btn===b && b.classList.contains('on')){ d.stop().catch(()=>{}); return; }
    DICT.target=target; DICT.btn=b; DICT.base=opts.keep===false?'':target.value.trim(); DICT.t0=Date.now(); DICT.onDone=opts.onDone||null;
    if(opts.keep===false) target.value='';
    d.start().catch(e=>{ if(e&&e.code==='not_granted') toast('Mikrofon izni verilmedi. Yazarak devam et.'); });
  };
  return b;
}
function compareWords(target, said){
  const t=norm(target).split(' ').filter(Boolean), s=norm(said).split(' ').filter(Boolean);
  const m=t.length,n=s.length; const L=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)L[i][j]=t[i]===s[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const hit=new Set(); let i=0,j=0; while(i<m&&j<n){ if(t[i]===s[j]){hit.add(i);i++;j++;} else if(L[i+1][j]>=L[i][j+1]) i++; else j++; }
  const pct=m?Math.round(hit.size/m*100):0; const words=String(target).split(/\s+/);
  return {pct, missed:t.filter((_,k)=>!hit.has(k)), el:h('div',{class:'stack'},h('p',{class:'note '+(pct>=90?'good':pct>=70?'warn':'bad')},`Eşleşme: %${pct}`),h('p',{},words.map((w,k)=>[h('span',{class:'w '+(hit.has(k)?'ok':'miss')},w),' '])))};
}
function showFeedback(box,x,src){
  box.replaceChildren();
  if (x.comment) box.append(...paras(x.comment));
  const errs=(x.errors||[]).filter(e=>e&&e.o&&e.c);
  if (errs.length){ box.append(h('div',{class:'list'},errs.map(e=>h('div',{class:'err'},h('div',{class:'o'},e.o),h('div',{class:'c'},e.c),h('div',{class:'small muted'},(e.type?e.type+' · ':'')+(e.note||''))))));
    errs.forEach(e=>S.errors.push({o:e.o,c:e.c,type:e.type||'',note:e.note||'',date:todayKey(),src})); save(); box.append(h('p',{class:'tiny muted'},errs.length+' hata hata defterine eklendi.')); }
  else if (x.errors) box.append(h('p',{class:'note good'},'Dil hatası bulunmadı.'));
  if (x.better) box.append(h('details',{},h('summary',{},'Daha doğal / bir üst seviye versiyon'),h('div',{class:'reading stack',style:'margin-top:8px'},paras(x.better))));
}
function mcq(q, onAnswer){
  const why=h('p',{class:'small muted',hidden:true},q.why||'');
  const opts=h('div',{class:'opt'}); (q.options||[]).forEach((o,j)=>opts.append(h('button',{type:'button',onclick:()=>{ if(opts.dataset.d)return; opts.dataset.d=1; [...opts.children].forEach((b,k)=>{b.disabled=true; if(k===q.answer)b.classList.add('right'); else if(k===j)b.classList.add('wrong');}); why.hidden=false; onAnswer&&onAnswer(j===q.answer,j); }},o)));
  return h('div',{class:'stack'},opts,why);
}
function sheet(content){
  const bg=h('div',{class:'sheet-bg'}); const sh=h('div',{class:'sheet',role:'dialog','aria-modal':'true'},h('div',{class:'grab'}),content);
  const close=()=>{ bg.remove(); sh.remove(); document.removeEventListener('keydown',esc); };
  const esc=e=>{ if(e.key==='Escape') close(); };
  bg.onclick=close; document.addEventListener('keydown',esc); document.body.append(bg,sh); return {close, el:sh};
}
function pageHead(eyebrow,title,lead){ return h('div',{class:'stack'},h('span',{class:'eyebrow'},eyebrow),h('h1',{},title),lead?h('p',{class:'lead'},lead):null); }
