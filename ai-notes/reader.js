(() => {
  'use strict';
  const article = document.querySelector('article[aria-label="文章正文"]');
  const hero = document.querySelector('main .hero');
  if (!article || !hero || document.querySelector('.article-reader')) return;
  const panel=document.createElement('section');
  panel.className='article-reader';
  panel.setAttribute('aria-label','文章朗讀器');
  panel.innerHTML='<div class="reader-title"><strong>聆聽本文</strong><span>使用裝置語音</span></div><div class="reader-controls"><button class="reader-start" type="button">▶ 朗讀本文</button><button class="reader-pause" type="button" disabled>暫停</button><button class="reader-stop" type="button" disabled>停止</button><label>語速 <select class="reader-rate" aria-label="朗讀語速"><option value="0.8">0.8×</option><option value="1" selected>1.0×</option><option value="1.2">1.2×</option><option value="1.5">1.5×</option></select></label></div><p class="reader-status" role="status" aria-live="polite">按下朗讀即可開始，不會自動播放。</p><p class="reader-hint">聲音由讀者的瀏覽器與裝置提供；只朗讀正文，不包含導覽或下載範本。</p>';
  hero.insertAdjacentElement('afterend',panel);
  const start=panel.querySelector('.reader-start'), pause=panel.querySelector('.reader-pause'), stop=panel.querySelector('.reader-stop'), rate=panel.querySelector('.reader-rate'), status=panel.querySelector('.reader-status');
  const synth=window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    start.disabled=true; rate.disabled=true;
    status.textContent='此瀏覽器不支援內建朗讀，仍可閱讀本文。';return;
  }
  // Narrow scope: actual article paragraphs only, no navigation, download template or hidden content.
  const pieces=[];
  for (const p of article.querySelectorAll('p,h2,h3,blockquote,li')) {
    if (p.closest('[hidden],pre,code,nav,.resource') || (p.matches('blockquote') && p.querySelector('p,li'))) continue;
    const raw=p.textContent.replace(/\s+/gu,' ').trim();
    if(!raw)continue;
    // Keep segments short so long text and pause/resume work reliably.
    const sentences=raw.match(/[^。！？；!?;]+[。！？；!?;]*|[。！？；!?;]+/gu)||[raw];
    let buf='';
    for(const sentence of sentences){
      for(let offset=0;offset<sentence.length;offset+=160){
        const part=sentence.slice(offset,offset+160);
        if(buf.length+part.length>160&&buf){pieces.push(buf);buf='';}
        buf+=part;
      }
    }
    if(buf.trim())pieces.push(buf);
  }
  if (!pieces.length) {start.disabled=true;rate.disabled=true;status.textContent='找不到可朗讀的正文。';return;}
  let generation=0, cursor=0, state='idle', utterance=null, selectedVoice=null;
  const getChineseVoice=()=>{
    const voices=synth.getVoices().filter(v=>/^zh(?:-|_|$)/i.test(v.lang));
    const tw=v=>/^zh[-_]tw/i.test(v.lang);
    return voices.find(v=>tw(v)&&v.localService)||voices.find(v=>tw(v))||voices.find(v=>v.localService)||voices[0]||null;
  };
  function controls(mode,msg) {
    state=mode;
    start.disabled=mode==='playing'||mode==='paused';
    pause.disabled=mode==='idle';stop.disabled=mode==='idle';
    pause.textContent=mode==='paused'?'繼續':'暫停';
    status.textContent=msg;
  }
  function finish(msg) {
    generation++;utterance=null;cursor=0;synth.cancel();controls('idle',msg);
  }
  function speakNext(token) {
    if(token!==generation||state!=='playing')return;
    if(cursor>=pieces.length){finish('本文已朗讀完畢。');return;}
    const u=new SpeechSynthesisUtterance(pieces[cursor]);utterance=u;
    u.lang=selectedVoice?.lang||'zh-TW';if(selectedVoice)u.voice=selectedVoice;
    u.rate=Number(rate.value)||1;
    u.onstart=()=>{if(token===generation&&state==='playing')status.textContent='朗讀中 '+(cursor+1)+'／'+pieces.length;};
    u.onend=()=>{if(token!==generation)return;utterance=null;cursor++;if(state==='playing')speakNext(token);};
    u.onerror=e=>{if(token!==generation)return;finish('朗讀未能繼續。請確認裝置已啟用中文語音，或換用支援朗讀的瀏覽器。');};
    try{synth.speak(u);}catch{finish('無法啟動朗讀，請確認裝置語音設定。');}
  }
  start.addEventListener('click',()=>{
    if(state!=='idle')return;
    selectedVoice=getChineseVoice();
    generation++;synth.cancel();if(synth.paused)synth.resume();
    cursor=0;controls('playing','準備朗讀…');speakNext(generation);
  });
  pause.addEventListener('click',()=>{
    if(state==='playing'){
      // Native pause can be inconsistent across devices; stop at this short segment and resume it explicitly.
      generation++;utterance=null;synth.cancel();controls('paused','已暫停；繼續會從目前小段開頭讀起。');
    }else if(state==='paused'){
      generation++;if(synth.paused)synth.resume();controls('playing','繼續朗讀…');speakNext(generation);
    }
  });
  stop.addEventListener('click',()=>finish('已停止。重新朗讀會從本文開頭開始。'));
  window.addEventListener('pagehide',()=>{generation++;synth.cancel();},{once:true});
})();
