(()=>{const r=document.documentElement;const b=document.querySelector('[data-theme-toggle]');const dark=matchMedia('(prefers-color-scheme: dark)');let saved;try{saved=localStorage.getItem('nf-theme')}catch{};const set=t=>{r.dataset.theme=t;b.setAttribute('aria-pressed',String(t==='dark'));b.textContent=t==='dark'?'☀':'☾'};set(saved==='light'||saved==='dark'?saved:(document.body.classList.contains('novel-landing')||dark.matches)?'dark':'light');b.addEventListener('click',()=>{const t=r.dataset.theme==='dark'?'light':'dark';set(t);try{localStorage.setItem('nf-theme',t)}catch{}});})();
/* Compact mobile article index. Keep the existing desktop and no-JS index. */
(()=>{const layout=document.querySelector('.layout');if(!layout)return;
const aside=layout.querySelector(':scope > aside.index'),main=layout.querySelector(':scope > main'),hero=main?.querySelector('.hero');
const source=aside?.querySelector('nav ul');if(!source||!hero)return;
const details=document.createElement('details');details.className='mobile-article-index';
const summary=document.createElement('summary');summary.textContent='文章快速索引（'+source.querySelectorAll('li').length+' 篇）';
const nav=document.createElement('nav');nav.setAttribute('aria-label','手機文章快速索引');
const list=source.cloneNode(true);list.removeAttribute('id');list.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));nav.append(list);details.append(summary,nav);
hero.after(details);layout.dataset.mobileIndexReady='true';
})();
