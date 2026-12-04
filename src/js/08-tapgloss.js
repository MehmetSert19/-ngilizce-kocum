/* ================= dokun-çevir: her yerde =================
   Kelimeye dokun  -> üstünde küçük baloncuk: bu cümledeki Türkçe anlamı
   Uzun bas        -> cümlenin Türkçesi hemen altında açılır/kapanır (butonlarda da çalışır)
   Metin yer değiştirmez; sadece İngilizce görünen metinde devreye girer. */
const TG = {bubble:null, cache:null, press:null, swallow:0};
const TG_SKIP = 'input,textarea,select,[contenteditable],nav,.side,.bottom,.toast,.tg-bubble,.tg-under,[data-notr],[lang=tr]:not(html),svg,code,.ipa,.blank';
const TG_INTERACTIVE = 'button,a,label,summary,[role=button]:not(.tok)';
const TR_CH = /[çğışöüÇĞİŞÖÜâî]/;
const EN_HINT = /\b(the|a|an|is|are|am|was|were|be|been|to|of|and|or|in|on|at|for|from|with|by|you|i|it|its|that|this|these|those|there|have|has|had|do|does|did|will|would|can|could|should|my|your|our|their|what|how|why|when|where|who|not|they|we|he|she|if|but|so|as|about|than|more)\b/i;

function tgLooksEnglish(t){
  t=String(t||'').trim(); if(!/[A-Za-z]{2}/.test(t)) return false;
  if (TR_CH.test(t)){ const all=t.split(/\s+/).filter(Boolean); const trw=all.filter(w=>TR_CH.test(w)).length; const hints=(t.match(new RegExp(EN_HINT.source,'gi'))||[]).length; return all.length>=6 && trw/all.length<0.15 && hints>=3; }
  const ws=t.match(/[A-Za-z']+/g)||[];
  if (ws.length>=3) return EN_HINT.test(t);
  return ws.length>0 && ws.every(w=>WMAP.has(slug(w)) || EN_HINT.test(w));
}
function tgCacheGet(k){ if(!TG.cache) TG.cache=lsGet('tgc')||{}; return TG.cache[k]; }
function tgCacheSet(k,v){ if(!TG.cache) TG.cache=lsGet('tgc')||{}; TG.cache[k]=v; const ks=Object.keys(TG.cache); if(ks.length>400) ks.slice(0,ks.length-400).forEach(x=>delete TG.cache[x]); lsSet('tgc',TG.cache); }

function tgCaret(x,y){
  try{
    if (document.caretPositionFromPoint){ const p=document.caretPositionFromPoint(x,y); if(p) return {node:p.offsetNode, off:p.offset}; }
    if (document.caretRangeFromPoint){ const r=document.caretRangeFromPoint(x,y); if(r) return {node:r.startContainer, off:r.startOffset}; }
  }catch(e){}
  return null;
}
/* the English word under a screen point, or null */
function tgWordAt(x,y){
  const c=tgCaret(x,y); if(!c||!c.node||c.node.nodeType!==3) return null;
  const node=c.node, txt=node.data, par=node.parentElement; if(!par||par.closest(TG_SKIP)) return null;
  let a=Math.min(c.off,txt.length), b=a; const isW=ch=>/[A-Za-z'’-]/.test(ch);
  if (!isW(txt[a]||'') && isW(txt[a-1]||'')) a--, b--;
  while(a>0 && isW(txt[a-1])) a--; while(b<txt.length && isW(txt[b])) b++;
  let word=txt.slice(a,b).replace(/^['’-]+|['’-]+$/g,''); if(!/[A-Za-z]/.test(word)) return null;
  const r=document.createRange(); r.setStart(node,a); r.setEnd(node,b); const rect=r.getBoundingClientRect();
  if (!par.closest(TG_INTERACTIVE) && (x<rect.left-6||x>rect.right+6||y<rect.top-6||y>rect.bottom+6)) return null;   // tapped blank space
  return {node, a, b, word, rect};
}
function tgIsEnglish(hit){ const n=hit.node; if(n.parentElement.closest('[lang=en]')||tgLooksEnglish(n.data)) return true; if(n.data.trim().split(/\s+/).length>2) return false; const t=tgTextNodes(tgBlock(n)).map(x=>x.data).join(''); return t.length<3000 && tgLooksEnglish(t); }
/* nearest block-level ancestor (buttons count as blocks) */
function tgBlock(node){
  let el=node.nodeType===3?node.parentElement:node;
  while (el && el!==document.body){
    if (el.matches('button,.btn,[role=button]:not(.tok),label,summary,li,p,h1,h2,h3,h4,td')) return el;
    const d=getComputedStyle(el).display; if(!d.startsWith('inline') && d!=='contents') return el;
    el=el.parentElement;
  }
  return el;
}
function tgTextNodes(el){
  const out=[]; const tw=document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode:n=>n.parentElement&&n.parentElement.closest('.tg-under,.tg-skip,svg')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n; while((n=tw.nextNode())) out.push(n); return out;
}
/* sentence around a word: text + the DOM point where it ends */
function tgSentence(hit){
  let block=tgBlock(hit.node), nodes=tgTextNodes(block), full=nodes.map(n=>n.data).join('');
  if (!tgLooksEnglish(full) || full.length>3000){ block=hit.node.parentElement; nodes=[hit.node]; full=hit.node.data; }
  let pos=0; for(const n of nodes){ if(n===hit.node){ pos+=hit.a; break; } pos+=n.data.length; }
  const re=/[.!?…]+["'”’)]*\s+|\n+/g; let s=0, e=full.length, m;
  while((m=re.exec(full))){ const end=m.index+m[0].length; if(end<=pos) s=end; else { e=m.index+m[0].replace(/\s+$/,'').length; break; } }
  const text=full.slice(s,e).trim();
  let acc=0, endNode=nodes[nodes.length-1], endOff=endNode?endNode.data.length:0;
  for(const n of nodes){ if(acc+n.data.length>=e){ endNode=n; endOff=e-acc; break; } acc+=n.data.length; }
  return {text, block, endNode, endOff, context: full.length<=900?full.trim():''};
}

/* ---------- offline dictionary + sentence translations (packs) ---------- */
const TG_IRR={went:'go',gone:'go',saw:'see',seen:'see',took:'take',taken:'take',made:'make',came:'come',got:'get',gotten:'get',gave:'give',given:'give',found:'find',thought:'think',told:'tell',said:'say',knew:'know',known:'know',left:'leave',felt:'feel',kept:'keep',began:'begin',begun:'begin',brought:'bring',bought:'buy',built:'build',held:'hold',stood:'stand',ran:'run',wrote:'write',written:'write',spoke:'speak',spoken:'speak',met:'meet',sat:'sit',lay:'lie',lost:'lose',paid:'pay',sent:'send',spent:'spend',taught:'teach',caught:'catch',fell:'fall',fallen:'fall',grew:'grow',grown:'grow',drew:'draw',drawn:'draw',chose:'choose',chosen:'choose',ate:'eat',eaten:'eat',drank:'drink',drunk:'drink',slept:'sleep',woke:'wake',led:'lead',lent:'lend',meant:'mean',heard:'hear',understood:'understand',was:'be',were:'be',is:'be',are:'be',am:'be',been:'be',has:'have',had:'have',did:'do',done:'do',does:'do',better:'good',best:'good',worse:'bad',worst:'bad',children:'child',men:'man',women:'woman',people:'person',feet:'foot',teeth:'tooth',mice:'mouse',lives:'life',wives:'wife'};
function tgLemmas(w){ w=w.toLowerCase().replace(/’/g,"'").replace(/'s$/,''); const c=[w]; if(TG_IRR[w]) c.push(TG_IRR[w]);
  const add=x=>{ if(x&&x.length>1&&!c.includes(x)) c.push(x); };
  if(/ies$/.test(w)) add(w.slice(0,-3)+'y'); if(/ied$/.test(w)) add(w.slice(0,-3)+'y'); if(/(s|x|z|ch|sh|o)es$/.test(w)) add(w.slice(0,-2)); if(/s$/.test(w)) add(w.slice(0,-1));
  if(/ed$/.test(w)){ add(w.slice(0,-2)); add(w.slice(0,-1)); if(/(.)\1ed$/.test(w)) add(w.slice(0,-3)); }
  if(/ing$/.test(w)){ add(w.slice(0,-3)); add(w.slice(0,-3)+'e'); if(/(.)\1ing$/.test(w)) add(w.slice(0,-4)); }
  if(/er$/.test(w)){ add(w.slice(0,-2)); add(w.slice(0,-1)); } if(/est$/.test(w)){ add(w.slice(0,-3)); add(w.slice(0,-2)); } if(/ly$/.test(w)){ add(w.slice(0,-2)); add(w.slice(0,-3)+'y'); }
  return c; }
let TG_EXTRA=null;
async function tgExtraDict(){ if(TG_EXTRA) return TG_EXTRA; TG_EXTRA={}; const R=[...((await pack('reading'))||[]),...((await pack('listening'))||[])]; R.forEach(t=>(t.vocab||[]).forEach(v=>{ const k=slug(v.w); if(!TG_EXTRA[k]) TG_EXTRA[k]={tr:v.tr,pos:v.pos}; })); return TG_EXTRA; }
async function tgDict(word){ const ex=await tgExtraDict(); for(const l of tgLemmas(word)){ const id=slug(l); const L=LEX[id]||ex[id]; if(L&&L.tr) return {...L,id,lemma:l}; } return null; }
let TG_TR=null;
const tgKey=t=>norm(t).replace(/\s+/g,' ');
async function tgTrMap(){ if(TG_TR) return TG_TR; TG_TR=new Map(); const put=(en,tr)=>{ if(en&&tr) TG_TR.set(tgKey(en),tr); };
  const R=await pack('reading'); (R||[]).forEach(t=>t.paras.forEach(p=>p.forEach(([en,tr])=>put(en,tr))));
  const G=await pack('grammar'); Object.values(G||{}).forEach(u=>(u.examples||[]).forEach(x=>put(x.en,x.tr)));
  const L=await pack('listening'); (L||[]).forEach(t=>(t.lines||[]).forEach(x=>put(x.text,x.tr)));
  Object.values(LEX).forEach(v=>{ if(v.s&&v.str) put(v.s.replace(/\*/g,''),v.str); });
  return TG_TR; }
async function tgOfflineSentence(text){ const M=await tgTrMap(); const k=tgKey(text); if(!k) return null; if(M.has(k)) return {tr:M.get(k)};
  if(k.length>12) for(const [en,tr] of M){ if(en.length>12 && (en.includes(k)||k.includes(en))) return {tr}; }
  return null; }

/* ---------- A: word bubble ---------- */
function tgClose(){ if(TG.bubble){ TG.bubble.remove(); TG.bubble=null; } document.querySelectorAll('.tg-hit').forEach(x=>x.classList.remove('tg-hit')); }
function tgPlace(b, rect){
  const vw=document.documentElement.clientWidth, vh=window.innerHeight, bw=Math.min(320, vw-16);
  b.style.width=bw+'px'; const bh=b.offsetHeight;
  let left=Math.max(8, Math.min(rect.left+rect.width/2-bw/2, vw-bw-8));
  let top=rect.top-bh-10, below=false; if(top<8){ top=rect.bottom+10; below=true; }
  if (top+bh>vh-8) top=Math.max(8, vh-bh-8);
  b.style.left=left+'px'; b.style.top=top+'px'; b.classList.toggle('below',below);
  b.style.setProperty('--ax', Math.max(14, Math.min(rect.left+rect.width/2-left, bw-14))+'px');
}
async function tgShowWord(hit){
  tgClose();
  const sent=tgSentence(hit); const D=await tgDict(hit.word); const id=D?D.id:slug(hit.word.replace(/’/g,"'")); const L=D||LEX[id];
  const body=h('div',{class:'tg-body'});
  const add=WMAP.has(id)&&CARDS[id]?null:h('button',{type:'button',class:'tg-mini',onclick:()=>{ const n=addWordsToDeck([{w:hit.word.toLowerCase(),tr:body.dataset.tr||'',pos:'',s:sent.text}]); toast(n?'Kelime destene eklendi':'Bu kelime zaten destende'); tgClose(); }},icon('plus'),'Desteye');
  const b=h('div',{class:'tg-bubble',role:'dialog','aria-label':'Kelimenin anlamı'},
    h('div',{class:'tg-top'},h('b',{lang:'en'},hit.word),h('span',{class:'tg-pos'},L&&L.pos||'')),
    body,
    h('div',{class:'tg-acts'},
      h('button',{type:'button',class:'tg-mini','aria-label':'Dinle',onclick:()=>speak(hit.word)},icon('vol')),
      h('button',{type:'button',class:'tg-mini',onclick:()=>{ tgClose(); tgToggleSentence(sent); }},'Cümleyi çevir'),
      add,
      aiAvailable()&&hit.node.parentElement.closest('.tok')&&hit.node.parentElement.closest('.tok')._explain?h('button',{type:'button',class:'tg-mini',onclick:()=>{ const t=hit.node.parentElement.closest('.tok'); tgClose(); t._explain(); }},'Ayrıntı'):null));
  document.body.append(b); TG.bubble=b;
  const quick=L&&L.tr;
  body.replaceChildren(quick?h('div',{class:'tg-tr'},quick):null, h('div',{class:'tiny muted row'},h('span',{class:'spin'}),'Bu cümledeki anlamı…'));
  tgPlace(b, hit.rect);
  const key='w|'+hit.word.toLowerCase()+'|'+hash(sent.text);
  let x=tgCacheGet(key);
  if (!x){
    if (!aiAvailable()){ if(D&&D.lemma&&D.lemma!==hit.word.toLowerCase()) b.querySelector('.tg-pos').textContent=[D.pos,'← '+D.lemma].filter(Boolean).join(' '); body.replaceChildren(quick?h('div',{class:'tg-tr'},quick):h('div',{class:'small muted'},'Bu kelime gömülü sözlükte yok.')); tgPlace(b,hit.rect); return; }
    try{
      x=await askJSON(`Türk bir İngilizce öğrencisi (${S.level||'B1'}) şu İngilizce cümlede "${hit.word}" kelimesine dokundu.\nCümle: "${sent.text}"\nJSON: {"lemma":"sözlük hâli","pos":"Türkçe kısa tür (isim/fiil/sıfat/zarf/edat/bağlaç/zamir/phrasal verb/deyim)","tr":"BU cümledeki Türkçe anlamı, 1-4 kelime","note":"gerekirse tek kısa Türkçe cümle: kalıbın parçasıysa (phrasal verb, deyim) hangi kalıp ve anlamı ya da sık görülen farklı anlamı; yoksa boş"}`,{tier:'quick'});
      if (!x||!x.tr) throw {code:'invalid_json'};
      tgCacheSet(key,{lemma:x.lemma||'',pos:x.pos||'',tr:x.tr,note:x.note||''});
    }catch(e){ if(TG.bubble!==b) return; body.replaceChildren(quick?h('div',{class:'tg-tr'},quick):null, h('div',{class:'small bad'},aiErr(e))); tgPlace(b,hit.rect); return; }
  }
  if (TG.bubble!==b) return;
  body.dataset.tr=x.tr;
  b.querySelector('.tg-pos').textContent=[x.pos, x.lemma&&x.lemma.toLowerCase()!==hit.word.toLowerCase()?'← '+x.lemma:''].filter(Boolean).join(' ');
  body.replaceChildren(h('div',{class:'tg-tr'},x.tr), x.note?h('div',{class:'tg-note'},x.note):null);
  tgPlace(b, hit.rect);
}

/* ---------- C: sentence translation under the line ---------- */
async function tgToggleSentence(sent){
  if (!sent||!sent.text) return;
  const key='s|'+hash(sent.text);
  const old=[...sent.block.querySelectorAll('.tg-under')].find(u=>u.dataset.k===key) || (sent.block.nextElementSibling&&sent.block.nextElementSibling.classList.contains('tg-under')&&sent.block.nextElementSibling.dataset.k===key&&sent.block.nextElementSibling);
  if (old){ old.remove(); return; }
  const u=h('span',{class:'tg-under','data-k':key,lang:'tr'},h('span',{class:'spin'}),' Çeviriliyor…');
  const inter=sent.block.matches(TG_INTERACTIVE);
  if (inter || !sent.endNode) sent.block.append(u);
  else if (['P','LI','TD','H1','H2','H3','H4','SPAN','DIV','LABEL'].includes(sent.endNode.parentElement.tagName) && sent.endNode.parentElement.closest('.tok')==null){
    const n=sent.endNode; if(sent.endOff<n.data.length) n.splitText(sent.endOff); n.after(u);
  } else { const t=sent.endNode.parentElement.closest('.tok')||sent.endNode; t.after(u); }
  if (navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
  let x=tgCacheGet(key) || await tgOfflineSentence(sent.text);
  if (!x){
    if (!aiAvailable()){ u.replaceChildren('Bu cümlenin hazır çevirisi yok. Uygulamadaki hazır metinlerde her cümle çevrili; başka metinler için yapay zekâ gerekiyor.'); return; }
    try{
      x=await askJSON(`Şu İngilizce cümleyi doğal, akıcı Türkçeye çevir; anlamı ve tonu koru, kelime kelime çevirme.${sent.context&&sent.context!==sent.text?`\nBağlam (çevirme, sadece anlamak için): "${sent.context}"`:''}\nCümle: "${sent.text}"\nJSON: {"tr":"çeviri","hint":"cümlede Türk öğrenciye zor gelebilecek tek kalıp/yapı varsa 'kalıp = anlam' biçiminde kısa; yoksa boş"}`,{tier:'quick'});
      if (!x||!x.tr) throw {code:'invalid_json'};
      tgCacheSet(key,{tr:x.tr,hint:x.hint||''});
    }catch(e){ u.replaceChildren(aiErr(e)); u.classList.add('bad'); return; }
  }
  u.replaceChildren(x.tr, x.hint?h('span',{class:'tg-hint'},x.hint):null);
}

/* ---------- event wiring (delegated, works for every screen) ---------- */
function tgEligible(t){ return t && t.nodeType===1 && !t.closest(TG_SKIP) && t.closest('#app'); }
function setupTapGloss(){
  document.addEventListener('click', e=>{
    if (TG.swallow && Date.now()-TG.swallow<700){ e.preventDefault(); e.stopPropagation(); TG.swallow=0; return; }
    if (TG.bubble && TG.bubble.contains(e.target)) return;
    tgClose();
    const t=e.target; if(!tgEligible(t) || t.closest(TG_INTERACTIVE) || t.closest('.tg-under')) return;
    if (window.getSelection && String(getSelection()).length>1) return;   // user is selecting text
    const hit=tgWordAt(e.clientX,e.clientY); if(!hit) return;
    if (!tgIsEnglish(hit)) return;
    e.preventDefault(); tgShowWord(hit);
  }, true);
  document.addEventListener('pointerdown', e=>{
    if (e.button>0 || !tgEligible(e.target)) return;
    const x=e.clientX, y=e.clientY;
    clearTimeout(TG.press&&TG.press.t);
    TG.press={x,y,t:setTimeout(()=>{
      TG.press=null;
      const hit=tgWordAt(x,y); let sent=null;
      if (hit && tgIsEnglish(hit)) sent=tgSentence(hit);
      else { const btn=e.target.closest(TG_INTERACTIVE); const txt=btn&&tgTextNodes(btn).map(n=>n.data).join('').trim(); if(txt && tgLooksEnglish(txt)) sent={text:txt, block:btn, endNode:null, context:''}; }
      if (!sent) return;
      TG.swallow=Date.now(); tgClose(); try{ getSelection().removeAllRanges(); }catch(_){}
      tgToggleSentence(sent);
    },480)};
  }, true);
  const cancel=()=>{ if(TG.press){ clearTimeout(TG.press.t); TG.press=null; } };
  document.addEventListener('pointermove', e=>{ if(TG.press && Math.hypot(e.clientX-TG.press.x,e.clientY-TG.press.y)>10) cancel(); }, true);
  document.addEventListener('pointerup', cancel, true);
  document.addEventListener('pointercancel', cancel, true);
  document.addEventListener('contextmenu', e=>{ if(TG.swallow && Date.now()-TG.swallow<1500) e.preventDefault(); }, true);
  window.addEventListener('scroll', ()=>{ cancel(); tgClose(); }, {passive:true, capture:true});
  window.addEventListener('hashchange', tgClose);
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') tgClose(); });
}
function tgHintOnce(){ if(lsGet('tghint')) return; lsSet('tghint',1); setTimeout(()=>toast('İpucu: İngilizce bir kelimeye dokun → anlamı. Uzun bas → cümlenin Türkçesi.'),1200); }
