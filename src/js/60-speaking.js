/* ================= speaking: live chat, interview, repeat, cue card + feedback report ================= */
const FILLERS=['um','uh','erm','er','like','you know','i mean','actually','basically'];
function speechStats(turns){
  const text=turns.map(t=>t.text).join(' '); const words=norm(text).split(' ').filter(Boolean); const secs=turns.reduce((a,t)=>a+(t.sec||0),0);
  const fill=FILLERS.reduce((a,f)=>a+(norm(text).match(new RegExp('\\b'+f+'\\b','g'))||[]).length,0);
  const uniq=new Set(words).size;
  return {words:words.length, wpm:secs>3?Math.round(words.length/(secs/60)):null, avg:turns.length?Math.round(words.length/turns.length):0, ttr:words.length?Math.round(uniq/words.length*100):0, fillers:fill};
}
async function speakingReport(box, turns, context, mode){
  const st=speechStats(turns);
  if(!aiAvailable()){ S.speaking.push({date:todayKey(),mode,...st}); save(); markDone('output'); addXP(10);
    box.replaceChildren(h('span',{class:'eyebrow'},'Konuşma ölçümlerin'),h('div',{class:'grid3'},tile(st.wpm??'—','kelime / dakika (hedef 110–150)'),tile(st.avg,'kelime / cevap (hedef 40+)'),tile('%'+st.ttr,'kelime çeşitliliği'),tile(st.fillers,'dolgu kelimesi')),
      h('p',{class:'small muted'},'Hataların ve seviye değerlendirmesi için konuşmanın yazısını Claude’a gönder.'),h('div',{class:'row'},claudeReviewBtn(context,turns.map(t=>(t.q?'[Soru: '+t.q+'] ':'')+t.text).join('\n'),'Claude’da değerlendir')));
    return; }
  box.replaceChildren(spinner('Konuşman değerlendiriliyor…'));
  try{
    const x=await askJSON(`Sen deneyimli bir konuşma öğretmeni ve TOEFL/IELTS konuşma değerlendiricisisin. ${profile()}
Bağlam: ${context}
Öğrencinin konuşmalarının otomatik transkripti (noktalama ve büyük harf hatalarını sayma):
${turns.map((t,i)=>`${i+1}. ${t.q?'[Soru: '+t.q+'] ':''}${t.text}`).join('\n')}
Ölçümler: ${st.words} kelime, ortalama ${st.avg} kelime/cevap${st.wpm?', '+st.wpm+' kelime/dakika':''}, kelime çeşitliliği %${st.ttr}, dolgu kelimesi ${st.fillers}.
JSON: {"cefr":"..","score5":0-5 TOEFL tarzı,"strengths":["Türkçe 2 güçlü yön"],"improve":[{"area":"Türkçe: geliştirilecek alan (ör. Akıcılık, Cümle uzunluğu, Zaman kullanımı, Kelime çeşitliliği, Bağlaçlar, Cevabı geliştirme)","why":"Türkçe: transkriptten somut gözlem","drill":"Türkçe: bu hafta yapacağı somut 1 alıştırma"}] (3 madde, en önemliden),
"errors":[{"o":"..","c":"..","type":"..","note":"Türkçe"}],"phrases":["bir sonraki konuşmada kullanabileceği 5 doğal ifade"],"model":"en zayıf cevabının C1 seviyesinde örnek versiyonu (İngilizce)"}`);
    S.speaking.push({date:todayKey(),mode,cefr:x.cefr,score5:x.score5,...st,focus:(x.improve||[])[0]?.area||''}); save(); markDone('output'); addXP(25);
    box.replaceChildren(h('div',{class:'row'},h('span',{class:'eyebrow'},'Konuşma raporu'),h('span',{class:'pill lvl'},x.cefr||'?'),x.score5!=null?h('span',{class:'pill gold'},`TOEFL ${x.score5}/5`):null),
      h('div',{class:'grid3'},tile(st.wpm??'—','kelime / dakika (hedef 110–150)'),tile(st.avg,'kelime / cevap (hedef 40+)'),tile('%'+st.ttr,'kelime çeşitliliği'),tile(st.fillers,'dolgu kelimesi')),
      (x.strengths||[]).length?h('div',{class:'note good'},h('strong',{},'İyi gidenler: '),(x.strengths||[]).join(' · ')):null,
      h('h3',{},'Geliştirmen gerekenler'),h('div',{class:'list'},(x.improve||[]).map((m,i)=>h('div',{class:'err'},h('strong',{},`${i+1}. ${m.area}`),h('div',{class:'small'},m.why),h('div',{class:'small',style:'color:var(--teal)'},'Alıştırma: '+m.drill)))));
    const fb=h('div',{class:'stack'}); box.append(fb); showFeedback(fb,{errors:x.errors},'konuşma');
    if(x.phrases&&x.phrases.length) box.append(h('h3',{},'Bu ifadeleri dene'),h('div',{class:'list'},x.phrases.map(p=>h('div',{class:'li'},h('div',{},p),h('button',{class:'ghost','aria-label':'Dinle',onclick:()=>speak(p)},icon('vol'))))));
    if(x.model) box.append(h('details',{},h('summary',{},'Örnek C1 cevap (shadowing için dinle)'),h('p',{style:'margin-top:8px'},x.model),speakBtn(x.model,'Dinle')));
  }catch(e){ box.replaceChildren(errBox(e,()=>speakingReport(box,turns,context,mode))); }
}
function vSpeaking(main){
  main.append(pageHead('Canlı sohbet · mülakat · tekrar','Konuşma','Mikrofona bas, konuş, bırak: cevabın otomatik gönderilir ve öğretmen sesli cevap verir. Oturum sonunda akıcılık, cümle uzunluğu, kelime çeşitliliği ve hatalarla ilgili bir rapor alırsın.'));
  const modes=[['chat','Canlı sohbet'],['interview','Mülakat (TOEFL)'],['repeat','Dinle ve tekrar et'],['card','2 dk konuşma']];
  const off=!aiAvailable();
  let mode=sessionStorage.getItem('ik_smode')||(off?'repeat':'chat');
  if(off) main.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'Canlı sohbet Claude’da'),h('p',{class:'small'},'Öğretmenle sesli sohbet ve mülakat yapay zekâ ister. Ücretsiz kullanmak için Claude linkini aç. Burada “Dinle ve tekrar et” ve “2 dk konuşma” anahtarsız çalışır.'),h('div',{class:'row'},h('a',{class:'btn primary',href:CLAUDE_URL,target:'_blank',rel:'noopener'},'Claude’da konuş'))));
  const seg=h('div',{class:'seg'}); const area=h('div',{class:'stack'}); main.append(seg,area);
  const draw=()=>{ seg.replaceChildren(...modes.map(([id,l])=>h('button',{type:'button','aria-pressed':String(id===mode),onclick:()=>{mode=id; try{sessionStorage.setItem('ik_smode',id);}catch(e){} stopSpeak(); draw();}},l))); area.replaceChildren(); if(off&&(mode==='chat'||mode==='interview')){ area.append(h('div',{class:'card'},aiOffNote('Bu mod yapay zekâ ile çalışıyor.'))); return; } ({chat:chatMode,interview:interviewMode,repeat:repeatMode,card:cardMode})[mode](area); };
  draw();
}
function chatMode(area){
  const topics=['Kendini tanıt: işin, günün, hobilerin','Son okuduğun/izlediğin bir şey','Şehrindeki bir sorun ve çözümü','Teknoloji hayatımızı iyileştiriyor mu?','Rol: iş görüşmesi (sen adaysın)','Rol: otelde şikâyet','Rol: hocayla ofis saati','Serbest konu'];
  const tsel=h('select',{id:'s-topic'},topics.map(t=>h('option',{},t)));
  const log=h('div',{class:'chat','aria-live':'polite'}); const hist=[]; const turns=[];
  const inp=h('textarea',{id:'s-input',style:'min-height:56px',placeholder:'Mikrofona bas ve konuş (veya yaz)'});
  const state=h('p',{class:'small muted',style:'text-align:center'},'Mikrofona dokun, konuş, tekrar dokun: cevabın gönderilir.');
  let busy=false;
  const big=micButton(inp,{big:true,keep:false,onDone:sec=>{ if(inp.value.trim()) send(sec); }});
  const sendB=h('button',{class:'primary',onclick:()=>send(null)},'Gönder');
  const endB=h('button',{onclick:()=>{ if(turns.length<3){ toast('Rapor için en az 3 kez konuş.'); return; } const box=h('div',{class:'card'}); area.append(box); speakingReport(box,turns,'Serbest sohbet, konu: '+tsel.value,'chat'); box.scrollIntoView({behavior:'smooth'}); }},icon('chart'),'Bitir ve rapor al');
  area.append(h('div',{class:'card'},h('label',{class:'field'},'Konu / rol',tsel),log,h('div',{class:'stack',style:'align-items:center'},big,state),h('div',{class:'row'},h('div',{style:'flex:1;min-width:200px'},inp),sendB),h('div',{class:'row'},endB)));
  const addMsg=(who,text)=>{ const m=h('div',{class:'msg'+(who==='me'?' me':'')},text); if(who!=='me') m.append(h('div',{},h('button',{class:'ghost',type:'button','aria-label':'Tekrar dinle',onclick:()=>speak(text)},icon('vol')))); log.append(m); log.scrollTop=log.scrollHeight; return m; };
  const opener="Hi! I'm your English teacher. Pick a topic, tap the microphone and just start talking. Don't worry about mistakes, I'll help you.";
  addMsg('t',opener); hist.push({who:'Teacher',t:opener});
  async function send(sec){
    const t=inp.value.trim(); if(!t||busy) return; busy=true; inp.value=''; DICT.base='';
    const me=addMsg('me',t); hist.push({who:'Student',t}); turns.push({text:t,sec:sec||0});
    const wait=h('div',{class:'msg'},h('span',{class:'spin'})); log.append(wait); log.scrollTop=log.scrollHeight; state.textContent='Öğretmen düşünüyor…';
    try{
      const x=await askJSON(`You are a warm, lively English conversation teacher talking face to face with a Turkish adult learner. ${profile()}
Topic or role-play: ${tsel.value}.
Conversation so far:\n${hist.slice(-14).map(m=>m.who+': '+m.t).join('\n')}
Reply as the teacher in natural spoken English slightly above the student's level: 1-3 short sentences, react genuinely to what they said (like a real person), then ask ONE open follow-up question that pushes them to speak longer (why/how/tell me about…). If the student's last message has a meaningful error, give one gentle correction.
JSON: {"reply":"..","correction":null or {"you_said":"exact wrong part","better":"corrected","note":"Türkçe kısa açıklama"}}`,{tier:'quick'});
      wait.remove();
      if(x.correction&&x.correction.you_said){ me.append(h('div',{class:'fix'},'✎ ',x.correction.you_said,' → ',h('strong',{},x.correction.better),x.correction.note?h('div',{},x.correction.note):null)); S.errors.push({o:x.correction.you_said,c:x.correction.better,type:'Konuşma',note:x.correction.note||'',date:todayKey(),src:'konuşma'}); save(); }
      hist.push({who:'Teacher',t:x.reply}); addMsg('t',x.reply); addXP(3);
      state.textContent='Dinliyorsun… sonra mikrofona dokun ve cevap ver.'; await speak(x.reply); state.textContent='Sıra sende: mikrofona dokun.';
      if(turns.length>=6) markDone('output');
    }catch(e){ wait.remove(); log.append(h('div',{class:'msg'},aiErr(e))); state.textContent=''; }
    busy=false;
  }
}
function interviewMode(area){
  const box=h('div',{class:'stack'}); area.append(box);
  const startB=h('button',{class:'primary big',onclick:start},icon('play'),'Mülakatı başlat');
  box.append(h('div',{class:'card'},h('h2',{},'Take an Interview'),h('p',{},'Yeni TOEFL’deki gibi: bir görüşmeci sana bir konu hakkında 4 soru soracak. Her soruya yaklaşık 45 saniye cevap ver. Cevabını gerekçe ve örnekle genişlet.'),startB));
  async function start(){
    box.replaceChildren(spinner('Görüşmeci hazırlanıyor…'));
    let r; try{ r=await askJSON(`${profile()}\nTOEFL "Take an Interview" görevi: bir araştırmacı öğrenciyle tek bir konuda (ör. teknoloji ve öğrenme, şehir hayatı, çalışma alışkanlıkları) kısa bir mülakat yapıyor. 4 soru, basitten (kişisel deneyim) zora (görüş, karşılaştırma, varsayım) doğru.\nJSON: {"topic":"..","intro":"görüşmecinin 1-2 cümlelik girişi","questions":["4 İngilizce soru"]}`,{tier:'quick'}); }catch(e){ box.replaceChildren(errBox(e,start)); return; }
    const turns=[]; let k=0;
    const step=async()=>{
      if(k>=r.questions.length){ const rep=h('div',{class:'card'}); box.replaceChildren(rep); speakingReport(rep,turns,'TOEFL Take an Interview, konu: '+r.topic,'interview'); return; }
      const q=r.questions[k]; const ans=h('textarea',{id:'iv-'+k,style:'min-height:90px',placeholder:'Cevabın burada görünür'}); const clock=h('span',{class:'pill warn mono'},'45 sn');
      let left=45, tid=null; const startClock=()=>{ clearInterval(tid); left=45; tid=setInterval(()=>{ left--; clock.textContent=left+' sn'; if(left<=0){ clearInterval(tid); clock.className='pill bad mono'; if(dictListening()) caps.dict.stop(); } },1000); };
      const mic=micButton(ans,{big:true,keep:false,onDone:sec=>{ clearInterval(tid); turns[k]={q,text:ans.value.trim(),sec}; }});
      if(mic.tagName==='BUTTON') mic.addEventListener('click',()=>{ if(!dictListening()) startClock(); });
      const nextB=h('button',{class:'primary',onclick:()=>{ clearInterval(tid); if(!ans.value.trim()){ toast('Önce cevap ver.'); return; } turns[k]={q,text:ans.value.trim(),sec:turns[k]?.sec||Math.max(10,45-left)}; k++; step(); }},k<r.questions.length-1?'Sonraki soru':'Bitir ve rapor al');
      box.replaceChildren(h('div',{class:'card pop'},h('div',{class:'row between'},h('span',{class:'eyebrow'},`Soru ${k+1}/${r.questions.length} · ${r.topic}`),clock),k===0?h('p',{class:'small muted'},r.intro):null,h('p',{style:'font-size:1.15rem;font-weight:600'},q),h('div',{class:'row'},speakBtn(q,'Soruyu tekrar dinle')),h('div',{class:'stack',style:'align-items:center'},mic),ans,h('div',{class:'row'},nextB)));
      await speak((k===0?r.intro+' ':'')+q);
    };
    step();
  }
}
function repeatMode(area){
  const base=['I usually take the bus to work.','Could you tell me where the library is?','I was wondering if you could help me with something.','To be honest, I haven’t really thought about it before.','The main reason why I chose this job is the people I work with.','If I had known earlier, I would have done it differently.','Research suggests that regular sleep improves long-term memory.'];
  area.append(h('p',{class:'lead'},'TOEFL “Listen and Repeat”: cümleler giderek uzar. Dinle, aynen tekrar et. Anlaşılmayan kelimeler kırmızı görünür, onları ayrı ayrı çalış.'));
  const holder=h('div',{}); area.append(holder); holder.append(shadowCard(base));
  if(aiAvailable()){ const b=h('button',{onclick:async()=>{ b.disabled=true; try{ const r=await askJSON(`${profile()}\nTOEFL "Listen and Repeat" için 7 İngilizce cümle üret: kampüs veya iş hayatından tek bir senaryo, 5 kelimeden 18 kelimeye giderek uzayan cümleler, doğal ritimli.\nJSON: {"sentences":["7 cümle"]}`,{tier:'quick'}); holder.replaceChildren(shadowCard(r.sentences||[])); }catch(e){ toast(aiErr(e)); } b.disabled=false; }},'Yeni cümleler'); area.append(b); }
}
function cardMode(area){
  const cues=[['Describe a skill you would like to learn.','what it is','why you want to learn it','how you would learn it','and explain how it would change your life'],['Describe a place that impressed you.','where it was','when you went there','what you did there','and explain why it impressed you'],['Describe a decision that changed your life.','what the decision was','when you made it','how you felt','and explain its consequences']];
  let cue=pick(cues); const box=h('div',{class:'card'}); area.append(box);
  const draw=()=>{ const ta=h('textarea',{id:'t-said',placeholder:'Konuştukların burada görünür'}); const clock=h('span',{class:'pill warn mono'},''); let tid=null; const out=h('div',{class:'stack'});
    const run=(sec,label,then)=>{ clearInterval(tid); let s=sec; const tick=()=>{ clock.textContent=`${label} ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; if(s--<=0){ clearInterval(tid); then&&then(); } }; tick(); tid=setInterval(tick,1000); };
    let spokeSec=0;
    box.replaceChildren(h('span',{class:'eyebrow'},'Konuşma kartı'),h('h3',{},cue[0]),h('p',{class:'small'},'Şunlardan bahset: '+cue.slice(1).join(', ')),
      h('p',{class:'small muted'},'1 dakika hazırlan (sadece anahtar kelime not al), sonra 2 dakika durmadan konuş. Takılırsan “Well, let me think…” gibi doldurucular kullan.'),
      h('div',{class:'row'},h('button',{onclick:()=>run(60,'Hazırlık',()=>{ toast('Şimdi konuş!'); run(120,'Konuş'); })},'1 dk hazırlık'),h('button',{onclick:()=>run(120,'Konuş')},'Hemen konuş (2 dk)'),clock),
      h('div',{class:'stack',style:'align-items:center'},micButton(ta,{big:true,onDone:sec=>{ spokeSec+=sec; }})),ta,
      h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ clearInterval(tid); if(wordsIn(ta.value)<20){ toast('En az 20 kelime konuş.'); return; } speakingReport(out,[{text:ta.value,sec:spokeSec}],'Konuşma kartı: '+cue.join(' / '),'card'); }},'Rapor al'),
        h('button',{class:'ghost',onclick:async()=>{ if(!aiAvailable()){ cue=pick(cues.filter(c=>c!==cue)); draw(); return; } try{ const r=await askJSON(`${profile()}\nIELTS Part 2 tarzı bir konuşma kartı üret.\nJSON: {"cue":"Describe ...","points":["...","...","...","and explain ..."]}`,{tier:'quick'}); cue=[r.cue,...(r.points||[])]; draw(); }catch(e){ toast(aiErr(e)); } }},'Başka kart')),out); };
  draw();
}
function tile(v,k){ return h('div',{class:'tile'},h('div',{class:'v'},String(v)),h('div',{class:'k'},k)); }
