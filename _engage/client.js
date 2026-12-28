/* NightFrame account engagement candidate. Mount only after backend acceptance. */
(()=>{'use strict';
const m=document.querySelector('[data-nf-engage]');if(!m)return;
const API=m.dataset.api,CLIENT=m.dataset.googleClient,id=m.dataset.page,group=m.dataset.group;
if(!API?.startsWith('https://')||!CLIENT?.endsWith('.apps.googleusercontent.com'))return;
const en=document.documentElement.lang==='en',t=(zh,eng)=>en?eng:zh;
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const btn=(text)=>{const b=el('button',text);b.type='button';return b};
let token='',state=null,busy=false,signinLoaded=false;
const row=el('div');row.className='nf-engage-row';const like=btn(t('♡ 按讚','♡ Like')),follow=btn(t('＋ 訂閱','＋ Follow')),bell=btn(t('🔕 更新提醒','🔕 Update alerts')),sign=btn(t('使用 Google 登入','Sign in with Google')),logout=btn(t('登出','Sign out')),remove=btn(t('清除全站互動紀錄','Delete all site interactions'));logout.hidden=true;remove.hidden=true;
const loginBox=el('div'),status=el('p');status.setAttribute('role','status');
const count=el('p',t('正在讀取讚數…','Loading likes…'));count.setAttribute('aria-live','polite');
const note=el('p',t('閱讀與遊玩不需登入。按讚及訂閱以 Google 帳號去重，可取消；計算的是帳號數，不等於獨立真人數。Google 登入憑證僅於當頁短暫用於核對，不保存姓名或電子郵件。資料庫保存去識別帳號鍵與互動狀態。你可再次點擊已按讚或已訂閱，隨時單獨取消；「清除全站互動紀錄」則刪除這個 Google 帳號在全站的所有讚、訂閱及提醒紀錄，不會刪除另行送出的回饋表單。站內更新清單不等同背景推播；真正通知尚未啟用。','Reading and playing do not require sign-in. Likes and follows are per Google account, reversible; counts are not unique humans. The Google credential is used transiently on this page to verify identity; names and email addresses are not stored. We store pseudonymous keys and interaction state. Click Liked or Following again to undo it individually at any time. Delete all site interactions removes all likes, follows and alert records for this Google account across the site, but does not delete separately submitted feedback forms. The on-site list is not background push; notifications are not yet enabled.'));
const privacy=el('a',t('隱私告知','Privacy notice'));privacy.href='/nightframe-fiction/games/privacy/';note.append(document.createTextNode(' '),privacy);
const details=el('details'),summary=el('summary',t('訂閱與更新清單','Follows and updates')),list=el('ul'),prefs=el('div');details.append(summary,prefs,list);
const GROUPS={novel:[t('小說館','Fiction'),'/nightframe-fiction/','#published-chapters a','/nightframe-fiction/no-sound-at-berth/',/^(prologue|\d{2})\/$/],shiyu:[t('拾隅','Shiyu'),'/nightframe-fiction/ai-notes/','aside.index nav a','/nightframe-fiction/ai-notes/',/^\d{3}\/$/],muse:[t('小黑','Muse notes'),'/nightframe-muse-notes/','aside .idx-item a','/nightframe-muse-notes/',/^\d{3}\/$/],games:[t('遊戲館','Games'),'/nightframe-fiction/games/','a[href]','/nightframe-fiction/',/^(merge-towers|games\/(?:merge-towers-continue|puppy-pop|dragon-snack|animal-bonk|animal-match))\/$/]};
row.append(like,follow,sign,logout);m.replaceChildren(el('h2',t('支持這個作品','Support this work')),count,row,loginBox,status,note,details,remove);
async function request(path,method='GET',data){const headers={};if(token)headers.Authorization='Bearer '+token;if(data)headers['Content-Type']='application/json';const r=await fetch(new URL(path,API),{method,headers,body:data?JSON.stringify(data):undefined,credentials:'omit',cache:'no-store'});if(!r.ok){if(r.status===401){token='';state=null;render()}throw Error(String(r.status))}return r.json()}
const idq='?content='+encodeURIComponent(id);
function render(){const on=!!state;sign.hidden=on;logout.hidden=!on;remove.hidden=!on;for(const b of [like,follow,bell,remove])b.disabled=busy;
like.setAttribute('aria-pressed',String(!!state?.liked));like.textContent=state?.liked?t('♥ 已按讚（取消）','♥ Liked (undo)'):t('♡ 按讚','♡ Like');
const subscribed=group==='all'?Object.keys(GROUPS).every(x=>state?.follows.includes(x)):state?.follows.includes(group);follow.setAttribute('aria-pressed',String(!!subscribed));follow.textContent=subscribed?t('✓ 已訂閱（取消）','✓ Following (undo)'):t('＋ 訂閱','＋ Follow');bell.setAttribute('aria-pressed',String(!!state?.bell));bell.textContent=state?.bell?t('🔔 更新提醒：開','🔔 Updates on'):t('🔕 更新提醒：關','🔕 Updates off');
if(state)count.textContent=t('按讚帳號數：','Likes (accounts): ')+state.count;
prefs.replaceChildren();for(const [k,g] of Object.entries(GROUPS)){const label=el('label'),input=el('input');input.type='checkbox';input.checked=!!state?.follows.includes(k);input.disabled=busy;input.addEventListener('change',()=>act(async()=>{await request('/v1/follow','PUT',{section:k,enabled:input.checked})}));label.append(input,document.createTextNode(' '+g[0]));prefs.append(label)}}
async function sync(){state=await request('/v1/state'+idq);render();if(state.bell||details.open)updates()}
async function act(fn){if(!state){login();return}if(busy)return;busy=true;render();try{await fn();await sync();status.textContent=t('已更新','Updated')}catch{status.textContent=t('操作未確認，請重新登入或稍後重試。','Not confirmed. Sign in again or retry.')}finally{busy=false;render()}}
function login(){
 if(signinLoaded)return;signinLoaded=true;
 function show(){
  google.accounts.id.initialize({client_id:CLIENT,auto_select:false,callback:async response=>{
   token=response.credential;
   try{await sync();loginBox.replaceChildren();signinLoaded=false;status.textContent=t('登入成功','Signed in')}
   catch{token='';state=null;status.textContent=t('無法驗證登入','Sign-in could not be verified');signinLoaded=false;render()}
  }});
  loginBox.replaceChildren();google.accounts.id.renderButton(loginBox,{type:'standard',theme:'outline',size:'large'});
  status.textContent=t('請使用下方 Google 按鈕登入。','Use the Google button below.')
 }
 if(window.google?.accounts?.id){show();return}
 const script=el('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=show;
 script.onerror=()=>{signinLoaded=false;status.textContent=t('無法載入 Google 登入','Could not load Google sign-in')};document.head.append(script)
}
sign.addEventListener('click',login);logout.addEventListener('click',()=>{token='';state=null;google.accounts.id.disableAutoSelect();loginBox.replaceChildren();render();list.replaceChildren();status.textContent=t('已登出此頁','Signed out on this page')});
like.addEventListener('click',()=>act(()=>request('/v1/like'+idq,'PUT',{enabled:!state.liked})));
follow.addEventListener('click',()=>act(async()=>{let ks=group==='all'?Object.keys(GROUPS):[group];let enabled=!ks.every(k=>state.follows.includes(k));for(const k of ks)await request('/v1/follow','PUT',{section:k,enabled})}));
bell.addEventListener('click',()=>act(()=>request('/v1/bell','PUT',{enabled:!state.bell})));
remove.addEventListener('click',()=>{if(confirm(t('刪除這個帳號在本站的所有按讚、訂閱、提醒？','Delete all likes, follows and alerts for this account?')))act(()=>request('/v1/account','DELETE'))});
async function updates(){list.replaceChildren();if(!state)return;for(const k of state.follows){const g=GROUPS[k];if(!g)continue;try{const r=await fetch(g[1],{credentials:'omit',cache:'no-cache'});if(!r.ok)throw Error();const doc=new DOMParser().parseFromString(await r.text(),'text/html'),seen=new Set();for(const a of doc.querySelectorAll(g[2])){const u=new URL(a.getAttribute('href'),location.origin+g[1]);if(u.origin!==location.origin||u.hash||u.search||!u.pathname.startsWith(g[3])||!g[4].test(u.pathname.slice(g[3].length))||seen.has(u.pathname))continue;seen.add(u.pathname);const clean=a.cloneNode(true);clean.querySelectorAll('.resource-tag').forEach(x=>x.remove());const named=k==='games'?a.closest('article')?.querySelector('h2,h3')?.textContent?.trim():null;const li=el('li'),link=el('a',g[0]+' · '+(named?named+' · ':'')+clean.textContent.trim());link.href=u.pathname;li.append(link);list.append(li)}}catch{list.append(el('li',g[0]+' · '+t('暫時無法讀取','Could not load')))}}}
details.addEventListener('toggle',()=>{if(details.open)updates()});render();request('/v1/count'+idq).then(data=>{if(!state)count.textContent=t('按讚帳號數：','Likes (accounts): ')+data.count}).catch(()=>{count.textContent=t('讚數暫時無法讀取','Likes unavailable')});
})();

