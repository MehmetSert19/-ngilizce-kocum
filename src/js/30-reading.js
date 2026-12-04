/* ================= reading: short stories → academic articles ================= */
const R_STAGES = [
  {name:'Kısa hikâyeler', lvl:'A2–B1', words:'180-260', kind:'kısa bir öykü (short story) — net olay örgüsü, diyaloglar, günlük dil', need:3},
  {name:'Hikâyeler ve anlatılar', lvl:'B1', words:'300-400', kind:'daha uzun bir öykü veya gerçek bir yaşam hikâyesi (anlatı), geçmiş zamanlar ve bağlaçlar ağırlıklı', need:3},
  {name:'Günlük hayat ve haber', lvl:'B1–B2', words:'280-380', kind:'gazete haberi veya günlük hayattan bir metin (duyuru, e-posta, rehber yazısı) — TOEFL “Read in Daily Life” tarzı', need:3},
  {name:'Popüler bilim ve görüş', lvl:'B2', words:'400-500', kind:'popüler bilim makalesi veya görüş yazısı; argüman ve karşı argüman içersin', need:4},
  {name:'Akademik pasaj', lvl:'B2–C1', words:'500-650', kind:'TOEFL “Read an Academic Passage” tarzı ders kitabı pasajı; akademik kelimeler, örnekler, tanımlar', need:4},
  {name:'Akademik makale', lvl:'C1', words:'650-800', kind:'gerçek bir akademik makale gibi: Abstract, Introduction, Method/Findings özeti, Discussion bölümleri; hedging ve atıf dili', need:0},
];
const R_TOPICS=['Psikoloji','Ekonomi','Tarih','Biyoloji','Teknoloji ve yapay zekâ','Çevre ve iklim','Sağlık ve tıp','Eğitim','Sosyoloji','Sanat ve edebiyat','Dilbilim','Astronomi','Antropoloji','İş dünyası','Felsefe','Şehircilik'];
function rStage(){ const st=S.reading.stage||0; return Math.min(st,R_STAGES.length-1); }
function vReading(main){
  main.append(pageHead('Kısa hikâyeden akademik makaleye','Okuma','Bir kelimeye dokun: bu cümledeki anlamı hemen üstünde çıkar, “Ayrıntı” ile formlarını gör. Cümleye uzun bas: Türkçesi hemen altında açılır. Kumbarandaki kelimelerin altı noktalı görünür.'));
  const area=h('div',{class:'stack'}); main.append(area);
  const home=()=>{ area.replaceChildren(); const cur=rStage();
    area.append(h('div',{class:'stack'},R_STAGES.map((s,i)=>{ const done=Object.values(S.reading.done||{}).filter(x=>x.stage===i&&x.score>=70).length; const open=i<=cur;
      return h('div',{class:'card flat',style:open?'':'opacity:.55'},h('div',{class:'row between'},h('div',{},h('strong',{},`${i+1}. ${s.name}`),' ',h('span',{class:'pill lvl'},s.lvl)),i===cur?h('span',{class:'pill teal'},'Şu an'):open?h('span',{class:'pill good'},'Açık'):h('span',{class:'pill'},icon('lock'),'Kilitli')),
        s.need?h('div',{class:'row small muted'},`${Math.min(done,s.need)}/${s.need} metin %70+ ile → sonraki aşama`):h('p',{class:'small muted'},'Son aşama: akademik makaleler'),
        s.need?h('div',{class:'bar'},h('i',{style:`width:${Math.min(100,done/s.need*100)}%`})):null,
        open?h('div',{class:'row'},h('button',{class:i===cur?'primary':'',onclick:()=>setup(i)},'Metin seç')):null); })));
    const hist=Object.entries(S.reading.done||{}).sort((a,b)=>b[1].t-a[1].t).slice(0,8);
    if(hist.length) area.append(h('h3',{},'Okuduğun son metinler'),h('div',{class:'list'},hist.map(([id,x])=>h('div',{class:'li'},h('div',{},h('div',{},x.title),h('div',{class:'tiny muted mono'},`${x.date} · ${R_STAGES[x.stage].name} · %${x.score}`)),h('button',{class:'ghost',onclick:async()=>{ const L=((await pack('reading'))||[]).find(z=>z.id===id); if(L) return render(libText(L),x.stage,id); const d=await docGet('rtext_'+id); if(d) render(d.r,x.stage,id); else toast('Metin bu cihazda bulunamadı'); }},'Tekrar oku')))));
  };
  async function setup(i){
    const s=R_STAGES[i]; area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Aşamalar'),spinner('Kütüphane açılıyor…'));
    const lib=((await pack('reading'))||[]).filter(x=>x.stage===i);
    area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Aşamalar'),h('div',{class:'stack'},h('span',{class:'eyebrow'},`${i+1}. aşama · ${s.lvl}`),h('h2',{},s.name)));
    if(lib.length) area.append(h('h3',{},'Kütüphane'),h('p',{class:'small muted'},'Her cümlenin Türkçesi hazır: cümleye uzun bas.'),h('div',{class:'list'},lib.map(x=>{ const d=S.reading.done[x.id]; return h('div',{class:'li'},h('div',{},h('div',{},h('strong',{},x.title)),h('div',{class:'tiny muted'},x.topic+(d?` · okundu %${d.score}`:''))),h('button',{class:d?'ghost':'primary',onclick:()=>render(libText(x),i,x.id)},d?'Tekrar oku':'Oku')); })));
    if(aiAvailable()){
      const tsel=h('select',{id:'r-topic'},h('option',{value:''},'Benim için seç'),R_TOPICS.map(t=>h('option',{},t)));
      const own=h('input',{type:'text',id:'r-own',placeholder:'veya kendi konunu yaz'});
      const go=h('button',{class:'primary big',onclick:()=>gen(i,own.value.trim()||tsel.value||pick(R_TOPICS))},icon('book'),'Metni hazırla');
      area.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Yapay zekâ ile yeni metin'),h('label',{class:'field'},'Konu',tsel),own,go));
    } else if(!lib.length) area.append(aiOffNote('Bu aşamada yeni metin üretmek yapay zekâ gerektiriyor.'));
  }
  async function gen(i,topic){
    const s=R_STAGES[i]; area.replaceChildren(spinner('Metin yazılıyor…'));
    try{
      const r=await askJSON(`${profile()}
Bu öğrenci için ${s.lvl} seviyesinde ${s.kind} yaz. Konu: ${topic}. Uzunluk: ${s.words} kelime. Oxford 3000/5000 ve Academic Word List kelimelerini doğal kullan; seviyenin biraz üstünde ama anlaşılır olsun.
JSON: {"title":"..","text":"paragraflar \\n\\n ile",
"questions":[7 soru, TOEFL okuma soru tiplerini karıştır (ana fikir, detay, NOT/EXCEPT, çıkarım, bağlamda kelime anlamı, yazarın amacı, gönderim): {"q":"İngilizce soru","type":"soru tipi","options":["A","B","C","D"],"answer":0-3,"why":"Türkçe: metindeki ipucu"}],
"vocab":[8 öğe: {"w":"metinden önemli kelime/öbek","pos":"..","tr":"bu metindeki anlamı","s":"metindeki cümle, kelime *yıldız* içinde"}],
"summary_prompt":"öğrencinin kendi cümleleriyle 2-3 cümlelik özet yazması için İngilizce yönerge"}`);
      const id=String(Date.now()); await docSet('rtext_'+id,{r,stage:i}); render(r,i,id);
    }catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Aşamalar'),errBox(e,()=>gen(i,topic))); }
  }
  function render(r,stage,id){
    area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Aşamalar'));
    const bank=new Set(bankWords());
    const textEl=h('div',{class:'reading stack'});
    const paraList=String(r.text||'').split(/\n\s*\n|\n/).filter(p=>p.trim());
    paraList.forEach((p,pi)=>{ const pe=h('p',{}); p.split(/(\s+)/).forEach((tok,ti)=>{ if(/^\s+$/.test(tok)){ pe.append(tok); return; } const core=tok.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g,''); if(!core){ pe.append(tok); return; } const pre=tok.slice(0,tok.indexOf(core)), post=tok.slice(tok.indexOf(core)+core.length); const sp=h('span',{class:'tok'+(bank.has(slug(core))?' known':''),'data-p':pi,tabindex:'0',role:'button'},core); sp._explain=()=>explain(sp,paraList[pi]); sp.onkeydown=e=>{ if(e.key==='Enter') explain(sp,paraList[pi]); }; pe.append(pre,sp,post); }); textEl.append(pe); });
    area.append(h('div',{class:'row'},h('span',{class:'pill lvl'},R_STAGES[stage].lvl),h('span',{class:'pill'},wordsIn(r.text)+' kelime')),h('h2',{},r.title||''),r.note?h('p',{class:'tiny muted'},r.note):null,
      h('div',{class:'row'},speakBtn(String(r.text).replace(/\n+/g,' '),'Metni dinle'),h('button',{onclick:stopSpeak},icon('stop'),'Durdur')),
      h('div',{class:'card'},textEl));
    // questions
    const qs=r.questions||[]; let answered=0, correct=0; const score=h('div',{});
    area.append(h('h3',{},'Sorular'));
    qs.forEach((q,i)=>area.append(h('div',{class:'card flat'},h('div',{class:'row between'},h('span',{class:'eyebrow'},`Soru ${i+1}`),q.type?h('span',{class:'pill'},q.type):null),h('p',{},q.q),mcq(q,ok=>{ answered++; if(ok)correct++; if(answered===qs.length){ const sc=Math.round(correct/qs.length*100); S.reading.done[id]={title:r.title,stage,score:sc,date:todayKey(),t:Date.now()}; const cur=rStage(); const st=R_STAGES[cur]; const passed=Object.values(S.reading.done).filter(x=>x.stage===cur&&x.score>=70).length; let up=false; if(st.need&&passed>=st.need&&cur<R_STAGES.length-1){ S.reading.stage=cur+1; up=true; } addXP(correct*3); markDone('input'); save(); score.replaceChildren(h('p',{class:'note '+(sc>=70?'good':'warn')},`Sonuç: ${correct}/${qs.length} (%${sc})`+(up?` · Yeni aşama açıldı: ${R_STAGES[cur+1].name}!`:''))); } }))));
    area.append(score);
    // vocab
    const vl=r.vocab||[]; const sel=new Set(vl.map((_,i)=>i));
    if(vl.length){ area.append(h('h3',{},'Metnin anahtar kelimeleri'),h('div',{class:'list'},vl.map((v,i)=>{ const cb=h('input',{type:'checkbox',id:`rv${i}`,checked:true,onchange:e=>e.target.checked?sel.add(i):sel.delete(i)}); return h('label',{class:'li',for:`rv${i}`},h('div',{},h('strong',{},v.w),' ',h('span',{class:'small muted'},v.pos||''),h('div',{class:'small'},v.tr)),cb); })));
      const addB=h('button',{class:'primary',onclick:()=>{ const n=addWordsToDeck(vl.filter((_,i)=>sel.has(i))); toast(n?`${n} kelime destene eklendi`:'Seçilenler zaten destende'); addB.disabled=true; }},'Seçilenleri desteme ekle'); area.append(h('div',{class:'row'},addB)); }
    // TOEFL complete-the-words on the first paragraph
    area.append(completeWords(paraList.find(p=>wordsIn(p)>40)||paraList[0]||''));
    // summary
    if(r.summary_prompt&&!aiAvailable()){ const ta=h('textarea',{id:'r-sum',style:'min-height:110px'}); const ms=h('div',{class:'note',hidden:true},h('div',{class:'tiny muted'},'Örnek özet'),r.model_summary||''); area.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Kendi cümlelerinle özetle'),h('p',{},r.summary_prompt),ta,h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ if(wordsIn(ta.value)<12){toast('Biraz daha yaz.');return;} ms.hidden=false; addXP(5); }},'Örnek özetle karşılaştır'),micButton(ta)),ms,aiOffNote('Özetinin düzeltilmesi yapay zekâ gerektiriyor.'))); }
    else if(r.summary_prompt){ const ta=h('textarea',{id:'r-sum',style:'min-height:110px'}); const fb=h('div',{class:'stack'}); const b=h('button',{class:'primary',onclick:async()=>{ if(wordsIn(ta.value)<12){toast('Biraz daha yaz.');return;} b.disabled=true; fb.replaceChildren(spinner()); try{ const x=await askJSON(`${profile()}\nMetin:\n${r.text}\n\nGörev: ${r.summary_prompt}\nÖğrencinin özeti: """${ta.value}"""\nJSON: {"comment":"Türkçe 2-3 cümle: ana fikir doğru mu, kendi cümleleri mi, eksik ne","errors":[{"o":"hatalı kısım","c":"düzeltilmiş","type":"kategori","note":"Türkçe"}],"better":"model özet"}`); showFeedback(fb,x,'okuma'); addXP(10); }catch(e){ fb.replaceChildren(errBox(e)); } b.disabled=false; }},'Kontrol et');
      area.append(h('div',{class:'card'},h('span',{class:'eyebrow'},'Kendi cümlelerinle özetle'),h('p',{},r.summary_prompt),ta,h('div',{class:'row'},b,micButton(ta)),fb)); }
  }
  home();
}
function libText(x){ return {title:x.title,note:x.note,text:x.paras.map(p=>p.map(z=>z[0]).join(' ')).join('\n\n'),questions:x.questions,vocab:x.vocab,summary_prompt:x.summary_prompt,model_summary:x.model_summary}; }
/* tap-to-explain a word (or a growing phrase) in its sentence */
async function explain(span, paragraph){
  const toks=[...span.parentNode.querySelectorAll('.tok')]; let a=toks.indexOf(span), b=a;
  const body=h('div',{class:'stack'}); const sh=sheet(body);
  const sentenceOf=()=>{ const phrase=toks.slice(a,b+1).map(t=>t.textContent).join(' '); const sents=paragraph.split(/(?<=[.!?])\s+/); return {phrase, sent:sents.find(s=>s.includes(toks[a].textContent)&&s.includes(toks[b].textContent))||paragraph.slice(0,400)}; };
  async function run(){
    toks.forEach(t=>t.classList.remove('sel')); toks.slice(a,b+1).forEach(t=>t.classList.add('sel'));
    const {phrase,sent}=sentenceOf();
    body.replaceChildren(h('div',{class:'row between'},h('strong',{style:'font-family:var(--f-display);font-size:1.4rem;color:var(--sea)'},phrase),speakBtn(phrase,'')),h('p',{class:'small muted'},sent),spinner('Bağlama bakılıyor…'));
    const key='ex:'+phrase.toLowerCase()+'|'+sent.slice(0,80);
    try{
      let x=explain.cache[key];
      if(!x){ x=await askJSON(`Türk bir İngilizce öğrencisi (${S.level||'B1'}) okuma yaparken şu ifadeyi seçti: "${phrase}"\nCümle: "${sent}"\nJSON: {"lemma":"sözlük hâli","pos":"bu cümledeki türü (noun/verb/adj/adv/phrasal verb/idiom...)","tr":"BU cümledeki Türkçe anlamı (kısa)","explain":"Türkçe 1-3 cümle: bu bağlamda neden bu anlam, varsa diğer yaygın anlamı","example":"aynı anlamla yeni, kısa bir İngilizce örnek cümle","fam":{"noun":"","verb":"","adj":"","adv":""},"col":["1-3 yaygın collocation"]}`,{tier:'quick'}); explain.cache[key]=x; }
      const id=slug(x.lemma||phrase);
      body.replaceChildren(h('div',{class:'row between'},h('div',{class:'row'},h('strong',{style:'font-family:var(--f-display);font-size:1.4rem;color:var(--sea)'},phrase),x.pos?h('span',{class:'pill'},x.pos):null),speakBtn(x.lemma||phrase,'')),
        h('div',{style:'font-family:var(--f-display);font-size:1.2rem'},x.tr||''),x.lemma&&x.lemma.toLowerCase()!==phrase.toLowerCase()?h('p',{class:'small muted'},'Sözlük hâli: '+x.lemma):null,
        h('p',{class:'small'},x.explain||''),x.example?h('p',{class:'note small'},x.example):null,famEl({fam:x.fam}),
        x.col&&x.col.length?h('div',{class:'row'},x.col.map(c=>h('span',{class:'pill gold'},c))):null,
        h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ const n=addWordsToDeck([{w:x.lemma||phrase,pos:x.pos,tr:x.tr,s:x.example}]); toast(n?'Destene eklendi':'Zaten destende'); sh.close(); }},'Desteme ekle'),
          a>0?h('button',{onclick:()=>{a--;run();}},'← önceki kelimeyi kat'):null, b<toks.length-1?h('button',{onclick:()=>{b++;run();}},'sonrakini kat →'):null));
    }catch(e){ body.append(errBox(e,run)); }
  }
  run();
}
explain.cache={};
/* TOEFL 2026 "Complete the Words": second half of every second word is missing */
function completeWords(par){
  const box=h('details',{class:'card flat'},h('summary',{},'TOEFL alıştırması: Kelimeleri tamamla'));
  const words=par.split(/\s+/).slice(0,70); let n=0; const inputs=[];
  const line=h('p',{style:'line-height:2.3'});
  words.forEach((w,i)=>{ const core=w.replace(/[^A-Za-z']/g,''); if(i>6 && i%2===0 && core.length>=4 && n<10){ n++; const keep=Math.ceil(core.length/2); const start=w.indexOf(core); const inp=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'eksik harfler',style:`width:${core.length-keep+2}ch;min-height:30px;padding:2px 4px;font-family:var(--f-mono);display:inline-block`}); inp.dataset.a=core.slice(keep).toLowerCase(); inputs.push(inp); line.append(w.slice(0,start)+core.slice(0,keep),inp,w.slice(start+core.length),' '); } else line.append(w+' '); });
  const res=h('p',{});
  box.append(h('p',{class:'small muted'},'Yeni TOEFL’deki gibi: her eksik kelimenin ikinci yarısını yaz. Bağlam ve gramer ipucu verir.'),line,h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ let ok=0; inputs.forEach(i=>{ const good=i.value.trim().toLowerCase()===i.dataset.a; i.style.borderColor=good?'var(--good)':'var(--bad)'; if(!good) i.title=i.dataset.a; else ok++; }); res.textContent=`${ok}/${inputs.length} doğru. Yanlışların üstüne gelince doğrusu görünür.`; if(ok) addXP(ok); }},'Kontrol et'),h('button',{onclick:()=>inputs.forEach(i=>{ i.value=i.dataset.a; })},'Cevapları göster')),res);
  return box;
}
