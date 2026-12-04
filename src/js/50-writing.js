/* ================= writing ladder: sentence → essay → TOEFL ================= */
const W_STEPS=[
  {id:'build', name:'Cümle kur', toefl:true, mins:0, desc:'Karışık kelimelerden doğru cevabı kur (TOEFL “Build a Sentence”). Kelime sırası ve soru yapısı.'},
  {id:'sentences', name:'Hedefli cümleler', mins:0, desc:'Verilen yapı/kelimeyle kendi 5 cümleni yaz; her biri ayrı düzeltilir.'},
  {id:'paragraph', name:'Paragraf', mins:20, words:[100,150], desc:'Konu cümlesi, 2-3 destek, örnek ve kapanış cümlesi.'},
  {id:'email', name:'E-posta yaz', toefl:true, mins:7, words:[80,150], desc:'Bir duruma uygun, 3 noktayı kapsayan e-posta (TOEFL “Write an Email”).'},
  {id:'outline', name:'Essay iskeleti', mins:15, desc:'Tez cümlesi, iki gövde paragrafının konu cümleleri ve sonuç: önce planlamayı öğren.'},
  {id:'essay', name:'Görüş essay’i', mins:40, words:[250,320], desc:'Giriş, iki gövde, sonuç. Karşı görüşü de ele al.'},
  {id:'discussion', name:'Akademik tartışma', toefl:true, mins:10, words:[100,160], desc:'Hocanın sorusu ve iki öğrencinin yazısı; sen katkını yazarsın (TOEFL “Academic Discussion”).'},
  {id:'academic', name:'Akademik yazı', mins:30, words:[250,320], desc:'Bir pasajı özetle ve değerlendir; hedging, nominalisation, atıf dili (C1).'},
];
function wDone(id){ return (S.wstage[id]||{}).n||0; }
function wOpen(i){ return i===0 || wDone(W_STEPS[i-1].id)>=2 || (S.wstage[W_STEPS[i].id]||{}).open; }
function wPick(list,step){ const seen=new Set((S.writings||[]).filter(w=>w.step===step).map(w=>w.task)); const fresh=(list||[]).filter(x=>!seen.has(x.title)); const pool=fresh.length?fresh:(list||[]); return pool[Math.floor(Math.random()*pool.length)]; }
function claudeReviewBtn(taskText,text,label){ return h('button',{onclick:async()=>{ if(typeof text==='function') text=text(); const msg=`Yazımı TOEFL/CEFR ölçütlerine göre değerlendirir misin? Hatalarımı Türkçe açıkla ve daha iyi bir sürüm öner.\n\nGÖREV:\n${taskText}\n\nMETNİM:\n${text}`; try{ await navigator.clipboard.writeText(msg); toast('Metin kopyalandı. Claude’da yapıştır.'); }catch(e){ toast('Kopyalanamadı; metni elle seç.'); } window.open(CLAUDE_URL,'_blank','noopener'); }},label||'Claude’da değerlendir'); }
function vWriting(main){
  main.append(pageHead('Basitten zora, sonra TOEFL formatı','Yazma','Her basamağı en az iki kez başarıyla yapınca sıradaki açılır. Geri bildirim TOEFL’in 0–5 puanlamasına ve CEFR’e göre verilir; hataların hata defterine düşer.'));
  const area=h('div',{class:'stack'}); main.append(area);
  const home=()=>{ area.replaceChildren(); stopTimer();
    area.append(h('div',{class:'map'},W_STEPS.map((s,i)=>{ const open=wOpen(i), n=wDone(s.id);
      return h('button',{type:'button',class:'unit '+(n>=2?'done':open?'open':'locked'),onclick:()=>open?task(i):unlockAsk(i)},h('span',{class:'node'},n>=2?icon('check'):open?String(i+1):icon('lock')),
        h('span',{class:'stack',style:'gap:2px'},h('span',{style:'font-weight:700'},s.name,' ',s.toefl?h('span',{class:'pill teal'},'TOEFL'):null),h('span',{class:'small muted'},s.desc)),h('span',{class:'mono small muted'},n?n+'×':'')); })));
    if(S.writings.length) area.append(h('h3',{},'Son yazıların'),h('div',{class:'list'},S.writings.slice(-8).reverse().map(w=>h('div',{class:'li'},h('div',{},h('div',{class:'small'},(w.step?W_STEPS.find(s=>s.id===w.step)?.name+' · ':'')+String(w.task||'').slice(0,80)),h('div',{class:'tiny muted mono'},`${w.date} · ${w.words||0} kelime · ${w.errors||0} hata`)),h('div',{class:'row'},w.score5!=null?h('span',{class:'pill gold'},w.score5+'/5'):null,h('span',{class:'pill lvl'},w.cefr||'?'))))));
  };
  function unlockAsk(i){ const b=h('div',{class:'stack'},h('h3',{},W_STEPS[i].name+' kilitli'),h('p',{},'Bir önceki basamağı iki kez tamamlayınca açılır. Seviyene güveniyorsan şimdi de açabilirsin.'),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ S.wstage[W_STEPS[i].id]={...(S.wstage[W_STEPS[i].id]||{}),open:true}; save(); s.close(); task(i); }},'Yine de aç'))); const s=sheet(b); }
  let timerId=null; function stopTimer(){ clearInterval(timerId); timerId=null; }
  function timerEl(mins){ if(!mins) return null; const el=h('span',{class:'pill warn mono'},`${mins}:00`); let left=mins*60; const b=h('button',{class:'ghost',onclick:()=>{ if(timerId){stopTimer(); b.textContent='Süreyi başlat'; return;} b.textContent='Durdur'; timerId=setInterval(()=>{ left--; el.textContent=`${Math.floor(Math.max(0,left)/60)}:${String(Math.max(0,left)%60).padStart(2,'0')}`; if(left<=0){ stopTimer(); el.className='pill bad mono'; toast('Süre doldu'); } },1000); }},'Süreyi başlat'); return h('span',{class:'row'},el,b); }
  async function task(i){
    const s=W_STEPS[i]; area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),spinner('Görev hazırlanıyor…'));
    if(s.id==='build') return buildGame(s);
    if(s.id==='sentences') return sentencesTask(s);
    let prompt; const offline=!aiAvailable();
    if(offline){ const W=await pack('writing'); prompt=W&&wPick(W[s.id],s.id); if(!prompt){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),aiOffNote('Bu görev için hazır içerik yok.')); return; } }
    else try{
      prompt=await askJSON(`${profile()}\nYazma görevi üret. Basamak: "${s.name}" — ${s.desc}. Öğrencinin seviyesine uygun, ilginç bir konu seç${S.writings.length?', son konulardan farklı: '+S.writings.slice(-4).map(w=>String(w.task).slice(0,50)).join(' | '):''}.
JSON: ${s.id==='email'?'{"title":"kısa başlık","situation":"İngilizce durum anlatımı (2-3 cümle)","points":["e-postada yapılması gereken 3 şey"],"to":"alıcı"}':
 s.id==='discussion'?'{"title":"..","professor":"Hocanın İngilizce tartışma sorusu (3-5 cümle, bir soru ile biter)","students":[{"name":"..","post":"2-4 cümlelik görüş"},{"name":"..","post":"karşıt veya farklı görüş"}]}':
 s.id==='academic'?'{"title":"..","passage":"250-320 kelimelik akademik pasaj (bir iddia ve kanıtları)","task":"İngilizce görev: pasajı özetle ve iddiayı değerlendir"}':
 s.id==='outline'?'{"title":"..","question":"Görüş essay sorusu (Do you agree or disagree…)"}':
 '{"title":"..","question":"İngilizce yazma sorusu/talimatı"}'}`,{tier:'quick'});
    }catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),errBox(e,()=>task(i))); return; }
    const taskText = s.id==='email'?`${prompt.situation}\nIn your email: ${(prompt.points||[]).join('; ')}`: s.id==='discussion'?`${prompt.professor}\n${(prompt.students||[]).map(x=>x.name+': '+x.post).join('\n')}`: s.id==='academic'?`${prompt.passage}\n\n${prompt.task}`: (prompt.question||'');
    const head=h('div',{class:'card'},h('div',{class:'row between'},h('div',{class:'row'},h('span',{class:'pill lvl'},String(i+1)),h('strong',{},s.name),s.toefl?h('span',{class:'pill teal'},'TOEFL'):null),timerEl(s.mins)),h('h2',{},prompt.title||''));
    if(s.id==='email'){ head.append(h('p',{},prompt.situation||''),h('ul',{},(prompt.points||[]).map(p=>h('li',{},p))),h('p',{class:'small muted'},'Alıcı: '+(prompt.to||''))); }
    else if(s.id==='discussion'){ head.append(h('div',{class:'note'},h('strong',{},'Professor: '),prompt.professor||''),...(prompt.students||[]).map(x=>h('div',{class:'note'},h('strong',{},x.name+': '),x.post))); head.append(h('p',{class:'small muted'},'Kendi görüşünü belirt, en az bir öğrenciye değin ve yeni bir fikir/örnek ekle. 100+ kelime.')); }
    else if(s.id==='academic'){ head.append(h('div',{class:'reading stack'},paras(prompt.passage)),h('p',{style:'font-weight:600'},prompt.task||'')); }
    else head.append(h('p',{style:'font-size:1.05rem'},prompt.question||''));
    if(s.id==='paragraph') head.append(h('p',{class:'small muted'},'Yapı: 1 konu cümlesi → 2-3 destek cümlesi (because, for example) → 1 kapanış cümlesi.'));
    if(s.id==='essay') head.append(h('p',{class:'small muted'},'Yapı: Giriş (genel durum + tez) → Gövde 1 → Gövde 2 (karşı görüş ve cevabı) → Sonuç (tezi farklı kelimelerle tekrar).'));
    area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),head);
    let ta;
    if(s.id==='outline'){ const f=(id,l)=>{ const t=h('textarea',{id,style:'min-height:64px'}); return [h('label',{class:'field',for:id},l),t]; };
      const parts=[f('o-thesis','Tez cümlesi (giriş paragrafının son cümlesi)'),f('o-b1','1. gövde paragrafının konu cümlesi + 1 örnek'),f('o-b2','2. gövde: karşı görüş ve senin cevabın'),f('o-conc','Sonuç cümlesi')];
      area.append(h('div',{class:'card'},parts));
      ta={get value(){ return parts.map(([l,t])=>l.textContent+':\n'+t.value).join('\n\n'); }, words:()=>parts.reduce((a,[,t])=>a+wordsIn(t.value),0)};
    } else {
      let draft=''; try{ draft=localStorage.getItem('ik_wdraft_'+s.id)||''; }catch(e){}
      const t=h('textarea',{id:'w-text',style:'min-height:280px',placeholder:'Sözlüğe bakmadan yaz…',value:draft}); const wc=h('span',{class:'mono small muted'});
      const upd=()=>{ const n=wordsIn(t.value); wc.textContent=n+' kelime'+(s.words?` (hedef ${s.words[0]}–${s.words[1]})`:''); try{localStorage.setItem('ik_wdraft_'+s.id,t.value);}catch(e){} }; t.addEventListener('input',upd); upd();
      area.append(h('div',{class:'card'},t,h('div',{class:'row between'},micButton(t),wc)));
      ta={get value(){return t.value;}, words:()=>wordsIn(t.value)};
    }
    const out=h('div',{class:'stack'});
    const sub=h('button',{class:'primary big',onclick:async()=>{
      if(ta.words()<(s.id==='outline'?25:40)){ toast('Biraz daha yaz.'); return; }
      if(offline) return selfCheck();
      sub.disabled=true; out.replaceChildren(spinner('Metnin okunuyor…')); stopTimer();
      try{
        const x=await askJSON(`Sen deneyimli bir TOEFL/Cambridge yazma değerlendiricisi ve öğretmensin. ${profile()}
Basamak: ${s.name}. Görev:\n${taskText}\nÖğrencinin metni:\n"""${ta.value}"""
${s.id==='outline'?'Bu bir essay planı; tezin netliğini, konu cümlelerinin teze bağlılığını ve mantığı değerlendir.':'Metni değerlendir.'}
JSON: {"score5":0-5 arası TOEFL tarzı puan (yarım puan olabilir),"cefr":"A2/B1/B2/C1/C2","scores":{"Görev":1-5,"Düzen ve bağlantı":1-5,"Kelime":1-5,"Gramer":1-5},
"comment":"Türkçe 3-5 cümle: güçlü yönler, en önemli 2 gelişim alanı","errors":[{"o":"metinden aynen hatalı kısım","c":"düzeltilmiş","type":"Article/Tense/Word choice/Collocation/Preposition/Word form/Spelling/Punctuation/Register/Coherence","note":"Türkçe kural"}] (önemli hatalar, en fazla 15),
"upgrades":[{"from":"basit ifade","to":"daha ileri alternatif","note":"Türkçe"}] (3-5),"better":"aynı fikirlerle bir üst seviyede yeniden yazılmış metin","next":"Türkçe: bir sonraki yazıda odaklanacağı tek somut şey"}`,{tier:'default'});
        const rec={date:todayKey(),step:s.id,task:prompt.title||taskText.slice(0,80),cefr:x.cefr,score5:x.score5,scores:x.scores,words:ta.words(),errors:(x.errors||[]).length};
        S.writings.push(rec); const st=S.wstage[s.id]||{}; if((x.score5||0)>=2.5) st.n=(st.n||0)+1; S.wstage[s.id]=st; save(); markDone('output'); addXP(25);
        docSet('w_'+Date.now(),{...rec,text:ta.value,prompt:taskText,feedback:x});
        out.replaceChildren(h('div',{class:'row'},h('span',{class:'pill gold',style:'font-size:.95rem'},`TOEFL ${x.score5??'?'}/5`),h('span',{class:'pill lvl'},x.cefr||'?'),...Object.entries(x.scores||{}).map(([k,v])=>h('span',{class:'pill'},k+' '+v+'/5'))));
        const fb=h('div',{class:'stack'}); out.append(fb); showFeedback(fb,x,'yazma');
        if(x.upgrades&&x.upgrades.length) out.append(h('h3',{},'Seviye atlatan ifadeler'),h('div',{class:'list'},x.upgrades.map(u=>h('div',{class:'err'},h('div',{},u.from,' → ',h('strong',{},u.to)),h('div',{class:'small muted'},u.note||'')))));
        if(x.next) out.append(h('p',{class:'note warn'},'Sonraki yazında: '+x.next));
        out.append(h('div',{class:'row'},h('button',{class:'primary',onclick:()=>task(i)},'Yeni görev'),h('button',{onclick:home},'Basamaklara dön')));
        try{localStorage.removeItem('ik_wdraft_'+s.id);}catch(e){}
      }catch(e){ out.replaceChildren(errBox(e)); }
      sub.disabled=false; }},'Değerlendir');
    if(offline) sub.textContent='Kontrol listesiyle değerlendir';
    area.append(h('div',{class:'row'},sub,offline?claudeReviewBtn(taskText,()=>ta.value):null),out);
    async function selfCheck(){
      stopTimer(); const W=await pack('writing'); const items=(W&&W.checklist&&W.checklist[s.id])||[];
      const boxes=items.map((t,j)=>{ const c=h('input',{type:'checkbox',id:'wc-'+j}); return h('label',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start;gap:10px',for:'wc-'+j},c,h('span',{class:'small'},t)); });
      const model=prompt.model; const modelEl=Array.isArray(model)?h('div',{class:'stack'},model.map(m=>h('p',{},m))):h('div',{class:'reading stack'},paras(model||''));
      const res=h('div',{});
      out.replaceChildren(h('div',{class:'card'},h('h3',{},'1. Kendi metnini kontrol et'),h('p',{class:'small muted'},'Metnini oku ve doğru olanları işaretle.'),h('div',{class:'stack'},boxes),
        h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ const n=boxes.filter(b=>b.querySelector('input').checked).length; const ok=items.length?n/items.length>=0.7:true;
          const rec={date:todayKey(),step:s.id,task:prompt.title||'',words:ta.words(),self:n+'/'+items.length}; S.writings.push(rec); const st=S.wstage[s.id]||{}; if(ok) st.n=(st.n||0)+1; S.wstage[s.id]=st; save(); markDone('output'); addXP(ok?15:8);
          res.replaceChildren(h('p',{class:'note '+(ok?'good':'warn')},ok?`${n}/${items.length}: güzel. Şimdi örnek cevapla karşılaştır.`:`${n}/${items.length}: eksik maddeleri düzeltip tekrar yazmayı dene.`)); try{localStorage.removeItem('ik_wdraft_'+s.id);}catch(e){} }},'Kaydet')),res),
        h('details',{class:'card flat'},h('summary',{},'2. Örnek cevapla karşılaştır'),h('p',{class:'small muted'},'Bu, tek doğru cevap değil; yapıyı ve bağlantı ifadelerini gör.'),modelEl),
        h('div',{class:'card flat'},h('h3',{},'3. Ayrıntılı geri bildirim'),h('p',{class:'small muted'},'Metnin ve görev kopyalanır, Claude’da açılır. Orada yapıştırıp gönder: puan, hatalar ve daha iyi sürüm gelir.'),h('div',{class:'row'},claudeReviewBtn(taskText,ta.value))),
        h('div',{class:'row'},h('button',{class:'primary',onclick:()=>task(i)},'Yeni görev'),h('button',{onclick:home},'Basamaklara dön')));
    }
  }
  async function buildGame(s){
    let items;
    if(!aiAvailable()){ const W=await pack('writing'); items=shuffle([...((W&&W.build)||[])]).slice(0,8).map(it=>({...it,words:shuffle([...it.words])})); }
    else try{ const r=await askJSON(`${profile()}\nTOEFL "Build a Sentence" alıştırması: 8 madde. Her maddede biri bir soru/cümle söyler; öğrenci verilen karışık kelimelerle doğal cevabı kurar. Soru cümleleri, dolaylı sorular, zaman uyumu ve kelime sırası (ör. adverb yeri) test edilsin.\nJSON: {"items":[{"context":"karşı tarafın cümlesi","answer":"doğru cevap cümlesi (noktalama yok)","words":["cevaptaki kelimeler karışık; 1 tane fazladan çeldirici kelime ekle"],"extra":"çeldirici kelime","why":"Türkçe kısa: kural"}]}`,{tier:'quick'}); items=r.items; }
    catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),errBox(e,()=>buildGame(s))); return; }
    let k=0,ok=0; const box=h('div',{class:'stack'}); area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),box);
    const step=()=>{ if(k>=items.length){ const st=S.wstage[s.id]||{}; if(ok>=items.length*0.6) st.n=(st.n||0)+1; S.wstage[s.id]=st; addXP(ok*3); save(); box.replaceChildren(h('div',{class:'card pop'},h('h2',{},`${ok}/${items.length}`),h('div',{class:'row'},h('button',{class:'primary',onclick:()=>buildGame(s)},'Yeni tur'),h('button',{onclick:home},'Basamaklar')))); return; }
      const it=items[k]; const e={type:'order',words:it.words,answer:it.answer,tr:'',why:it.why};
      box.replaceChildren(h('div',{class:'note'},h('strong',{},'A: '),it.context),exerciseCard(e,(good,g,r)=>{ if(good) ok++; else S.errors.push({o:g,c:r,type:'Cümle kurma',note:it.why||'',date:todayKey(),src:'yazma'}); save(); },()=>{k++;step();}),h('p',{class:'tiny muted'},'Bir kelime fazladan; onu kullanma.')); };
    step();
  }
  async function sentencesTask(s){
    let items;
    if(!aiAvailable()){ const W=await pack('writing'); items=shuffle([...((W&&W.sentences)||[])]).slice(0,5); return sentencesOffline(s,items); }
    try{ const r=await askJSON(`${profile()}\nÖğrencinin seviyesine uygun 5 hedefli cümle yazma görevi üret. Her biri bir yapı veya kelime kullanmayı istesin (ör. "although ile işin hakkında bir cümle", "present perfect ile bu yıl yaptığın bir şey", kumbarasından veya AWL’den bir kelime).\nJSON: {"items":[{"task":"Türkçe kısa görev","target":"hedef yapı/kelime"}]}`,{tier:'quick'}); items=r.items||[]; }
    catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),errBox(e,()=>sentencesTask(s))); return; }
    const fields=items.map((it,i)=>{ const t=h('input',{type:'text',id:'st-'+i,autocomplete:'off'}); return {it,t}; });
    const out=h('div',{class:'stack'});
    const b=h('button',{class:'primary big',onclick:async()=>{ if(fields.some(f=>wordsIn(f.t.value)<4)){ toast('Her göreve bir cümle yaz.'); return; } b.disabled=true; out.replaceChildren(spinner());
      try{ const x=await askJSON(`${profile()}\nÖğrenci şu görevlere cümle yazdı:\n${fields.map((f,i)=>`${i+1}. Görev: ${f.it.task} (hedef: ${f.it.target})\n   Cümle: ${f.t.value}`).join('\n')}\nJSON: {"items":[{"ok":true/false (hedefi doğru kullandı ve hatasız mı),"fixed":"düzeltilmiş cümle (doğruysa aynısı)","note":"Türkçe kısa açıklama","upgrade":"daha doğal/ileri bir alternatif"}]}`);
        out.replaceChildren(h('div',{class:'list'},(x.items||[]).map((r,i)=>h('div',{class:'err'},h('div',{class:'small muted'},fields[i].it.task),h('div',{class:r.ok?'c':'o'},fields[i].t.value),!r.ok?h('div',{class:'c'},r.fixed):null,h('div',{class:'small'},r.note||''),r.upgrade?h('div',{class:'small muted'},'Alternatif: '+r.upgrade):null))));
        const good=(x.items||[]).filter(r=>r.ok).length; (x.items||[]).forEach((r,i)=>{ if(!r.ok) S.errors.push({o:fields[i].t.value,c:r.fixed,type:'Cümle',note:r.note||'',date:todayKey(),src:'yazma'}); });
        const st=S.wstage[s.id]||{}; if(good>=3) st.n=(st.n||0)+1; S.wstage[s.id]=st; addXP(good*4); markDone('output'); save();
        out.append(h('div',{class:'row'},h('button',{class:'primary',onclick:()=>sentencesTask(s)},'Yeni 5 görev'),h('button',{onclick:home},'Basamaklar')));
      }catch(e){ out.replaceChildren(errBox(e)); } b.disabled=false; }},'Kontrol et');
    area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),h('div',{class:'card'},h('h2',{},'Hedefli cümleler'),fields.map(({it,t},i)=>h('label',{class:'field',for:'st-'+i},`${i+1}. ${it.task}`,t)),b),out);
  }
  function sentencesOffline(s,items){
    const fields=items.map((it,i)=>({it,t:h('input',{type:'text',id:'st-'+i,autocomplete:'off'}),m:h('div',{})}));
    const out=h('div',{class:'stack'});
    const b=h('button',{class:'primary big',onclick:()=>{ if(fields.some(f=>wordsIn(f.t.value)<4)){ toast('Her göreve bir cümle yaz.'); return; }
      fields.forEach(f=>f.m.replaceChildren(h('p',{class:'small'},h('b',{},'Örnek: '),f.it.model),h('label',{class:'row small',style:'gap:8px'},h('input',{type:'checkbox',class:'st-ok'}),'Benimki doğru ve hedefi kullandım')));
      out.replaceChildren(h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ const good=[...area.querySelectorAll('.st-ok')].filter(c=>c.checked).length; const st=S.wstage[s.id]||{}; if(good>=3) st.n=(st.n||0)+1; S.wstage[s.id]=st; addXP(good*3); markDone('output'); save(); toast(good+'/5 kaydedildi'); sentencesOffline(s,shuffle([...items])); }},'Kaydet, yeni tur'),
        claudeReviewBtn('Hedefli cümleler:\n'+fields.map((f,i)=>`${i+1}. ${f.it.task}`).join('\n'),fields.map((f,i)=>`${i+1}. ${f.t.value}`).join('\n')))); b.hidden=true; }},'Örneklerle karşılaştır');
    area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Basamaklar'),h('div',{class:'card'},h('h2',{},'Hedefli cümleler'),fields.map(({it,t,m},i)=>h('div',{class:'stack',style:'gap:4px'},h('label',{class:'field',for:'st-'+i},`${i+1}. ${it.task}`,t),m)),b),out);
  }
  home();
}
