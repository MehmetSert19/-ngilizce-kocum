/* ================= listening ================= */
const L_TYPES=[
  {id:'response', name:'Cevabı seç', tag:'TOEFL', desc:'Kısa bir cümle duyarsın, en doğal cevabı seçersin. Günlük konuşma refleksi.'},
  {id:'conversation', name:'Konuşma', tag:'TOEFL', desc:'İki kişilik günlük/kampüs konuşması.'},
  {id:'announcement', name:'Duyuru', tag:'TOEFL', desc:'Okul, iş veya havaalanı duyurusu.'},
  {id:'talk', name:'Akademik ders', tag:'TOEFL', desc:'Bir hocanın kısa ders anlatımı; not alarak dinle.'},
  {id:'podcast', name:'Podcast', tag:'', desc:'Tek konuşmacılı, doğal hızda sohbet tarzı.'},
];
const VOICES=['buttery','airy','glassy','rounded'];
async function speakLines(lines, rate){
  rate=rate||S.settings.ttsRate;
  if(caps.tts){ const spk=[...new Set(lines.map(l=>l.sp||''))]; try{ await caps.tts.speak(lines.map(l=>({text:l.text.slice(0,1900),voice:VOICES[spk.indexOf(l.sp||'')%4],language:'en',rate}))); }catch(e){} return; }
  for(const l of lines){ if(PLAYER.stop) return; await speak(l.text, rate); }
}
const PLAYER={stop:false};
function vListening(main){
  main.append(pageHead('Dinle · anla · yaz · tekrar et','Dinleme','Önce metni görmeden dinle ve cevapla. Sonra cümle cümle tekrar dinle, eksik kelimeleri doldur, dikte et ve gölge konuşma (shadowing) yap.'));
  const area=h('div',{class:'stack'}); main.append(area);
  const home=async()=>{ area.replaceChildren(spinner('Dinlemeler yükleniyor…'));
    const lib=(await pack('listening'))||[]; area.replaceChildren();
    if(lib.length){
      area.append(h('h3',{},'Hazır dinlemeler'),h('p',{class:'small muted'},'İnternet ve anahtar gerekmez. Ses telefonunun İngilizce sesiyle okunur.'));
      L_TYPES.forEach(t=>{ const xs=lib.filter(x=>x.type===t.id); if(!xs.length) return;
        area.append(h('div',{class:'card flat'},h('div',{class:'row between'},h('b',{},t.name),t.tag?h('span',{class:'pill teal'},t.tag):null),h('p',{class:'small muted'},t.desc),
          h('div',{class:'list'},xs.map(x=>h('button',{type:'button',class:'li',style:'text-align:left;width:100%',onclick:()=>{ if(t.id==='response') responseGame(x.items||[]); else player(x,t); }},h('div',{},h('strong',{},x.title),' ',h('span',{class:'small muted'},x.level||'')),icon('play'))))));
      });
    }
    if(!aiAvailable()){ area.append(aiOffNote('Yeni dinleme üretmek yapay zekâ ister.')); appendOutside(); return; }
    area.append(h('h3',{},'Yeni dinleme üret'));
    const lvl=h('select',{id:'l-lvl'},LEVELS.slice(1,5).map(x=>h('option',{selected:x===(S.level||'B1')?true:null},x)));
    const topic=h('input',{type:'text',id:'l-topic',placeholder:'Konu (boş bırakırsan ben seçerim)'});
    area.append(h('div',{class:'grid2'},h('label',{class:'field'},'Seviye',lvl),h('label',{class:'field'},'Konu',topic)));
    area.append(h('div',{class:'hub'},L_TYPES.map(t=>h('button',{type:'button',class:'hubtile',style:'text-align:left;align-items:flex-start;font-weight:400',onclick:()=>gen(t,lvl.value,topic.value.trim())},h('span',{class:'ic'},icon('ear')),h('b',{},t.name),t.tag?h('span',{class:'pill teal'},t.tag):null,h('span',{class:'small muted'},t.desc)))));
    appendOutside();
  };
  const appendOutside=()=>{
    area.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'Uygulama dışında'),h('p',{class:'small'},'Her gün bir 6 Minute English bölümü veya bir TED konuşması dinle; önce altyazısız, sonra İngilizce altyazıyla. Bilmediğin kelimeleri “Kelime › Listeler › Kendi listen”e ekle.'),
      h('div',{class:'row'},h('a',{class:'btn',href:'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',target:'_blank',rel:'noopener'},'BBC 6 Minute English'),h('a',{class:'btn',href:'https://www.ted.com/talks',target:'_blank',rel:'noopener'},'TED Talks'))));
  };
  async function gen(t,lvl,topic){
    area.replaceChildren(spinner('Dinleme hazırlanıyor…'));
    try{
      if(t.id==='response'){
        const r=await askJSON(`${profile()}\nTOEFL "Listen and Choose a Response" alıştırması, seviye ${lvl}. 8 madde: her biri günlük/kampüs hayatından kısa bir cümle veya soru ve 4 olası cevap (yalnızca biri doğal ve uygun; diğerleri kelime tuzağı veya konu dışı).\nJSON: {"items":[{"say":"duyulacak cümle","options":["4 cevap"],"answer":0-3,"why":"Türkçe kısa"}]}`);
        return responseGame(r.items||[]);
      }
      const len={conversation:'200-300',announcement:'120-180',talk:'350-450',podcast:'300-400'}[t.id];
      const r=await askJSON(`${profile()}\nSeviye ${lvl} için bir dinleme metni yaz. Tür: ${t.name} (${t.desc}). Konu: ${topic||'öğrenciyi ilgilendirecek akademik veya günlük bir konu'}. Uzunluk ${len} kelime, doğal konuşma dili (contractions, fillers az miktarda).
JSON: {"title":"..","lines":[{"sp":"konuşmacı adı veya Narrator","text":"tek cümle"}] (HER cümle ayrı satır),
"questions":[5 soru: ana fikir, detay, konuşmacının tutumu/amacı, çıkarım: {"q":"..","options":["4"],"answer":0-3,"why":"Türkçe"}],
"vocab":[6 öğe {"w":"..","pos":"..","tr":"..","s":"metinden cümle, kelime *yıldız* içinde"}]}`);
      player(r,t);
    }catch(e){ area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Türler'),errBox(e,()=>gen(t,lvl,topic))); }
  }
  function responseGame(items){
    let k=0,score=0; const box=h('div',{class:'stack'}); area.replaceChildren(h('button',{class:'ghost',onclick:home},'← Türler'),box);
    const step=()=>{ if(k>=items.length){ addXP(score*3); markDone('input'); box.replaceChildren(h('div',{class:'card pop'},h('h2',{},`${score}/${items.length}`),h('p',{},'Kısa cevaplarda kulağın hızlandıkça konuşmada da daha hızlı tepki verirsin.'),h('button',{class:'primary',onclick:home},'Başka dinleme'))); return; }
      const it=items[k]; const shown=h('details',{},h('summary',{class:'small muted'},'Cümleyi yazılı göster'),h('p',{},it.say)); const nextB=h('button',{class:'primary',hidden:true,onclick:()=>{k++;step();}},'Sonraki');
      box.replaceChildren(h('div',{class:'card pop'},h('div',{class:'row between'},h('span',{class:'eyebrow mono'},`${k+1}/${items.length}`),h('span',{class:'pill gold'},score+' doğru')),
        h('div',{class:'row'},h('button',{class:'primary big',onclick:()=>speak(it.say)},icon('play'),'Dinle'),h('button',{onclick:()=>speak(it.say,0.75)},icon('turtle'),'Yavaş')),
        h('p',{class:'small muted'},'En uygun cevap hangisi?'),mcq(it,ok=>{ if(ok)score++; shown.open=true; nextB.hidden=false; }),shown,nextB)); speak(it.say); };
    step();
  }
  function player(r,t){
    const lines=(r.lines||[]).filter(l=>l&&l.text);
    area.replaceChildren(h('button',{class:'ghost',onclick:()=>{PLAYER.stop=true;stopSpeak();home();}},'← Türler'),h('div',{class:'row'},h('span',{class:'pill teal'},t.name)),h('h2',{},r.title||''));
    const rate=h('select',{id:'l-rate','aria-label':'Hız'},[['0.75','Yavaş'],['0.9','Biraz yavaş'],['1','Doğal'],['1.1','Hızlı']].map(([v,tx])=>h('option',{value:v,selected:String(S.settings.ttsRate)===v?true:null},tx)));
    rate.onchange=()=>{ S.settings.ttsRate=Number(rate.value); save(); };
    let cur=0; const curEl=h('span',{class:'mono small'});
    const playAll=async()=>{ PLAYER.stop=false; await speakLines(lines,Number(rate.value)); };
    const playOne=async i=>{ cur=Math.max(0,Math.min(lines.length-1,i)); curEl.textContent=`Cümle ${cur+1}/${lines.length}`; PLAYER.stop=false; await speakLines([lines[cur]],Number(rate.value)); };
    area.append(h('div',{class:'card'},h('p',{class:'small muted'},t.id==='talk'?'Not alarak dinle: ana fikir, örnekler, tanımlar. İki kez dinleyebilirsin.':'Önce soruları oku, sonra dinle. En fazla iki kez dinle.'),
      h('div',{class:'row'},h('button',{class:'primary big',onclick:playAll},icon('play'),'Hepsini dinle'),h('button',{onclick:()=>{PLAYER.stop=true;stopSpeak();}},icon('stop'),'Durdur'),rate),
      h('div',{class:'row'},h('button',{onclick:()=>playOne(cur-1)},'◀ Önceki cümle'),h('button',{onclick:()=>playOne(cur)},'↻ Bu cümle'),h('button',{onclick:()=>playOne(cur+1)},'Sonraki cümle ▶'),curEl)));
    curEl.textContent=`Cümle 1/${lines.length}`;
    // questions
    const qs=r.questions||[]; let ans=0, cor=0; const sc=h('div',{});
    area.append(h('h3',{},'Sorular'));
    qs.forEach((q,i)=>area.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},`Soru ${i+1}`),h('p',{},q.q),mcq(q,ok=>{ ans++; if(ok)cor++; if(ans===qs.length){ addXP(cor*3); markDone('input'); sc.replaceChildren(h('p',{class:'note '+(cor/qs.length>=0.7?'good':'warn')},`Doğru: ${cor}/${qs.length}. Şimdi transkripti aç ve kaçırdığın yerleri cümle cümle dinle.`)); } }))));
    area.append(sc);
    // transcript with per-sentence play
    area.append(h('details',{class:'card flat'},h('summary',{},'Transkript (soruları cevapladıktan sonra)'),h('div',{class:'stack',style:'margin-top:10px'},lines.map((l,i)=>h('div',{class:'row',style:'align-items:flex-start;flex-wrap:nowrap'},h('button',{class:'ghost','aria-label':'Bu cümleyi dinle',onclick:()=>playOne(i)},icon('vol')),h('div',{style:'min-width:0'},h('p',{},l.sp&&l.sp!=='Narrator'?h('strong',{},l.sp+': '):null,l.text),l.tr?h('p',{class:'small muted',lang:'tr'},l.tr):null))))));
    // gap fill
    area.append(gapFill(lines,playOne));
    // dictation
    const pickD=lines.filter(l=>wordsIn(l.text)>=7&&wordsIn(l.text)<=20); const dl=pickD[Math.floor(pickD.length/2)]||lines[0];
    if(dl){ const di=h('input',{type:'text',id:'l-dict',autocomplete:'off',spellcheck:'false',placeholder:'Duyduğunu aynen yaz'}); const res=h('div',{});
      area.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'Dikte'),h('p',{class:'small muted'},'Kulağını kelime sınırlarına ve küçük kelimelere (a, the, of, have) alıştırır.'),h('div',{class:'row'},speakBtn(dl.text,'Cümleyi dinle'),speakBtn(dl.text,'Yavaş',0.7)),di,h('div',{class:'row'},h('button',{onclick:()=>{ const c=compareWords(dl.text,di.value); res.replaceChildren(c.el); if(c.pct>=90) addXP(5); }},'Karşılaştır')),res)); }
    // vocab
    const vl=r.vocab||[]; if(vl.length) area.append(h('div',{class:'card flat'},h('span',{class:'eyebrow'},'Duyduğun kelimeler'),h('div',{class:'list'},vl.map(v=>h('div',{class:'li'},h('div',{},h('strong',{},v.w),' ',h('span',{class:'small'},v.tr)),speakBtn(v.w,'')))),h('div',{class:'row'},h('button',{class:'primary',onclick:e=>{ const n=addWordsToDeck(vl); toast(n?`${n} kelime eklendi`:'Zaten destende'); e.target.disabled=true; }},'Hepsini desteme ekle'))));
    area.append(shadowCard(lines.map(l=>l.text).filter(s=>wordsIn(s)>=5&&wordsIn(s)<=22).slice(0,8)));
  }
  home();
}
function gapFill(lines,playOne){
  const box=h('details',{class:'card flat'},h('summary',{},'Boşluk doldurarak dinle'));
  const inputs=[]; const stopw=new Set('the a an and or but of to in on at for with is are was were be been it this that he she they we you i his her their our my your as by from not have has had do does did will would can could'.split(' '));
  const body=h('div',{class:'stack',style:'margin-top:10px'});
  lines.slice(0,10).forEach((l,i)=>{ const p=h('p',{style:'line-height:2.2'}); let c=0; l.text.split(/\s+/).forEach((w,j)=>{ const core=w.replace(/[^A-Za-z'-]/g,''); if(core.length>3&&!stopw.has(core.toLowerCase())&&c<2&&j%3===1){ c++; const inp=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'eksik kelime',style:`width:${core.length+2}ch;min-height:30px;padding:2px 4px;display:inline-block`}); inp.dataset.a=core.toLowerCase(); inputs.push(inp); p.append(w.slice(0,w.indexOf(core)),inp,w.slice(w.indexOf(core)+core.length),' '); } else p.append(w+' '); });
    body.append(h('div',{class:'row',style:'align-items:flex-start;flex-wrap:nowrap'},h('button',{class:'ghost','aria-label':'Dinle',onclick:()=>playOne(i)},icon('vol')),p)); });
  const res=h('p',{});
  body.append(h('div',{class:'row'},h('button',{class:'primary',onclick:()=>{ let ok=0; inputs.forEach(i=>{ const g=i.value.trim().toLowerCase()===i.dataset.a; i.style.borderColor=g?'var(--good)':'var(--bad)'; if(g) ok++; else i.title=i.dataset.a; }); res.textContent=`${ok}/${inputs.length} doğru.`; addXP(ok); }},'Kontrol et'),h('button',{onclick:()=>inputs.forEach(i=>i.value=i.dataset.a)},'Cevapları göster')),res);
  box.append(body); return box;
}
function shadowCard(sentences){
  const c=h('div',{class:'card'},h('span',{class:'eyebrow'},'Gölge konuşma (shadowing)'),h('p',{class:'small muted'},'Cümleyi dinle, hemen aynı ritim ve tonlamayla sesli tekrar et. Mikrofonla söylersen hangi kelimelerin anlaşılmadığını görürsün: onlar telaffuzunu çalışman gereken kelimeler.'));
  if(!sentences.length){ c.append(h('p',{class:'muted'},'Uygun cümle yok.')); return c; }
  let k=0; const body=h('div',{class:'stack'}); c.append(body);
  const draw=()=>{ const s=sentences[k]; const said=h('textarea',{id:'sh-'+k,style:'min-height:60px',placeholder:'Söylediğin burada görünür (veya yaz)'}); const res=h('div',{});
    body.replaceChildren(h('p',{class:'mono tiny muted'},`${k+1} / ${sentences.length}`),h('p',{style:'font-size:1.08rem'},s),
      h('div',{class:'row'},speakBtn(s,'Dinle'),speakBtn(s,'Yavaş',0.75),micButton(said,{keep:false,onDone:()=>{ const r=compareWords(s,said.value); res.replaceChildren(r.el); if(r.pct>=85) addXP(3); }})),said,
      h('div',{class:'row'},h('button',{onclick:()=>{ const r=compareWords(s,said.value); res.replaceChildren(r.el); }},'Karşılaştır'),h('button',{class:'ghost',disabled:k===0?true:null,onclick:()=>{k--;draw();}},'← Önceki'),h('button',{class:'ghost',onclick:()=>{ k=(k+1)%sentences.length; draw(); }},'Sonraki →')),res); };
  draw(); return c;
}
