(()=>{'use strict';
const script=document.currentScript;if(!script)return;
const panels=[...document.querySelectorAll('[data-nf-source]')];
const endpoint=new URL('comments.json',script.src);
if(endpoint.origin!==location.origin)return;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
fetch(endpoint,{credentials:'omit',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
 if(data.version!==1||!Array.isArray(data.comments))throw Error();
 for(const box of panels){
  const list=box.querySelector('.nf-feedback-list'),status=box.querySelector('.nf-feedback-status');
  if(!list||!status)continue;
  const entries=data.comments.filter(c=>c&&c.status==='approved'&&c.consent===true&&c.source===box.dataset.nfSource&&typeof c.text==='string'&&c.text.trim()).slice(-100);
  for(const c of entries){
   const li=document.createElement('li'), author=document.createElement('strong'),date=document.createElement('small'),body=document.createElement('p');
   author.textContent=str(c.author,40)||'匿名讀者'; date.textContent=/^\d{4}-\d{2}-\d{2}$/.test(c.date||'')?' · '+c.date:'';
   body.textContent=str(c.text,4000); li.append(author,date,body);
   if(typeof c.reply==='string'&&c.reply.trim()){const p=document.createElement('p');p.textContent='作者回覆：'+str(c.reply,4000);li.append(p);}
   list.append(li);
  }
  status.textContent=entries.length?'已公開留言（'+entries.length+' 則）':'目前尚無公開留言，歡迎分享你的第一則心得。';
 }
}).catch(()=>{for(const box of panels){const status=box.querySelector('.nf-feedback-status');if(status)status.textContent='目前無法載入公開留言；仍可透過表單留下回饋。';}});
})();