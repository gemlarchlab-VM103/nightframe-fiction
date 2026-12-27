/* NightFrame install prompt; no storage writes, caching, telemetry or game logic. */
(() => {
  'use strict';
  let pending=null;
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
  const button=()=>document.querySelector('[data-nf-install]');
  const status=()=>document.querySelector('[data-nf-install-status]');
  function setStatus(message){const el=status();if(el)el.textContent=message;}
  function installed(){const b=button();if(b)b.hidden=true;setStatus('已在獨立視窗開啟 / Opened as a web app');}
  window.addEventListener('beforeinstallprompt', ev=>{ev.preventDefault();pending=ev;setStatus('可使用瀏覽器安裝 / Ready to install');});
  window.addEventListener('appinstalled',()=>{pending=null;installed();});
  window.addEventListener('DOMContentLoaded',()=>{
    const b=button(),hint=document.querySelector('[data-nf-install-hint]');
    if(standalone()){
      /* On older home-screen implementations that launch the install page itself, route straight to the game. */
      const target=document.body.dataset.nfStandaloneStart;
      if(target){location.replace(target);return;}
      installed();return;
    }
    if(!b)return;
    b.addEventListener('click',async()=>{
      if(!pending){if(hint){hint.hidden=false;b.setAttribute('aria-expanded','true');}return;}
      const prompt=pending;pending=null;
      try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted'){installed();}else{setStatus('未安裝，可稍後再試 / Not installed');}}
      catch{if(hint){hint.hidden=false;b.setAttribute('aria-expanded','true');}}
    });
  });
})();
