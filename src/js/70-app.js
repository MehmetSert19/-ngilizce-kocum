/* ================= today ================= */
function todayPlan(){
  const wd=new Date().getDay();
  const input = wd%2===1 ? {view:'okuma',ic:'book',t:'Okuma',d:'Aşamandaki metin; bilmediğin kelimeye dokun, sorular, özet'} : {view:'dinleme',ic:'ear',t:'Dinleme',d:'Dinle, cevapla, cümle cümle tekrar, dikte, shadowing'};
  const output = [1,3,5].includes(wd) ? {view:'yazma',ic:'pen',t:'Yazma',d:'Sıradaki basamak; TOEFL puanı ve düzeltmeler'} : {view:'konusma',ic:'mic',t:'Konuşma',d:'Canlı sohbet veya mülakat; sonunda rapor'};
  if(wd===0) return [
    {task:'vocab',min:15,view:'kelime',ic:'cards',t:'Kelime tekrarı',d:'Vadesi gelenler ve kumbara denetimi'},
    {task:'review',min:15,view:'hatalar',ic:'alert',t:'Hata defteri',d:'Haftanın hatalarını doğru yaz'},
    {task:'input',min:20,view:'dinleme',ic:'ear',t:'Uzun dinleme',d:'Akademik ders veya podcast'},
    {task:'coach',min:10,view:'ilerleme',ic:'chart',t:'Haftalık değerlendirme',d:'Öğretmeninden haftalık not al'},
  ];
  return [
    {task:'vocab',min:15,view:'kelime',ic:'cards',t:'Kelime',d:`${dueIds().length} tekrar · ${newLeft()} yeni kelime`},
    {task:'grammar',min:10,view:'gramer',ic:'puzzle',t:'Gramer oyunu',d:'Sıradaki: '+nextUnit().title},
    {task:'input',min:15,...input},
    {task:'output',min:15,...output},
    {task:'review',min:5,view:'hatalar',ic:'alert',t:'Hata defteri',d:'5 hatayı doğru yaz'},
  ];
}
function vToday(main){
  const d=day(), mins=Math.floor(d.sec/60);
  const hr=new Date().getHours(); const greet=hr<12?'Günaydın':hr<18?'İyi günler':'İyi akşamlar';
  const dateStr=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
  main.append(h('div',{class:'hero'},
    h('div',{class:'row between',style:'align-items:flex-start'},h('div',{class:'stack',style:'gap:4px'},h('span',{class:'small',style:'opacity:.8'},dateStr),h('h1',{},greet+'!'),h('p',{class:'sub'},'Bugünkü 60 dakikan hazır. Önce hatırla, sonra öğren, sonra kullan.')),
      h('div',{class:'ring',style:`--p:${Math.min(100,mins/60*100)}`},h('span',{},mins+'/60'))),
    h('div',{class:'chips'},h('span',{class:'chip streak'},icon('flame'),streak()+' gün'),h('span',{class:'chip coin'},icon('coin'),bankWords().length+' kelime'),h('span',{class:'chip xp'},icon('bolt'),(S.xp||0)+' XP'))));
  if(!S.test) main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'İlk adım'),h('h2',{},'10 dakikalık seviye testi'),h('p',{},'Planı, gramer haritasını ve okuma aşamanı seviyene göre ayarlamam için 20 soruluk testi çöz.'),h('div',{class:'row'},h('a',{class:'btn primary',href:'#test'},'Teste başla'))));
  const dropped=(S.dropped||[]).filter(x=>CARDS[x.id]&&!CARDS[x.id].b);
  if(dropped.length) main.append(h('a',{class:'task',href:'#kelime'},h('span',{class:'ic',style:'background:var(--coral-soft);color:var(--coral)'},icon('coin')),h('div',{},h('div',{class:'t'},`Unuttuğun ${dropped.length} kelime var`),h('div',{class:'d'},dropped.slice(-5).map(x=>wordById(x.id)?.w).filter(Boolean).join(', ')+' · tekrar sırasındalar')),h('span',{class:'m'},'›')));
  main.append(h('div',{class:'row between'},h('h3',{},'Bugünün planı'),h('span',{class:'mono small muted'},Object.keys(d.done).length+' / '+todayPlan().length)));
  main.append(h('div',{class:'plan'},todayPlan().map(p=>{ const done=!!d.done[p.task]; return h('a',{class:'task'+(done?' done':''),href:'#'+p.view},h('span',{class:'ic'},icon(done?'check':p.ic)),h('div',{},h('div',{class:'t'},p.t),h('div',{class:'d'},p.d)),h('span',{class:'m'},p.min+' dk')); })));
  const box=h('div',{class:'card'},h('span',{class:'eyebrow'},'Öğretmeninden not')); const body=h('div',{class:'stack'}); box.append(body);
  const render=()=>{ body.replaceChildren(); if(S.coach&&S.coach.date===todayKey()){ body.append(...paras(S.coach.text),h('div',{class:'row'},h('button',{class:'ghost',onclick:gen},'Yeniden yaz'))); } else body.append(h('p',{class:'muted'},'Son çalışmalarına bakıp bugün neye odaklanman gerektiğini kısa bir notla söylerim.'),h('div',{class:'row'},h('button',{class:'primary',onclick:gen},'Bugünün notunu al'))); };
  async function gen(){ body.replaceChildren(spinner()); try{
    const last7=Object.entries(S.days).sort().slice(-7).map(([k,v])=>`${k}: ${Math.floor(v.sec/60)} dk, ${Object.keys(v.done||{}).join(',')||'-'}`).join('\n');
    const sp=S.speaking.slice(-3).map(x=>`${x.date} ${x.mode} ${x.cefr} odak:${x.focus}`).join('; '); const wr=S.writings.slice(-3).map(x=>`${x.date} ${x.step} ${x.cefr} ${x.score5}/5`).join('; ');
    const text=await askText(`Sen sıcak ama net konuşan, deneyimli bir İngilizce öğretmenisin. ${profile()}\nSon 7 gün:\n${last7||'veri yok'}\nKonuşma raporları: ${sp||'yok'}\nYazılar: ${wr||'yok'}\nGramer: ${Object.keys(S.gstate).length} bölüm, okuma aşaması: ${R_STAGES[rStage()].name}.\nTürkçe, 4-6 cümlelik kişisel bir not yaz: dünü değerlendir, bugünün TEK odak noktasını söyle, somut bir mini hedef ver. Bir İngilizce motive edici cümleyle bitir. Başlık veya madde işareti kullanma.`);
    S.coach={date:todayKey(),text}; save(); markDone('coach'); render(); }catch(e){ body.replaceChildren(errBox(e,gen)); } }
  render(); main.append(box);
  if(!APP.isArtifact && !aiAvailable()) main.append(h('p',{class:'note warn'},'Bu kurulu sürümde kelime tekrarı, hızlı tarama, kumbara ve kelime aileleri çevrimdışı çalışır. Ders, metin ve geri bildirim üretimi için Ayarlar’dan API anahtarı ekle ya da uygulamayı Claude linkinden aç.'));
}
/* ================= hub & profile ================= */
function vSkills(main){
  main.append(pageHead('Dört beceri','Beceriler'));
  const t=(href,ic,name,desc,extra)=>h('a',{class:'hubtile',href},h('span',{class:'ic'},icon(ic)),h('b',{},name),h('span',{class:'small muted'},desc),extra||null);
  main.append(h('div',{class:'hub'},
    t('#okuma','book','Okuma',R_STAGES[rStage()].name,h('span',{class:'pill teal'},`Aşama ${rStage()+1}/${R_STAGES.length}`)),
    t('#dinleme','ear','Dinleme','TOEFL tipleri, cümle cümle dinleme'),
    t('#yazma','pen','Yazma','Cümleden essay’e, TOEFL',h('span',{class:'pill teal'},`${W_STEPS.filter((_,i)=>wOpen(i)).length}/${W_STEPS.length} basamak`)),
    t('#konusma','mic','Konuşma','Canlı sohbet ve rapor')));
}
function vMe(main){
  main.append(pageHead('Profil','Sen ve ilerlemen'));
  const t=(href,ic,name,desc)=>h('a',{class:'task',href},h('span',{class:'ic'},icon(ic)),h('div',{},h('div',{class:'t'},name),h('div',{class:'d'},desc)),h('span',{class:'m'},'›'));
  main.append(h('div',{class:'plan'},t('#ilerleme','chart','İlerleme','Dakikalar, kelimeler, yazma ve konuşma gelişimi'),t('#hatalar','alert','Hata defteri',`${S.errors.filter(e=>!e.ok).length} açık hata`),t('#yol','map','Yol haritası ve yöntem','C1’e giden plan, TOEFL formatı'),t('#test','check','Seviye testi',S.test?`Son sonuç: ${S.level}`:'Henüz yapılmadı'),t('#ayarlar','gear','Ayarlar','Tema, ses, yedek, telefona kurulum')));
}
/* ================= error log ================= */
function vErrors(main){
  const open=S.errors.map((e,i)=>({...e,i})).filter(e=>!e.ok);
  main.append(pageHead('Hatalarından öğren','Hata defteri','Yazma, konuşma, gramer ve kelime alıştırmalarındaki her hatan burada. Hatalı cümleyi görürsün, doğrusunu kendin yazarsın. Üç kez doğru yazdığın hata “öğrenildi” olur.'));
  const counts={}; open.forEach(e=>{ const k=(e.type||'Diğer').split(':')[0]; counts[k]=(counts[k]||0)+1; });
  if(Object.keys(counts).length) main.append(h('div',{class:'row'},Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>h('span',{class:'pill warn'},`${k} · ${v}`))));
  const area=h('div',{class:'stack'}); main.append(area);
  if(!open.length){ area.append(h('div',{class:'card'},h('p',{},'Açık hatan yok. Yazdıkça ve konuştukça burası dolacak.'),h('div',{class:'row'},h('a',{class:'btn primary',href:'#yazma'},'Yazmaya geç')))); return; }
  let q=shuffle(open).slice(0,5), k=0, okCount=0;
  const drill=()=>{ area.replaceChildren(); if(k>=q.length){ area.append(h('div',{class:'card pop'},h('h3',{},`Tekrar bitti: ${okCount}/${q.length}`),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ q=shuffle(S.errors.map((e,i)=>({...e,i})).filter(e=>!e.ok)).slice(0,5); k=0; okCount=0; drill(); }},'5 hata daha')))); markDone('review'); return; }
    const e=q[k]; const inp=h('input',{type:'text',id:'err-in',autocomplete:'off',spellcheck:'false',placeholder:'Doğru hâlini yaz'}); const res=h('div',{class:'stack'});
    const f=h('form',{class:'stack',onsubmit:ev=>{ ev.preventDefault(); if(inp.disabled) return; inp.disabled=true; const ok=lev(norm(inp.value),norm(e.c))<=Math.max(1,Math.floor(norm(e.c).length*0.08)); const rec=S.errors[e.i]; rec.n=(rec.n||0)+(ok?1:0); if(rec.n>=3) rec.ok=true; if(ok){okCount++; addXP(2);} save();
      res.append(h('p',{class:'note '+(ok?'good':'bad')},ok?'Doğru!':'Doğrusu: '+e.c),e.note?h('p',{class:'small muted'},e.note):null,h('div',{class:'row'},h('button',{class:'primary',type:'button',onclick:()=>{k++;drill();}},'Sonraki'))); res.querySelector('button').focus(); }},inp,h('div',{class:'row'},h('button',{type:'submit'},'Kontrol')));
    area.append(h('div',{class:'card pop'},h('div',{class:'row small muted'},`${k+1} / ${q.length}`,h('span',{class:'pill'},e.type||'Hata')),h('p',{style:'text-decoration:line-through;color:var(--bad);font-size:1.05rem'},e.o),f,res)); setTimeout(()=>inp.focus(),0); };
  drill();
  main.append(h('details',{},h('summary',{},`Tüm hatalar (${S.errors.length})`),h('div',{class:'list',style:'margin-top:10px'},[...S.errors].reverse().slice(0,150).map(e=>h('div',{class:'err'},h('div',{class:'o'},e.o),h('div',{class:'c'},e.c),h('div',{class:'tiny muted'},[e.date,e.type,e.ok?'öğrenildi':null].filter(Boolean).join(' · ')))))));
}
/* ================= progress ================= */
function vProgress(main){
  const days=[...Array(14)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-13+i); const k=todayKey(d); return {k,lab:String(d.getDate()),min:Math.floor((S.days[k]&&S.days[k].sec||0)/60)}; });
  const week=days.slice(7).reduce((a,b)=>a+b.min,0);
  main.append(pageHead('İlerleme','Nereden nereye'));
  main.append(h('div',{class:'grid3'},tile(S.level||'?','tahmini seviye'),tile(streak(),'gün seri'),tile(week,'dk bu hafta (hedef 360)'),tile(bankWords().length,'kumbaradaki kelime'),tile(Object.keys(CARDS).length,'çalışılan kelime'),tile(Object.values(S.gstate).filter(g=>g.stars).length+'/'+GRAMMAR.length,'gramer bölümü'),tile(S.writings.length,'yazma'),tile(S.speaking.length,'konuşma raporu'),tile(S.xp||0,'XP')));
  const max=Math.max(60,...days.map(d=>d.min));
  main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Son 14 gün · dakika (altın: 60 dk hedefine ulaşılan gün)'),h('div',{class:'chart'},days.map(d=>h('div',{class:d.min>=60?'goal':'',style:`height:${d.min/max*100}%`,title:`${d.k}: ${d.min} dk`}))),h('div',{class:'chart-x'},days.map(d=>h('span',{},d.lab)))));
  main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Kelime listeleri'),BANDS.map(b=>{ const p=bandProgress(b.id); return h('div',{class:'stack',style:'gap:4px'},h('div',{class:'row between small'},h('span',{},b.name),h('span',{class:'mono muted'},`${p.bank} 🪙 / ${p.total}`)),h('div',{class:'bar gold'},h('i',{style:`width:${p.total?p.bank/p.total*100:0}%`}))); })));
  if(S.writings.length) main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Yazma gelişimi (son 12)'),h('div',{class:'row'},S.writings.slice(-12).map(w=>h('span',{class:'pill lvl',title:w.date+' '+(w.step||'')},(w.cefr||'?')+(w.score5!=null?' · '+w.score5:''))))));
  if(S.speaking.length) main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Konuşma gelişimi'),h('div',{class:'list'},S.speaking.slice(-8).reverse().map(s=>h('div',{class:'li'},h('div',{},h('div',{class:'small'},`${s.date} · ${s.mode}`),h('div',{class:'tiny muted'},`${s.wpm??'—'} kel/dk · ${s.avg} kel/cevap · çeşitlilik %${s.ttr} · odak: ${s.focus||'-'}`)),h('span',{class:'pill lvl'},s.cefr||'?'))))));
}
/* ================= roadmap ================= */
function vRoadmap(main){
  main.append(pageHead('Yöntem ve plan','C1’e giden yol','Günde 60 dakika, haftada 6 gün çalışırsan paslanmış bir B1 tabanından C1’e ulaşmak gerçekçi olarak 12–18 ay sürer. Düzen, yoğunluktan önemlidir.'));
  [['1.–2. ay','Temeli geri getir','Gramer haritasında A1–B1, en sık 2000 kelimeyi kumbaraya at (hızlı tarama ile çok hızlı gider), kısa hikâyeler, her gün 5 dk sesli konuşma.'],
   ['3.–8. ay','B2’ye çık','B2 gramer, 3000 + akademik çekirdek, haber ve popüler bilim okumaları, paragraf → e-posta → essay iskeleti, haftada 3 canlı sohbet ve 1 mülakat.'],
   ['9.–18. ay','C1 ve TOEFL','C1 gramer, 5000–10000 bandı, akademik pasaj ve makaleler, görüş essay’i ve TOEFL Academic Discussion, sunum ve tartışma pratiği.']]
   .forEach(([t,a,b])=>main.append(h('div',{class:'phase stack',style:'gap:4px'},h('span',{class:'eyebrow'},t),h('h3',{},a),h('p',{class:'small'},b))));
  main.append(h('h2',{},'Neden bu yöntemler'),h('div',{class:'grid2'},[
    ['Aralıklı tekrar','Kelime, unutmak üzereyken tekrar edilince kalıcı olur. Kartlar bu aralıkları otomatik ayarlar; kumbara kalıcı bildiklerini gösterir, unutulanları geri getirir.'],
    ['Aktif hatırlama','Cevabı görmek yerine kendin üretmek hafızayı güçlendirir. Bu yüzden kelimeyi yazarsın, şıktan seçmezsin.'],
    ['Bağlam ve kelime ailesi','Kelime cümlesiyle, ailesiyle (decide/decision/decisive) ve collocation’larıyla öğrenilir; doğru formu cümledeki konum söyler.'],
    ['Anlaşılır girdi (i+1)','Seviyenin biraz üstünde okumak ve dinlemek dil ediniminin motorudur; metinler aşamana göre zorlaşır.'],
    ['Üretim + geri bildirim','Yazma ve konuşma bildiğini kullanılabilir yapar; hatalar deftere düşer ve tekrar edilir.'],
    ['Shadowing','Duyduğunu aynı ritimle tekrar etmek telaffuz ve akıcılığı en hızlı geliştiren yöntemlerden biridir.'],
  ].map(([t,d])=>h('div',{class:'card flat'},h('h3',{},t),h('p',{class:'small'},d)))));
  main.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'TOEFL iBT (Ocak 2026 sonrası format)'),h('p',{class:'small'},'Okuma: Complete the Words, Read in Daily Life, Read an Academic Passage. Dinleme: Listen and Choose a Response, Conversation, Announcement, Academic Talk. Yazma: Build a Sentence, Write an Email, Academic Discussion. Konuşma: Listen and Repeat, Take an Interview. Uygulamadaki TOEFL etiketli görevler bu tiplere göre hazırlandı; sınava girmeden önce ets.org’daki güncel formatı kontrol et.'),h('a',{href:'https://www.ets.org/toefl/test-takers/ibt/about/content.html',target:'_blank',rel:'noopener',class:'small'},'ETS: TOEFL iBT içeriği')));
}
/* ================= placement test ================= */
const TEST = [
 ['A2','She ___ to work by bus every day.',['go','goes','going','is go'],1],['A2','I ___ him at the station yesterday.',['see','have seen','saw','seeing'],2],['A2','There isn’t ___ milk left in the fridge.',['some','any','many','a'],1],['A2','This is the ___ film I’ve ever seen.',['more boring','most boring','boringest','boring'],1],['A2','I can’t hear you. Could you speak ___?',['up','on','off','out'],0],
 ['B1','If it rains tomorrow, we ___ at home.',['stay','would stay','will stay','stayed'],2],['B1','I’ve lived in this city ___ 2015.',['for','since','from','during'],1],['B1','The bridge ___ in 1890.',['built','was built','has built','is building'],1],['B1','He asked me where ___.',['did I live','I lived','do I live','I am live'],1],['B1','We need to ___ a decision by Friday.',['do','make','take out','give'],1],
 ['B2','If I ___ harder, I would have passed the exam.',['studied','had studied','would study','have studied'],1],['B2','By the time we arrived, the film ___.',['already started','has already started','had already started','was already start'],2],['B2','I’m not used to ___ up so early.',['get','getting','got','be getting'],1],['B2','You ___ have bought milk. We already had some.',['needn’t','mustn’t','couldn’t','shouldn’t to'],0],['B2','The results were ___ with previous studies.',['consistent','constant','considerate','consequent'],0],
 ['C1','Hardly ___ the room when the phone rang.',['I had entered','had I entered','I entered','did I entered'],1],['C1','It’s high time we ___ something about it.',['do','did','will do','have done'],1],['C1','The proposal, ___ was rejected last year, has been revised.',['that','which','what','who'],1],['C1','Critics argue that the new policy will ___ existing inequalities.',['exacerbate','exaggerate','exasperate','excavate'],0],['C1','“Although the findings are promising, the sample was too small to draw firm conclusions.” The author suggests that…',['the findings are final','further research is needed','the study failed completely','the sample was too large'],1],
].map(([lvl,q,o,a])=>({lvl,q,o,a}));
function vTest(main){
  main.append(pageHead('Yaklaşık 10 dakika','Seviye testi','A2’den C1’e zorlaşan 20 soru. Bilmediğin soruda tahmin yapma, “Bilmiyorum” de. Ardından isteğe bağlı kısa bir yazı ile yazma seviyeni de görelim.'));
  const area=h('div',{class:'stack'}); main.append(area); let i=0; const ans=[];
  const draw=()=>{ area.replaceChildren(); if(i>=TEST.length) return result(); const t=TEST[i];
    area.append(h('div',{class:'bar'},h('i',{style:`width:${i/TEST.length*100}%`})),h('div',{class:'card pop'},h('span',{class:'eyebrow mono'},`Soru ${i+1} / ${TEST.length}`),h('p',{style:'font-size:1.12rem'},t.q),h('div',{class:'opt'},t.o.map((o,j)=>h('button',{type:'button',onclick:()=>{ans[i]=j;i++;draw();}},o)),h('button',{type:'button',class:'ghost',onclick:()=>{ans[i]=-1;i++;draw();}},'Bilmiyorum')))); };
  function result(){
    const by={}; TEST.forEach((t,k)=>{ by[t.lvl]=by[t.lvl]||[0,0]; by[t.lvl][1]++; if(ans[k]===t.a) by[t.lvl][0]++; });
    let level='A1'; for(const L of ['A2','B1','B2','C1']){ if(by[L][0]>=3) level=L; else break; }
    S.test={date:todayKey(),by,level}; S.level=level==='A1'?'A2':level; if(!S.reading.stage) S.reading.stage={A2:0,B1:1,B2:3,C1:4}[S.level]||0; save(); updateStatus();
    area.append(h('div',{class:'card pop'},h('span',{class:'eyebrow'},'Sonuç'),h('div',{class:'row'},h('h2',{},'Tahmini seviye'),h('span',{class:'pill lvl',style:'font-size:1rem'},S.level)),
      h('div',{class:'list'},Object.entries(by).map(([L,[c,n]])=>h('div',{class:'li'},h('span',{class:'mono'},L),h('span',{class:'pill '+(c>=3?'good':'bad')},`${c}/${n}`)))),
      h('p',{},S.level==='C1'?'Tabanın güçlü. Odak: konuşma akıcılığı, akademik yazma, C1 yapıları.':S.level==='B2'?'B2 tabanın var. Seviyenin altındaki gramer bölümleri açık; zayıf olanları hızlıca oynayıp C1’e geçeceğiz.':'Temeli sağlamlaştırarak başlayacağız. Paslanmış bilgi hızlı geri gelir; ilk 6–8 hafta en hızlı ilerlediğin dönem olur.')));
    const ta=h('textarea',{id:'test-write',placeholder:'Write about yourself: your job, why you want to improve your English, and what you find most difficult. (80–150 words)'}); const out=h('div',{class:'stack'});
    const b=h('button',{class:'primary',onclick:async()=>{ if(wordsIn(ta.value)<40){toast('En az 40 kelime yaz.');return;} b.disabled=true; out.replaceChildren(spinner()); try{ const x=await askJSON(`Sen bir CEFR değerlendiricisisin. ${profile()}\nÖğrencinin seviye belirleme yazısı:\n"""${ta.value}"""\nJSON: {"cefr":"..","comment":"Türkçe 3-4 cümle","errors":[{"o":"..","c":"..","type":"..","note":"Türkçe"}],"priorities":["Türkçe: ilk 4 haftada öncelikli 3 konu"]}`); out.replaceChildren(h('div',{class:'row'},h('span',{class:'eyebrow'},'Yazma seviyesi'),h('span',{class:'pill lvl'},x.cefr||'?'))); const f=h('div',{class:'stack'}); out.append(f); showFeedback(f,x,'test'); if(x.priorities) out.append(h('h3',{},'İlk 4 haftanın öncelikleri'),h('div',{class:'list'},x.priorities.map(p=>h('div',{class:'li'},p)))); S.test.writing=x.cefr; save(); out.append(h('a',{class:'btn primary',href:'#bugun'},'Bugünkü plana geç')); }catch(e){ out.replaceChildren(errBox(e)); } b.disabled=false; }},'Yazımı değerlendir');
    area.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'İsteğe bağlı · yazma örneği'),ta,h('div',{class:'row'},b,h('a',{class:'btn',href:'#bugun'},'Atla, plana geç')),out));
  }
  draw();
}
/* ================= settings ================= */
let installEvt=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=e; });
function vSettings(main){
  main.append(pageHead('Ayarlar','Ayarlar'));
  const theme=h('select',{id:'set-theme'},[['','Sistem'],['light','Açık'],['dark','Koyu']].map(([v,t])=>h('option',{value:v,selected:(S.settings.theme||'')===v?true:null},t)));
  theme.onchange=()=>{ S.settings.theme=theme.value; applyTheme(); save(); };
  const rate=h('select',{id:'set-rate'},[['0.75','Yavaş'],['0.9','Biraz yavaş'],['1','Doğal']].map(([v,t])=>h('option',{value:v,selected:String(S.settings.ttsRate)===v?true:null},t)));
  rate.onchange=()=>{ S.settings.ttsRate=Number(rate.value); save(); };
  const card=h('div',{class:'card'},h('div',{class:'grid2'},h('label',{class:'field'},'Tema',theme),h('label',{class:'field'},'Konuşma hızı',rate)));
  if(!caps.tts && 'speechSynthesis' in window){ const vs=h('select',{id:'set-voice'},h('option',{value:''},'Otomatik')); const fill=()=>{ const list=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)); vs.replaceChildren(h('option',{value:''},'Otomatik'),...list.map(v=>h('option',{value:v.name,selected:v.name===S.settings.voice?true:null},`${v.name} (${v.lang})`))); }; fill(); speechSynthesis.onvoiceschanged=fill; vs.onchange=()=>{ S.settings.voice=vs.value; save(); speak('Hello! This is how I sound.'); }; card.append(h('label',{class:'field'},'Ses',vs)); }
  main.append(card);
  // install
  const inst=h('div',{class:'card'},h('span',{class:'eyebrow'},'Telefona / tablete kur'));
  if(APP.isArtifact){ inst.append(h('p',{class:'small'},'Bu sayfa Claude içinde çalışıyor: ilerlemen hesabına kaydedilir ve telefonda, tablette, bilgisayarda Claude uygulamasından aynı linki açınca kaldığın yerden devam edersin. Yapay zekâ özellikleri ücretsizdir.'),
    PWA_URL?h('p',{class:'small'},'Ana ekrana kurulan çevrimdışı sürüm: ',h('a',{href:PWA_URL,target:'_blank',rel:'noopener'},PWA_URL),'. Orada Safari/Chrome menüsünden “Ana Ekrana Ekle” de. Kurulu sürüm ilerlemeyi o cihazda tutar; aşağıdaki yedek ile aktarabilirsin.'):null); }
  else { inst.append(h('p',{class:'small'},'iPhone/iPad: Safari’de Paylaş › “Ana Ekrana Ekle”. Android: Chrome menüsü › “Uygulamayı yükle”.'), installEvt?h('button',{class:'primary',onclick:async()=>{ installEvt.prompt(); installEvt=null; }},'Şimdi yükle'):null); }
  main.append(inst);
  // API key (installed app only)
  if(!APP.isArtifact){ const k=h('input',{type:'password',id:'set-key',autocomplete:'off',placeholder:'sk-ant-…',value:lsGet('apikey')||''}); const m=h('select',{id:'set-model'},[['claude-opus-5-5','Claude Opus 5.5 (en iyi kalite)'],['claude-sonnet-5-5','Claude Sonnet 5.5 (daha ucuz)'],['claude-haiku-5-5','Claude Haiku 5.5 (en ucuz, en hızlı)']].map(([v,t])=>h('option',{value:v,selected:(lsGet('model')||'claude-opus-5-5')===v?true:null},t)));
    main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Yapay zekâ (kurulu sürüm)'),h('p',{class:'small'},'Ders, metin ve geri bildirim üretmek için kendi Anthropic API anahtarını gir (console.anthropic.com). Anahtar sadece bu cihazda saklanır ve doğrudan Anthropic’e gönderilir. Kullanım başına ücretlendirilir. Ücretsiz kullanım için uygulamayı Claude linkinden aç.'),
      h('label',{class:'field'},'API anahtarı',k),h('label',{class:'field'},'Model',m),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ lsSet('apikey',k.value.trim()||null); lsSet('model',m.value); toast('Kaydedildi'); }},'Kaydet'),h('button',{onclick:async()=>{ lsSet('apikey',k.value.trim()||null); lsSet('model',m.value); try{ await askText('Say OK.'); toast('Bağlantı çalışıyor ✓'); }catch(e){ toast(aiErr(e)); } }},'Test et')))); }
  // backup
  const file=h('input',{type:'file',accept:'application/json',id:'set-import',hidden:true});
  file.onchange=async()=>{ const f=file.files[0]; if(!f) return; try{ const j=JSON.parse(await f.text()); if(!j.state) throw new Error('format'); S=mergeState(j.state); CARDS=j.cards||{}; save(); for(let i=0;i<CARD_SHARDS;i++) dirtyKeys.add('cards_'+i); flush(); toast('Yedek yüklendi'); route(); }catch(e){ toast('Bu dosya okunamadı.'); } };
  const exp=async()=>{ const data=JSON.stringify({app:'ingilizce-kocum',v:2,date:todayKey(),state:S,cards:CARDS}); const name=`ingilizce-kocum-yedek-${todayKey()}.json`;
    const dl=await use('downloads'); if(dl){ try{ await dl.save({filename:name,data}); return; }catch(e){ toast('Kaydedilmedi.'); return; } }
    const a=h('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:name}); document.body.append(a); a.click(); a.remove(); };
  main.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Yedek ve cihaz değiştirme'),h('p',{class:'small'},'İlerlemeni bir dosyaya kaydet, diğer cihazda “Yedeği yükle” ile aktar.'),h('div',{class:'row'},h('button',{onclick:exp},'Yedeği indir'),h('button',{onclick:()=>file.click()},'Yedeği yükle'),file),
    h('p',{class:'tiny muted'},store.mode==='db'?'Şu an: ilerleme Claude hesabına bağlı, sadece sen görebilirsin.':'Şu an: ilerleme bu cihazda.')));
  const confirmBox=h('div',{class:'row'});
  main.append(h('div',{class:'card flat'},h('button',{onclick:()=>confirmBox.replaceChildren(h('span',{class:'small'},'Tüm ilerleme silinecek. Emin misin?'),h('button',{class:'primary',onclick:()=>{ S=DEFAULT(); CARDS={}; save(); for(let i=0;i<CARD_SHARDS;i++) dirtyKeys.add('cards_'+i); flush(); route(); toast('Sıfırlandı'); }},'Evet, sil'),h('button',{onclick:()=>confirmBox.replaceChildren()},'Vazgeç'))},'Tüm ilerlemeyi sıfırla'),confirmBox));
  main.append(h('p',{class:'tiny muted'},'Kelime listeleri: NGSL 1.2 (Browne, Culligan & Phillips), CC BY-SA 4.0.'));
}
function applyTheme(){ const t=S.settings.theme; if(t) document.documentElement.setAttribute('data-theme',t); else if(!APP.isArtifact) document.documentElement.removeAttribute('data-theme'); }
/* ================= shell & router ================= */
const VIEWS={bugun:vToday,kelime:vVocab,gramer:vGrammar,beceri:vSkills,okuma:vReading,dinleme:vListening,yazma:vWriting,konusma:vSpeaking,ben:vMe,hatalar:vErrors,ilerleme:vProgress,yol:vRoadmap,test:vTest,ayarlar:vSettings};
const NAV=[['bugun','home','Bugün'],['kelime','cards','Kelime'],['gramer','puzzle','Gramer'],['beceri','grid','Beceriler'],['ben','user','Profil']];
const NAV_PARENT={okuma:'beceri',dinleme:'beceri',yazma:'beceri',konusma:'beceri',hatalar:'ben',ilerleme:'ben',yol:'ben',test:'ben',ayarlar:'ben'};
function renderNav(cur){
  const top=NAV_PARENT[cur]||cur;
  $('#bottom').replaceChildren(...NAV.map(([id,ic,l])=>h('a',{href:'#'+id,'aria-current':id===top?'page':null},icon(ic),l)));
  const side=[['bugun','home','Bugün'],['kelime','cards','Kelime'],['gramer','puzzle','Gramer'],null,['okuma','book','Okuma'],['dinleme','ear','Dinleme'],['yazma','pen','Yazma'],['konusma','mic','Konuşma'],null,['hatalar','alert','Hata defteri'],['ilerleme','chart','İlerleme'],['yol','map','Yol haritası'],['ayarlar','gear','Ayarlar']];
  let g=0; const groups=['Beceriler','Sen'];
  $('#side').replaceChildren(h('div',{class:'logo'},icon('coin'),'İngilizce Koçum'),...side.map(x=>x?h('a',{href:'#'+x[0],'aria-current':x[0]===cur?'page':null},icon(x[1]),x[2]):h('div',{class:'grp'},groups[g++])));
}
function updateStatus(){ /* chips live on Today; nav has no counters */ }
function route(){
  stopSpeak(); PLAYER.stop=true;
  const id=(location.hash||'#bugun').slice(1); const v=VIEWS[id]?id:'bugun';
  renderNav(v); const main=$('#app'); main.replaceChildren();
  try{ VIEWS[v](main); }catch(e){ console.error(e); main.append(h('p',{class:'note bad'},'Bu bölüm açılırken bir sorun oldu: '+e.message)); }
  window.scrollTo(0,0);
}
addEventListener('hashchange',route);
(async function boot(){
  $('#app').replaceChildren(spinner('Yükleniyor…'));
  await initStore(); applyTheme();
  await loadWords();
  const [s,t,d]=await Promise.all([use('sample'),use('tts'),use('dictation')]);
  caps.sample=s; caps.tts=t; caps.dict=d||browserDictation(); setupDictation(); setupTapGloss();
  route(); tgHintOnce();
  if('serviceWorker' in navigator && !APP.isArtifact && location.protocol==='https:' && typeof PWA_BUILD!=='undefined'){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
})();
