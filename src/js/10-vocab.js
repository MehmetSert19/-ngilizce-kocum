/* ================= vocabulary data =================
   Bands follow real frequency: NGSL 1.2 (2,818 most frequent headwords ≈ the "first 3000"),
   then the NGSL 31k frequency list up to ~5,000 and ~10,000.                         */
const BANDS = [
  {id:'k1', name:'En sık 1000', short:'1K', desc:'Günlük İngilizcenin %80’i bu kelimelerle.'},
  {id:'k2', name:'1000–2000', short:'2K', desc:'Gazete ve sohbetlerde sürekli karşına çıkar.'},
  {id:'k3', name:'2000–3000', short:'3K', desc:'B1–B2 için temel kelime hazinesi tamamlanır.'},
  {id:'awl', name:'Akademik çekirdek', short:'AWL', desc:'Akademik metinlerin anahtar kelimeleri, bağlam cümleleriyle.'},
  {id:'k5', name:'3000–5000', short:'5K', desc:'B2–C1: okumayı rahatlatan orta sıklık kelimeleri.'},
  {id:'k10', name:'5000–10000', short:'10K', desc:'C1+: nüans, akademik ve edebi kelimeler.'},
];
let WORDS=[]; const WMAP=new Map(); const LEX={}; const lexLoaded=new Set();
function addWord(o){ if(WMAP.has(o.id)) return; WORDS.push(o); WMAP.set(o.id,o); }
function loadStarter(){
  STARTER_RAW.split('\n').forEach(l=>{ const [t,w,pos,tr,s]=l.split('|'); const id=slug(w); LEX[id]={tr,pos,s}; if(t==='a') addWord({id,w,band:'awl'}); else addWord({id,w,band:'awl'}); });
}
async function loadWords(){
  loadStarter();
  try{
    const r=await fetch('data/words.json'); const j=await r.json();
    j.core.forEach(([w,def],i)=>addWord({id:slug(w),w,def,band:i<1000?'k1':i<2000?'k2':'k3'}));
    j.ext.forEach((w,i)=>addWord({id:slug(w),w,band:i<2200?'k5':'k10'}));
  }catch(e){ console.warn('word list',e); }
  try{ const V=await pack('vocab'); if(V) for(const [id,v] of Object.entries(V)) LEX[id]=Object.assign({},LEX[id]||{},v); }catch(e){}
  (S.custom||[]).forEach(x=>{ addWord({id:x.id,w:x.w,band:'my'}); if(x.tr&&!LEX[x.id]) LEX[x.id]={tr:x.tr,pos:x.pos,s:x.s}; });
}
const wordById = id => WMAP.get(id);
const lexKey = id => 'lex_'+(hash(id)%64);
async function loadLexFor(ids){
  const keys=[...new Set(ids.map(lexKey))].filter(k=>!lexLoaded.has(k));
  await Promise.all(keys.map(async k=>{ lexLoaded.add(k); const d=await docGet(k); if(d&&d.m) for(const [id,v] of Object.entries(d.m)) if(!LEX[id]) LEX[id]=v; }));
}
async function saveLex(ids){
  const byKey={}; ids.forEach(id=>{ (byKey[lexKey(id)]=byKey[lexKey(id)]||[]).push(id); });
  for (const [k,list] of Object.entries(byKey)){ const d=(await docGet(k))||{m:{}}; d.m=d.m||{}; list.forEach(id=>{ if(LEX[id]) d.m[id]=LEX[id]; }); await docSet(k,d); }
}
/* Ask the teacher for Turkish meaning, context sentence, word family and collocations (cached per word). */
const lexPending=new Map();
async function ensureLex(ids){
  ids=ids.filter(id=>WMAP.has(id)); await loadLexFor(ids);
  const miss=ids.filter(id=>!LEX[id]||!LEX[id].s||!LEX[id].tr); if(!miss.length||!aiAvailable()) return;
  const key=miss.join(','); if(lexPending.has(key)) return lexPending.get(key);
  const p=(async()=>{
    const list=miss.map(id=>wordById(id).w);
    const r=await askJSON(`Türk bir İngilizce öğrencisi (${S.level||'B1'}) için şu kelimelerin her biri için sözlük kartı hazırla: ${list.join(', ')}.
JSON: {"cards":[{"w":"kelime (aynen)","pos":"noun/verb/adj/adv/prep/...","ipa":"/IPA/","tr":"en yaygın 1-3 Türkçe anlam","ac":"1-2 cümlelik Türkçe açıklama: ne anlama gelir, hangi bağlamda/üslupta kullanılır","s":"En yaygın anlamıyla, doğal, öğretici bir İngilizce cümle (8-16 kelime); kelime cümlede geçtiği hâliyle *yıldız* içinde","str":"cümlenin Türkçesi","fam":{"noun":"aynı ailedeki isim(ler), yoksa boş","verb":"fiil","adj":"sıfat","adv":"zarf"},"col":["sık kullanılan 2-3 collocation"],"tip":"Türklerin bu kelimede sık yaptığı hata veya kullanım notu, kısa Türkçe (yoksa boş)"}]}`,{tier:'quick'});
    for (const c of (r.cards||[])){ const id=slug(c.w||''); const tgt=miss.find(m=>m===id)||miss.find(m=>wordById(m).w.toLowerCase()===String(c.w).toLowerCase()); if(tgt&&c.s){ let s=c.s; if(!/\*.+\*/.test(s)){ const w=wordById(tgt).w; s=s.replace(new RegExp('\\b('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\w*)','i'),'*$1*'); } LEX[tgt]={tr:c.tr,ac:c.ac,pos:c.pos,ipa:c.ipa,s,str:c.str,fam:c.fam,col:c.col,tip:c.tip}; } }
    await saveLex(miss);
  })().finally(()=>lexPending.delete(key));
  lexPending.set(key,p); return p;
}
function answerOf(id){ const L=LEX[id]; const m=L&&L.s&&L.s.match(/\*(.+?)\*/); return m?m[1]:wordById(id).w; }

/* ================= SRS (SM-2 style) ================= */
function nextIntervals(c){ if(!c||c.r===0) return [1,1,3]; if(c.r===1) return [3,4,6]; return [Math.max(c.i+1,Math.round(c.i*1.2)), Math.round(c.i*c.e), Math.round(c.i*c.e*1.3)]; }
function bankWords(){ return Object.entries(CARDS).filter(([id,c])=>c.b).map(([id])=>id); }
function grade(id,q){
  const c = CARDS[id] || {e:2.5,i:0,r:0,l:0,d:0};
  const wasBank=!!c.b; delete c.nw;
  if (q===0){ c.r=0; c.l=(c.l||0)+1; c.i=0; c.e=Math.max(1.3,c.e-0.2); c.d=Date.now()+10*60000; if(c.b){ c.b=0; c.k=0; S.dropped=(S.dropped||[]).filter(x=>x.id!==id); S.dropped.push({id,date:todayKey()}); } }
  else { c.i = nextIntervals(c)[q-1]; c.e=Math.max(1.3, c.e+(q===1?-0.15:q===3?0.15:0)); c.r++; c.d=startOfDay(Date.now())+c.i*864e5; if(c.i>=21 && !c.b){ c.b=1; S.dropped=(S.dropped||[]).filter(x=>x.id!==id); toast('🪙 “'+wordById(id).w+'” kumbaraya girdi'); addXP(5); } }
  CARDS[id]=c; saveCard(id); const d=day(); d.reviews=(d.reviews||0)+1; addXP(q===0?1:2);
  if(d.reviews>=20) markDone('vocab'); save();
  return wasBank && !c.b;
}
function currentBand(){ const order=['k1','k2','k3','awl','k5','k10']; const b=S.settings.band; if(b&&order.includes(b)) return b;
  for (const id of order){ const p=bandProgress(id); if(p.pct<85) return id; } return 'k10'; }
function bandProgress(id){ const list=WORDS.filter(w=>w.band===id); const seen=list.filter(w=>CARDS[w.id]).length; const bank=list.filter(w=>CARDS[w.id]&&CARDS[w.id].b).length; return {total:list.length, seen, bank, pct:list.length?Math.round(seen/list.length*100):0}; }
function newWordsFrom(band,n){ const out=[]; for(const w of WORDS){ if(out.length>=n) break; if(w.band===band && !CARDS[w.id]) out.push(w.id); } if(out.length<n && band!=='my'){ for(const w of WORDS){ if(out.length>=n) break; if(w.band==='my'&&!CARDS[w.id]) out.unshift(w.id); } } return out; }
function dueIds(){ const now=Date.now(); return Object.entries(CARDS).filter(([id,c])=>c.d<=now && WMAP.has(id)).sort((a,b)=>a[1].d-b[1].d).map(([id])=>id); }
function newLeft(){ return Math.max(0, S.settings.newPerDay - (day().newCount||0)); }

/* ================= vocabulary page ================= */
function vVocab(main){
  const mode = sessionStorage.getItem('ik_vmode')||'learn';
  const modes=[['learn','Çalış'],['scan','Hızlı tarama'],['bank','Kumbara'],['forms','Kelime aileleri'],['lists','Listeler']];
  main.append(pageHead('Aralıklı tekrar · aktif hatırlama · bağlam','Kelime'));
  const seg=h('div',{class:'seg',role:'group','aria-label':'Kelime modları'}); const area=h('div',{class:'stack'});
  const draw=m=>{ try{sessionStorage.setItem('ik_vmode',m);}catch(e){} seg.replaceChildren(...modes.map(([id,l])=>h('button',{type:'button','aria-pressed':String(id===m),onclick:()=>draw(id)},l))); area.replaceChildren(); stopSpeak(); ({learn:vLearn,scan:vScan,bank:vBank,forms:vForms,lists:vLists})[m](area); };
  main.append(seg,area); draw(mode);
}
function bandPill(id){ const b=BANDS.find(x=>x.id===id); return h('span',{class:'pill teal'},b?b.short:'Senin'); }
function sentenceEl(id,reveal){ const L=LEX[id]; const s=L&&L.s; if(!s) return null; const parts=s.split(/\*(.+?)\*/); return h('p',{class:'sent'},parts.map((p,i)=>i%2?(reveal?h('mark',{},p):h('span',{class:'blank'},p[0]+'·'.repeat(Math.max(2,p.length-1)))):p)); }
function famEl(L){ if(!L||!L.fam) return null; const f=L.fam; if(typeof f==='string') return h('div',{class:'stack',style:'gap:4px'},h('span',{class:'eyebrow'},'Kelime ailesi'),h('p',{class:'small'},f)); const keys=[['noun','isim'],['verb','fiil'],['adj','sıfat'],['adv','zarf']].filter(([k])=>f[k]&&String(f[k]).trim()&&String(f[k]).trim()!=='-'); if(!keys.length) return null; return h('div',{class:'fam'},keys.map(([k,t])=>h('div',{},h('div',{class:'k'},t+' · '+k),h('div',{class:'v'},String(f[k]))))); }
function exEl(en,tr){ const parts=en.split(/\*(.+?)\*/); return h('div',{class:'stack',style:'gap:2px'},h('div',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start'},h('p',{class:'sent',style:'margin:0;min-width:0'},parts.map((p,i)=>i%2?h('mark',{},p):p)),speakBtn(en.replace(/\*/g,''),'')),tr?h('p',{class:'small muted',lang:'tr',style:'margin:0'},tr):null); }
function wordInfo(id){
  const w=wordById(id), L=LEX[id]||{};
  const exs=[]; if(L.s) exs.push([L.s,L.str]); (L.ex||[]).forEach(x=>exs.push(x));
  return h('div',{class:'stack'},
    h('div',{class:'row'},h('span',{class:'word',style:'font-family:var(--f-display);font-size:1.9rem;color:var(--sea);line-height:1.1'},w.w),L.pos?h('span',{class:'pill'},L.pos):null,L.ipa?h('span',{class:'mono small muted'},L.ipa):null,speakBtn(w.w,'')),
    L.tr?h('div',{style:'font-family:var(--f-display);font-size:1.25rem;color:var(--sea)'},L.tr):null,
    L.ac?h('p',{class:'note small',lang:'tr'},L.ac):(w.def?h('p',{class:'small muted'},'EN: '+w.def):null),
    exs.length?h('span',{class:'eyebrow'},exs.length>1?'Örnekler':'Örnek'):null,
    ...exs.map(([en,tr])=>exEl(en,tr)),
    L.col&&L.col.length?h('div',{class:'stack',style:'gap:4px'},h('span',{class:'eyebrow'},'Kalıplar'),h('div',{class:'row'},L.col.map(c=>h('span',{class:'pill gold'},c)))):null,
    famEl(L),
    L.tip?h('p',{class:'note warn small',lang:'tr'},h('b',{},'Dikkat: '),L.tip):null,
    L.ac&&w.def?h('p',{class:'tiny muted'},'EN: '+w.def):null);
}
function vLearn(area){
  let queue=[], idx=0, done=0;
  const head=h('div',{class:'row small muted'}); const box=h('div',{class:'stack'});
  area.append(head,box);
  const build=()=>{ const due=dueIds(); const fresh=newWordsFrom(currentBand(),newLeft()); queue=[...due.map(id=>({id,n:!!CARDS[id].nw})),...fresh.map(id=>({id,n:true}))]; idx=0; };
  async function next(){
    box.replaceChildren(); if(idx>=queue.length) build();
    if(!queue.length){ head.replaceChildren(); box.append(h('div',{class:'card'},h('h2',{},'Bugünlük tamam 🎉'),h('p',{},`Bu oturumda ${done} kart çalıştın. Vadesi gelenler zamanında geri dönecek.`),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ S.settings.newPerDay+=5; save(); next(); }},'+5 yeni kelime'),h('button',{onclick:()=>{ sessionStorage.setItem('ik_vmode','scan'); route(); }},'Hızlı taramaya geç')))); if(done) markDone('vocab'); return; }
    const it=queue[idx]; const w=wordById(it.id); if(!w){ idx++; return next(); }
    head.replaceChildren(`${queue.length-idx} kart kaldı`, it.n?h('span',{class:'pill warn'},'Yeni'):h('span',{class:'pill'},'Tekrar'), bandPill(w.band), CARDS[it.id]&&CARDS[it.id].b?h('span',{class:'pill gold'},'🪙 kumbara denetimi'):null);
    box.append(spinner('Kart hazırlanıyor…'));
    try{ await ensureLex(queue.slice(idx,idx+10).map(q=>q.id)); }catch(e){ /* offline: fall back to EN definition */ }
    box.replaceChildren(); it.n?intro(it.id):quiz(it.id,it);
  }
  function intro(id){
    box.append(h('div',{class:'card flash pop'},h('span',{class:'eyebrow'},'Yeni kelime · önce tanı'),wordInfo(id),
      h('p',{class:'tiny muted'},'Cümleyi sesli tekrar et. Sonra kelimeyi görmeden hatırlamaya çalışacaksın.'),
      h('div',{class:'row'},h('button',{class:'primary big',onclick:()=>{ day().newCount=(day().newCount||0)+1; save(); box.replaceChildren(); quiz(id,{n:true}); }},'Anladım, beni test et'),
        h('button',{class:'ghost',onclick:()=>{ CARDS[id]={e:2.6,i:30,r:3,l:0,d:startOfDay(Date.now())+30*864e5,b:1,k:1}; saveCard(id); addXP(2); toast('🪙 Kumbaraya eklendi'); idx++; done++; next(); }},'Bunu zaten biliyorum'))));
  }
  function quiz(id,it){
    const w=wordById(id), L=LEX[id]||{}; const ans=answerOf(id);
    const inp=h('input',{type:'text',id:'vocab-answer',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'Kelimeyi yaz'});
    const fb=h('div',{class:'stack'}); const check=h('button',{class:'primary',type:'submit'},'Kontrol et');
    const prompt = L.tr ? [h('div',{class:'tr'},L.tr), L.pos?h('span',{class:'pill'},L.pos):null, sentenceEl(id,false)] : [h('p',{class:'tr'},w.def||'(anlam yükleniyor)'), h('p',{class:'tiny muted'},'İngilizce tanımdaki kelimeyi yaz.')];
    const promptBox=h('div',{class:'stack'},prompt);
    const card=h('div',{class:'card flash pop'},promptBox,h('form',{class:'stack',onsubmit:e=>{e.preventDefault();reveal();}},inp,h('div',{class:'row'},check,h('button',{type:'button',class:'ghost',onclick:()=>{inp.value='';reveal();}},'Bilmiyorum, göster'))),fb);
    box.append(card); setTimeout(()=>inp.focus(),0); let shown=false;
    function reveal(){
      if(shown) return; shown=true; const g=norm(inp.value), a=norm(ans), base=norm(w.w);
      const ok=g&&(g===a||g===base); const close=!ok&&g&&(lev(g,a)<=1||lev(g,base)<=1);
      inp.disabled=true; check.disabled=true; promptBox.replaceChildren(wordInfo(id));
      fb.append(h('p',{class:'note '+(ok?'good':close?'warn':'bad')}, ok?'Doğru!':close?`Neredeyse: “${ans}”. Yazılışa dikkat.`:`Doğrusu: “${ans}”.`));
      if(L.s && !ok) speak(L.s.replace(/\*/g,''));
      const iv=nextIntervals(CARDS[id]); const fmt=n=>n+' g';
      const rb=(q,label,sub)=>h('button',{type:'button',onclick:()=>{ const dropped=grade(id,q); done++; idx++; if(q===0) queue.push({id,n:false}); if(dropped) toast('Kumbaradan düştü, tekrar öğreneceğiz.'); next(); }},label,h('small',{},sub));
      fb.append(h('div',{class:'rate'},rb(0,'Tekrar','10 dk'),rb(1,'Zor',fmt(iv[0])),rb(2,'İyi',fmt(iv[1])),rb(3,'Kolay',fmt(iv[2]))));
      (ok?fb.querySelectorAll('.rate button')[2]:fb.querySelector('.rate button')).focus();
    }
  }
  build(); next();
}
/* Quick sweep: mark words you already know; every 5th "known" is verified with a 4-choice definition check. */
function vScan(area){
  const band=currentBand(); let known=0, sinceCheck=0;
  const info=h('p',{class:'lead'},'Temelin var: bildiğin kelimeleri hızla kumbaraya at, bilmediklerini öğrenme sırasına koy. Her 5 “biliyorum”dan birini kısa bir soruyla doğrularım. Kumbaradaki kelimeler 30 gün sonra denetime gelir.');
  const bandSel=h('select',{id:'scan-band','aria-label':'Liste'},BANDS.map(b=>h('option',{value:b.id,selected:b.id===band?true:null},b.name)));
  const box=h('div',{class:'stack'}); const stat=h('div',{class:'row small muted'});
  area.append(info,h('label',{class:'field'},'Liste',bandSel),stat,box);
  bandSel.onchange=()=>next();
  const pool=()=>WORDS.filter(w=>w.band===bandSel.value&&!CARDS[w.id]);
  async function next(){
    const p=pool(); stat.replaceChildren(`Bu listede ${p.length} işaretlenmemiş kelime · bu oturumda ${known} kelime kumbaraya`);
    if(!p.length){ box.replaceChildren(h('p',{class:'note good'},'Bu listedeki tüm kelimeleri gördün.')); return; }
    const w=p[0]; box.replaceChildren(spinner(''));
    try{ await loadLexFor([w.id]); }catch(e){}
    const L=LEX[w.id]||{};
    const known1=()=>{ sinceCheck++; if(sinceCheck>=5 && pool().length>4){ sinceCheck=0; return verify(w); } bank(w.id); };
    box.replaceChildren(h('div',{class:'card flash pop',style:'align-items:center;text-align:center'},
      h('div',{class:'word'},w.w),speakBtn(w.w,''),
      L.tr?h('p',{class:'small muted'},'(anlamı görmek için “Emin değilim”)'):w.def?h('details',{},h('summary',{class:'small muted'},'İngilizce tanımı gör'),h('p',{class:'small'},w.def)):null,
      h('div',{class:'grid3',style:'width:100%'},
        h('button',{class:'gold big',onclick:known1},'Biliyorum'),
        h('button',{class:'big',onclick:()=>learn(w.id)},'Emin değilim'),
        h('button',{class:'big',onclick:()=>learn(w.id)},'Bilmiyorum'))));
  }
  function bank(id){ CARDS[id]={e:2.6,i:30,r:3,l:0,d:startOfDay(Date.now())+30*864e5,b:1,k:1}; saveCard(id); known++; addXP(1); next(); }
  function learn(id){ CARDS[id]={e:2.5,i:0,r:0,l:0,d:Date.now(),nw:1}; saveCard(id); day().newCount=(day().newCount||0); save(); toast('Öğrenme sırasına eklendi'); next(); }
  function verify(w){
    const defs=WORDS.filter(x=>x.def&&x.id!==w.id&&x.band===w.band);
    if(!w.def||defs.length<3){ return bank(w.id); }
    const opts=shuffle([w.def,...shuffle(defs).slice(0,3).map(x=>x.def)]); const ans=opts.indexOf(w.def);
    box.replaceChildren(h('div',{class:'card pop'},h('span',{class:'eyebrow'},'Doğrulama'),h('h2',{},`“${w.w}” ne demek?`),mcq({options:opts,answer:ans},ok=>{ setTimeout(()=>ok?bank(w.id):learn(w.id), ok?500:1400); })));
  }
  next();
}
function jarSvg(pct){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 96 112'); s.setAttribute('class','jar'); s.setAttribute('aria-hidden','true');
  const fillH=Math.max(4,Math.min(80,80*pct)); const y=100-fillH;
  s.innerHTML=`<defs><clipPath id="jc"><path d="M20 24h56v6c8 4 10 10 10 18v44a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V48c0-8 2-14 10-18z"/></clipPath></defs>
  <rect x="0" y="${y}" width="96" height="${fillH+12}" fill="var(--gold)" clip-path="url(#jc)" opacity=".9"/>
  ${[...Array(Math.round(pct*9))].map((_,i)=>`<circle cx="${22+((i*23)%52)}" cy="${96-((i*13)%Math.max(8,fillH-6))}" r="6" fill="var(--gold-soft)" stroke="var(--gold)" clip-path="url(#jc)"/>`).join('')}
  <path d="M20 24h56v6c8 4 10 10 10 18v44a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V48c0-8 2-14 10-18z" fill="none" stroke="var(--sea)" stroke-width="3"/>
  <rect x="16" y="12" width="64" height="12" rx="4" fill="var(--sea)"/><rect x="40" y="15" width="16" height="4" rx="2" fill="var(--surface)"/>`;
  return s;
}
function vBank(area){
  const ids=bankWords(); const total=ids.length; const goal=[500,1000,2000,3000,5000,8000,10000].find(g=>g>total)||10000;
  const dropped=(S.dropped||[]).filter(x=>CARDS[x.id]&&!CARDS[x.id].b);
  const dueBank=ids.filter(id=>CARDS[id].d<=Date.now()).length;
  area.append(h('div',{class:'card'},h('div',{class:'bank'},jarSvg(total/goal),h('div',{class:'stack',style:'gap:6px'},h('span',{class:'eyebrow'},'Kelime kumbaran'),h('div',{style:'font-family:var(--f-display);font-size:2.4rem;color:var(--sea);line-height:1'},String(total)),h('p',{class:'small muted'},`Sıradaki hedef: ${goal} kelime`),h('div',{class:'bar gold'},h('i',{style:`width:${Math.min(100,total/goal*100)}%`})))),
    h('p',{class:'small'},'Bir kelime, 21 günden uzun aralıkla doğru hatırlandığında (veya hızlı taramada “biliyorum” deyip doğrulandığında) kumbaraya girer. Kumbaradaki kelimeler belirli aralıklarla denetime gelir. Unutursan kumbaradan düşer ve yeniden öğrenme sırasına girer.'),
    dueBank?h('p',{class:'note warn'},`${dueBank} kumbara kelimesi denetim bekliyor. “Çalış” sekmesinde sırayla gelecekler.`):null));
  area.append(h('h3',{},'Unutulanlar · tekrar hatırlatılacaklar'));
  if(dropped.length) area.append(h('div',{class:'card flat'},h('div',{class:'coins'},dropped.slice(-60).reverse().map(x=>h('button',{type:'button',class:'coin drop',onclick:()=>showWord(x.id)},wordById(x.id).w))),h('p',{class:'tiny muted'},'Bunlar kısa aralıklarla yeniden soruluyor.')));
  else area.append(h('p',{class:'muted small'},'Kumbaradan düşen kelime yok.'));
  area.append(h('h3',{},'Son eklenenler'));
  area.append(h('div',{class:'card flat'},total?h('div',{class:'coins'},ids.slice(-120).reverse().map(id=>h('button',{type:'button',class:'coin',onclick:()=>showWord(id)},wordById(id)?wordById(id).w:id))):h('p',{class:'muted small'},'Henüz boş. Hızlı tarama ile bildiklerini hemen atabilirsin.')));
}
async function showWord(id){ const body=h('div',{class:'stack'},spinner('')); sheet(body); try{ await ensureLex([id]); }catch(e){} body.replaceChildren(wordInfo(id)); }

/* Word families: how English builds noun/verb/adj/adv forms */
const SUFFIXES=[
  ['İsim (noun)','-tion/-sion, -ment, -ness, -ity, -ance/-ence, -er/-or, -ship, -ism','decide → decision, develop → development, kind → kindness, able → ability, perform → performance'],
  ['Fiil (verb)','-ize/-ise, -en, -ify, -ate','modern → modernize, short → shorten, simple → simplify, active → activate'],
  ['Sıfat (adj)','-ful, -less, -ous, -ive, -al, -able/-ible, -ic, -y','care → careful/careless, danger → dangerous, create → creative, nation → national, read → readable'],
  ['Zarf (adv)','çoğunlukla sıfat + -ly','careful → carefully, quick → quickly, (dikkat: good → well, fast → fast, hard → hard)'],
];
const FORM_QS=[
  ['The ___ of the new bridge took three years.',['construct','construction','constructive','constructively'],1,'“The … of” kalıbında isim gelir.'],
  ['She spoke very ___ about her plans.',['confident','confidence','confidently','confide'],2,'Fiili (spoke) niteleyen zarf.'],
  ['We need to ___ the process to save time.',['simple','simplicity','simply','simplify'],3,'“need to” + fiil.'],
  ['It was a very ___ decision.',['wisdom','wise','wisely','wiser'],1,'İsmi (decision) niteleyen sıfat.'],
  ['There has been a sharp ___ in prices.',['increase','increasing','increasingly','increased'],0,'“a sharp …” → isim (increase isim de olur).'],
  ['The results were ___ different from what we expected.',['significant','significance','significantly','signify'],2,'Sıfatı (different) niteleyen zarf.'],
  ['His ___ to help surprised everyone.',['willing','willingly','willingness','will'],2,'“His …” iyelik + isim.'],
  ['Smoking can seriously ___ your health.',['damage','damaging','damaged','damagingly'],0,'“can” + yalın fiil.'],
  ['The instructions were not ___ enough.',['clear','clearly','clarity','clarify'],0,'“be” fiilinden sonra sıfat.'],
  ['The company made an ___ to reduce costs.',['attempt','attempted','attempting','attemptive'],0,'“an …” → isim.'],
  ['She is a highly ___ manager.',['effect','effective','effectively','effectiveness'],1,'“highly” + sıfat + isim.'],
  ['We discussed the ___ of the plan.',['weak','weaken','weakly','weaknesses'],3,'“the … of” → isim (çoğul).'],
  ['Prices rose ___ last year.',['dramatic','dramatically','drama','dramatize'],1,'Fiili (rose) niteleyen zarf.'],
  ['Technology has ___ the way we communicate.',['transformation','transformed','transformative','transformationally'],1,'“has” + V3.'],
  ['The ___ of the study were surprising.',['find','finds','findings','founded'],2,'Akademik isim: findings (bulgular).'],
  ['It is ___ to finish this by Friday.',['possibility','possible','possibly','possibilities'],1,'“It is” + sıfat.'],
].map(([q,o,a,why])=>({q,options:o,answer:a,why}));
function vForms(area){
  area.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Kelime nasıl kalıcı öğrenilir?'),
    h('p',{class:'small'},'Bir kelimeyi tek başına değil ailesiyle (decide · decision · decisive · decisively), en sık birlikte kullanıldığı kelimelerle (make a decision) ve bir cümle içinde öğren. Cümlede hangi formun geleceğini konumu söyler: “the … of” isim, “to …” fiil, ismin önü sıfat, fiilin yanı zarf.'),
    h('div',{class:'list'},SUFFIXES.map(([t,s,e])=>h('div',{class:'err'},h('strong',{},t),h('div',{class:'mono small'},s),h('div',{class:'small muted'},e))))));
  const game=h('div',{class:'stack'}); area.append(h('h3',{},'Doğru formu seç'),game);
  async function start(useAI){
    let qs=shuffle(FORM_QS).slice(0,8);
    if(useAI){ game.replaceChildren(spinner('Senin kelimelerinden sorular hazırlanıyor…')); try{
      const pool=shuffle(Object.keys(CARDS).filter(id=>LEX[id]&&LEX[id].fam)).slice(0,10).map(id=>wordById(id).w);
      const r=await askJSON(`${profile()}\nKelime ailesi (noun/verb/adj/adv) alıştırması hazırla. ${pool.length?'Şu kelimelerin ailelerini kullan: '+pool.join(', '):'B1-C1 akademik kelimeler kullan'}. 10 soru: her biri bir boşluklu (___) İngilizce cümle ve aynı ailenin 4 formu.\nJSON: {"qs":[{"q":"cümle ___","options":["4 form"],"answer":doğru indeks,"why":"Türkçe kısa: konumdan neden bu form"}]}`);
      if(r.qs&&r.qs.length) qs=r.qs; }catch(e){ game.replaceChildren(errBox(e,()=>start(true))); return; } }
    let k=0,score=0;
    const step=()=>{ if(k>=qs.length){ addXP(score*3); game.replaceChildren(h('div',{class:'card pop'},h('h2',{},`${score} / ${qs.length}`),h('p',{},score>=qs.length*0.8?'Harika! Formları konumdan tanıyorsun.':'Yanlışları tekrar oku: kural hep cümledeki konumda.'),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>start(false)},'Yeni tur'),aiAvailable()?h('button',{onclick:()=>start(true)},'Benim kelimelerimle'):null))); return; }
      const q=qs[k]; const nextB=h('button',{class:'primary',hidden:true,onclick:()=>{k++;step();}},'Sonraki');
      game.replaceChildren(h('div',{class:'card pop'},h('div',{class:'row between'},h('span',{class:'eyebrow mono'},`${k+1}/${qs.length}`),h('span',{class:'pill gold'},score+' doğru')),h('p',{style:'font-size:1.1rem'},q.q),mcq(q,ok=>{ if(ok) score++; else S.errors.push({o:q.q.replace('___','['+'?'+']'),c:q.q.replace('___',q.options[q.answer]),type:'Kelime formu',note:q.why||'',date:todayKey(),src:'kelime'}); nextB.hidden=false; nextB.focus(); }),nextB)); };
    step();
  }
  start(false);
}
function vLists(area){
  const cur=currentBand();
  area.append(h('p',{class:'lead'},'Kelimeler gerçek kullanım sıklığına göre sıralı. Bir listenin %85’ini gördüğünde yeni kartlar otomatik olarak sıradaki listeden gelir. İstersen bir listeyi elle seçebilirsin.'));
  area.append(h('div',{class:'stack'},BANDS.map(b=>{ const p=bandProgress(b.id);
    return h('div',{class:'card flat'},h('div',{class:'row between'},h('div',{},h('strong',{},b.name),' ',b.id===cur?h('span',{class:'pill teal'},'Şu an'):null),h('span',{class:'mono small muted'},`${p.bank} 🪙 · ${p.seen}/${p.total}`)),h('p',{class:'small muted'},b.desc),h('div',{class:'bar'},h('i',{style:`width:${p.pct}%`})),
      h('div',{class:'row'},h('button',{class:b.id===S.settings.band?'primary':'',onclick:()=>{ S.settings.band=b.id; save(); route(); }},b.id===S.settings.band?'Seçili':'Bu listeden çalış'))); })));
  if(S.settings.band) area.append(h('button',{class:'ghost',onclick:()=>{ S.settings.band=''; save(); route(); }},'Otomatik ilerlemeye dön'));
  const np=h('select',{id:'set-new'},[5,8,10,12,15,20,25,30].map(n=>h('option',{value:n,selected:n===S.settings.newPerDay?true:null},n+' yeni kelime / gün')));
  np.onchange=()=>{ S.settings.newPerDay=Number(np.value); save(); toast('Kaydedildi'); };
  area.append(h('label',{class:'field'},'Günlük yeni kelime',np));
  // own words
  const inp=h('input',{type:'text',id:'my-word',placeholder:'Kendi kelimeni ekle (ör. take for granted)'});
  const add=h('button',{onclick:async()=>{ const w=inp.value.trim(); if(!w) return; const id=slug(w); if(WMAP.has(id)){ toast('Bu kelime zaten listede'); return; } S.custom.push({id,w}); addWord({id,w,band:'my'}); save(); inp.value=''; toast('Eklendi, öğrenme sırasında ilk gelecek'); try{ await ensureLex([id]); const L=LEX[id]; if(L){ Object.assign(S.custom.find(x=>x.id===id),{tr:L.tr,pos:L.pos,s:L.s}); save(); } }catch(e){} }},'Ekle');
  area.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'Kendi listen'),h('div',{class:'row'},h('div',{style:'flex:1;min-width:180px'},inp),add),h('p',{class:'tiny muted'},'Okuma ve dinlemede seçtiğin kelimeler de buraya eklenir.')));
  area.append(h('p',{class:'tiny muted'},'Kaynak: New General Service List 1.2 (Browne, Culligan & Phillips) ve NGSL frekans listesi, CC BY-SA 4.0. Oxford 3000/5000 telifli olduğu için onlarla büyük ölçüde örtüşen bu açık listeler kullanıldı.'));
}
function addWordsToDeck(list){ let n=0; for(const x of list){ if(!x||!x.w) continue; const id=slug(x.w); if(!WMAP.has(id)){ S.custom.push({id,w:x.w,tr:x.tr||'',pos:x.pos||'',s:x.s||''}); addWord({id,w:x.w,band:'my'}); n++; } if(x.tr&&!LEX[id]) LEX[id]={tr:x.tr,pos:x.pos,s:x.s&&/\*/.test(x.s)?x.s:(x.s||'').replace(new RegExp('\\b('+x.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\w*)','i'),'*$1*')}; if(!CARDS[id]){ CARDS[id]={e:2.5,i:0,r:0,l:0,d:Date.now(),nw:1}; saveCard(id); } } save(); return n; }
