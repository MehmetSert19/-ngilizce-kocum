/* ================= grammar: a game map from zero to C1 ================= */
const GRAMMAR = [
 ['A1','be','am / is / are: olumlu, olumsuz, soru'],
 ['A1','pronouns','Şahıs zamirleri ve iyelik (I/me/my/mine)'],
 ['A1','plurals','Çoğul isimler ve this/that/these/those'],
 ['A1','there-is','There is / there are'],
 ['A1','have-got','have got / has got ve have'],
 ['A1','pres-simple','Present simple: rutinler ve gerçekler'],
 ['A1','freq','Sıklık zarfları (always, usually, never)'],
 ['A1','can','can / can’t: yetenek ve rica'],
 ['A1','pres-cont','Present continuous: şu an olanlar'],
 ['A1','prep-time-place','in / on / at: zaman ve yer'],
 ['A2','past-be','was / were'],
 ['A2','past-simple','Past simple: düzenli ve düzensiz fiiller'],
 ['A2','question-words','Soru kelimeleri ve soru kurma'],
 ['A2','count','Sayılabilen / sayılamayan, some / any, much / many'],
 ['A2','comparatives','Karşılaştırma: -er / more, -est / most'],
 ['A2','going-to','be going to ve will'],
 ['A2','object-pron','Nesne zamirleri ve kelime sırası'],
 ['A2','adverbs','Sıfat mı zarf mı? (quick / quickly)'],
 ['A2','must-have-to','must / have to / should'],
 ['A2','past-cont','Past continuous ve when / while'],
 ['B1','pres-perf','Present perfect ve past simple'],
 ['B1','pres-perf-cont','Present perfect continuous, for / since'],
 ['B1','future','Gelecek zaman: will, going to, present continuous'],
 ['B1','articles','Artikeller: a/an, the, sıfır artikel'],
 ['B1','cond-01','Zero ve first conditional'],
 ['B1','passive-1','Edilgen yapı (present ve past)'],
 ['B1','rel-def','Sıfat cümlecikleri (who, which, that, where)'],
 ['B1','ger-inf','Gerund ve infinitive (enjoy doing / decide to do)'],
 ['B1','reported-1','Dolaylı anlatım: ifadeler'],
 ['B1','used-to','used to / be used to / get used to'],
 ['B2','narrative','Past perfect ve anlatı zamanları'],
 ['B2','cond-23','Second, third ve mixed conditionals'],
 ['B2','deduction','Çıkarım modalları (must have, can’t have, might have)'],
 ['B2','passive-2','İleri edilgen: have something done, it is said that…'],
 ['B2','reported-2','Dolaylı sorular ve aktarma fiilleri'],
 ['B2','rel-nondef','Tanımlayıcı olmayan sıfat cümlecikleri'],
 ['B2','wish','wish, if only, would rather, it’s time'],
 ['B2','future-adv','Future continuous ve future perfect'],
 ['B2','linkers','Bağlaçlar: although, despite, whereas, however'],
 ['B2','quantifiers-adv','both / either / neither, each / every, few / a few'],
 ['C1','inversion','Devrik yapılar (Not only…, Hardly…, Rarely…)'],
 ['C1','cleft','Cleft cümleler (What I need is…, It was… that…)'],
 ['C1','participle','Participle clauses (Having finished…, Built in 1900…)'],
 ['C1','nominal','Akademik yazıda isimleştirme'],
 ['C1','hedging','Hedging: temkinli akademik dil (may, tend to, appear to)'],
 ['C1','subjunctive','Subjunctive ve resmî yapılar'],
 ['C1','fronting','Vurgu ve öne alma'],
 ['C1','ellipsis','Eksiltme ve yerine koyma'],
].map(([lvl,id,title],i)=>({lvl,id,title,i}));
function gUnitState(id){ return S.gstate[id]||null; }
function unitOpen(u){ if(u.i===0) return true; const lv=LEVELS.indexOf(S.level||'A1'); if(LEVELS.indexOf(u.lvl)<lv) return true; const prev=GRAMMAR[u.i-1]; const st=gUnitState(prev.id); return !!(st&&st.stars>=1); }
function nextUnit(){ return GRAMMAR.find(u=>unitOpen(u)&&!(gUnitState(u.id)&&gUnitState(u.id).stars>=1)) || GRAMMAR[GRAMMAR.length-1]; }
function vGrammar(main){
  main.append(pageHead('Sıfırdan C1’e · oyun haritası','Gramer','Her bölüm: kısa Türkçe anlatım, sonra 3 canla oyun. Bölümü bitirince yıldız kazanırsın ve sıradaki açılır. Seviyenin altındaki bölümler açık; istersen hızlı tekrar yap.'));
  const area=h('div',{class:'stack'}); main.append(area);
  const map=()=>{ stopSpeak(); area.replaceChildren();
    const stars=GRAMMAR.reduce((a,u)=>a+((gUnitState(u.id)||{}).stars||0),0);
    const nu=nextUnit();
    area.append(h('div',{class:'hero'},h('span',{class:'eyebrow',style:'color:inherit;opacity:.8'},'Sıradaki bölüm · '+nu.lvl),h('h2',{},nu.title),h('div',{class:'row'},h('button',{class:'btn',onclick:()=>lesson(nu)},icon('play'),'Başla'),h('span',{class:'small',style:'opacity:.85'},`⭐ ${stars} / ${GRAMMAR.length*3}`))));
    for (const L of ['A1','A2','B1','B2','C1']){
      area.append(h('h3',{style:'margin-top:6px'},L));
      area.append(h('div',{class:'map'},GRAMMAR.filter(u=>u.lvl===L).map(u=>{ const st=gUnitState(u.id); const open=unitOpen(u); const done=st&&st.stars>=1;
        return h('button',{type:'button',class:'unit '+(done?'done':open?'open':'locked'),disabled:!open?true:null,onclick:()=>lesson(u),'aria-label':u.title},
          h('span',{class:'node'},done?icon('check'):open?String(u.i+1):icon('lock')),h('span',{},u.title),h('span',{class:'stars'},done?'★'.repeat(st.stars)+'☆'.repeat(3-st.stars):'')); })));
    }
  };
  async function getLesson(u){
    let L=await docGet('glesson_'+u.id);
    if(L) return L;
    const G=await pack('grammar'); if(G&&G[u.id]) return {...JSON.parse(JSON.stringify(G[u.id])),uid:u.id};
    L=await askJSON(`Sen Türk yetişkinlere İngilizce gramer öğreten, oyunlaştırılmış dersler hazırlayan bir öğretmensin. ${profile()}
Konu: "${u.title}" (seviye ${u.lvl}). Öğrenci bu konuyu sıfırdan doğru kullanarak öğrenmeli.
JSON: {"explanation":"Türkçe, 2-4 kısa paragraf: ne zaman/neden kullanılır, Türkçeyle karşılaştır, akılda kalıcı bir ipucu",
"forms":["yapı kalıpları ör. Subject + have/has + V3"],
"examples":[{"en":"..","tr":".."}] (5 adet, günlük ve akademik karışık),
"mistakes":[{"wrong":"..","right":"..","note":"Türkçe kısa"}] (3 tipik Türk hatası),
"exercises":[12 adet, kolaydan zora, türler karışık:
 {"type":"mcq","prompt":"___ içeren cümle","options":["4 seçenek"],"answer":0-3,"why":"Türkçe kısa"},
 {"type":"gap","prompt":"___ içeren cümle (parantezde fiil ipucu olabilir)","answers":["kabul edilen doğru cevaplar"],"why":".."},
 {"type":"order","words":["karışık sırada kelimeler"],"answer":"doğru cümle (noktalama olmadan)","tr":"Türkçesi","why":".."},
 {"type":"fix","prompt":"tek hatalı cümle","answer":"düzeltilmiş tam cümle","why":".."}
 her türden en az 2]}`);
    L.uid=u.id; await docSet('glesson_'+u.id,L); return L;
  }
  async function lesson(u){
    area.replaceChildren(h('button',{class:'ghost',onclick:map},'← Harita'),spinner('Ders hazırlanıyor…'));
    let L; try{ L=await getLesson(u); }catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:map},'← Harita'),errBox(e,()=>lesson(u))); return; }
    area.replaceChildren(h('button',{class:'ghost',onclick:map},'← Harita'),
      h('div',{class:'row'},h('span',{class:'pill lvl'},u.lvl),h('h2',{},u.title)),
      h('div',{class:'card'},h('div',{class:'reading stack'},paras(L.explanation)),L.forms&&L.forms.length?h('div',{class:'note mono small'},L.forms.join('   ·   ')):null),
      h('h3',{},'Örnekler'),h('div',{class:'list'},(L.examples||[]).map(x=>h('div',{class:'li'},h('div',{},h('div',{},x.en),h('div',{class:'small muted'},x.tr)),h('button',{class:'ghost','aria-label':'Dinle',onclick:()=>speak(x.en)},icon('vol'))))),
      L.mistakes&&L.mistakes.length?[h('h3',{},'Türklerin sık yaptığı hatalar'),h('div',{class:'list'},L.mistakes.map(m=>h('div',{class:'err'},h('div',{class:'o'},m.wrong),h('div',{class:'c'},m.right),h('div',{class:'small muted'},m.note))))]:null,
      h('button',{class:'primary big',onclick:()=>play(u,L,false)},icon('play'),'Oyuna başla'),
      askTeacher(u));
  }
  function askTeacher(u){
    if(!aiAvailable()) return h('details',{class:'card flat'},h('summary',{},'Öğretmene sor'),h('div',{style:'margin-top:10px'},aiOffNote('Kendi cümleni kontrol ettirmek yapay zekâ gerektiriyor.')));
    const q=h('textarea',{id:'g-ask',style:'min-height:80px',placeholder:'Anlamadığını sor ya da bu yapıyla kendi cümleni yaz, kontrol edeyim.'}); const out=h('div',{class:'stack'});
    const b=h('button',{onclick:async()=>{ if(!q.value.trim())return; b.disabled=true; out.replaceChildren(spinner()); try{ const t=await askText(`${profile()}\nŞu an "${u.title}" konusunu çalışıyor. Sorusu/cümlesi: """${q.value}"""\nTürkçe, kısa, öğretmen gibi yanıt ver. Cümle yazdıysa doğru mu söyle, yanlışsa düzelt, nedenini açıkla ve bir doğru örnek daha ver.`); out.replaceChildren(...paras(t)); }catch(e){ out.replaceChildren(errBox(e)); } b.disabled=false; }},'Öğretmene sor');
    return h('details',{class:'card flat'},h('summary',{},'Öğretmene sor'),h('div',{class:'stack',style:'margin-top:10px'},q,h('div',{class:'row'},b,micButton(q)),out));
  }
  async function play(u,L,fresh){
    let ex=L.exercises||[];
    if(fresh&&!aiAvailable()) ex=shuffle(ex); else if(fresh){ area.replaceChildren(spinner('Yeni sorular geliyor…')); try{ const r=await askJSON(`"${u.title}" (${u.lvl}) konusu için 12 YENİ oyun sorusu üret, öncekilerden farklı. Türler: mcq, gap, order, fix (her birinden en az 2). Şema: {"exercises":[{"type":"mcq","prompt":"..___..","options":[".."],"answer":0,"why":"Türkçe"},{"type":"gap","prompt":"..___..","answers":[".."],"why":".."},{"type":"order","words":[".."],"answer":"..","tr":"..","why":".."},{"type":"fix","prompt":"..","answer":"..","why":".."}]}`,{tier:'quick'}); if(r.exercises&&r.exercises.length) ex=r.exercises; }catch(e){ ex=shuffle(ex); } }
    let k=0, hearts=3, correct=0, combo=0;
    const hud=h('div',{class:'row between'}); const bar=h('div',{class:'bar'},h('i',{style:'width:0%'})); const stage=h('div',{class:'stack'});
    area.replaceChildren(h('button',{class:'ghost',onclick:map},'← Haritaya dön'),hud,bar,stage);
    const drawHud=()=>{ hud.replaceChildren(h('span',{class:'hearts','aria-label':hearts+' can'},'♥'.repeat(hearts)+'♡'.repeat(3-hearts)),h('span',{class:'mono small'},`${k}/${ex.length}`),combo>=3?h('span',{class:'pill gold'},'🔥 '+combo+' seri'):h('span',{class:'pill teal'},`+${correct*2} XP`)); bar.firstChild.style.width=(k/ex.length*100)+'%'; };
    const finish=()=>{ const won=hearts>0; const stars=won?hearts:0; const prev=gUnitState(u.id)||{stars:0,best:0};
      S.gstate[u.id]={stars:Math.max(prev.stars||0,stars),best:Math.max(prev.best||0,correct),date:todayKey()}; addXP(correct*2+(won?10+stars*5:0)); if(won) markDone('grammar'); save();
      stage.replaceChildren(h('div',{class:'card pop',style:'align-items:center;text-align:center'},h('div',{style:'font-size:2.4rem;color:var(--gold);letter-spacing:6px'},won?'★'.repeat(stars)+'☆'.repeat(3-stars):'💔'),h('h2',{},won?'Bölüm tamamlandı!':'Canların bitti'),h('p',{},won?`${correct} doğru. Sıradaki bölüm açıldı.`:'Sorun değil. Anlatımı bir kez daha oku ve tekrar dene; yanlışların hata defterinde.'),
        h('div',{class:'row',style:'justify-content:center'},won?h('button',{class:'primary',onclick:()=>lesson(nextUnit())},'Sıradaki bölüm'):h('button',{class:'primary',onclick:()=>lesson(u)},'Anlatıma dön'),h('button',{onclick:()=>play(u,L,aiAvailable())},'Yeni sorularla oyna')))); };
    const step=()=>{ drawHud(); if(k>=ex.length||hearts<=0) return finish(); const e=ex[k]; stage.replaceChildren(exerciseCard(e,(ok,given,right)=>{ if(ok){correct++;combo++;} else { hearts--; combo=0; S.errors.push({o:given||e.prompt||'',c:right,type:'Gramer: '+u.title,note:e.why||'',date:todayKey(),src:'gramer'}); save(); } drawHud(); },()=>{k++;step();})); };
    step();
  }
  map();
}
/* one exercise card; calls answered(ok, wrongText, rightText) then next() */
function exerciseCard(e,answered,next){
  const res=h('div',{class:'stack'}); const nextB=h('button',{class:'primary big',hidden:true,onclick:next},'Devam');
  const show=(ok,given,right)=>{ res.append(h('p',{class:'note '+(ok?'good':'bad')},ok?pick(['Doğru!','Harika!','Aynen böyle!','Süper!']):'Doğrusu: '+right), e.why?h('p',{class:'small muted'},e.why):null); answered(ok,given,right); nextB.hidden=false; nextB.focus(); };
  const card=h('div',{class:'card pop'});
  const type=e.type||'mcq';
  if(type==='mcq'){ card.append(h('span',{class:'eyebrow'},'Doğru seçeneği bul'),h('p',{style:'font-size:1.1rem'},e.prompt),mcq({...e,why:''},(ok,j)=>show(ok,(e.prompt||'').replace('___','['+e.options[j]+']'),(e.prompt||'').replace('___',e.options[e.answer])))); }
  else if(type==='gap'){ const inp=h('input',{type:'text',id:'gx',autocomplete:'off',autocapitalize:'off',spellcheck:'false'}); card.append(h('span',{class:'eyebrow'},'Boşluğu doldur'),h('p',{style:'font-size:1.1rem'},e.prompt),h('form',{class:'row',onsubmit:ev=>{ev.preventDefault(); if(inp.disabled)return; inp.disabled=true; const ok=(e.answers||[]).some(a=>norm(a)===norm(inp.value)); show(ok,(e.prompt||'').replace('___','['+inp.value+']'),(e.prompt||'').replace('___',(e.answers||[])[0]));}},h('div',{style:'flex:1;min-width:160px'},inp),h('button',{type:'submit'},'Kontrol'))); setTimeout(()=>inp.focus(),0); }
  else if(type==='order'){ const pool=h('div',{class:'tiles-row'}), built=h('div',{class:'tiles-row',style:'background:var(--teal-soft)'}); let words=shuffle(e.words||String(e.answer).split(' '));
    const redraw=()=>{ pool.replaceChildren(...words.map((w,i)=>w==null?null:h('button',{type:'button',onclick:()=>{ chosen.push(w); words[i]=null; redraw(); }},w))); built.replaceChildren(...chosen.map((w,i)=>h('button',{type:'button',class:'primary',onclick:()=>{ chosen.splice(i,1); const slot=words.indexOf(null); words[slot]=w; redraw(); }},w))); };
    const chosen=[]; redraw();
    const chk=h('button',{class:'primary',onclick:()=>{ if(chk.disabled)return; chk.disabled=true; const g=chosen.join(' '); const ok=norm(g)===norm(e.answer); show(ok,g,e.answer); }},'Kontrol');
    card.append(h('span',{class:'eyebrow'},'Cümleyi kur'),e.tr?h('p',{class:'small muted'},e.tr):null,built,pool,h('div',{class:'row'},chk)); }
  else { const inp=h('textarea',{id:'fx',style:'min-height:70px',value:e.prompt||''}); card.append(h('span',{class:'eyebrow'},'Hatayı bul ve düzelt'),h('p',{style:'font-size:1.1rem;text-decoration:underline wavy var(--coral);text-underline-offset:5px'},e.prompt),inp,h('div',{class:'row'},h('button',{class:'primary',onclick:ev=>{ if(inp.disabled)return; inp.disabled=true; ev.target.disabled=true; const a=norm(e.answer), g=norm(inp.value); const ok=a===g||lev(a,g)<=1; show(ok,e.prompt,e.answer); }},'Kontrol'))); }
  card.append(res,nextB); return card;
}
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
