/* NightFrame account engagement candidate. Mount only after backend acceptance. */
(()=>{'use strict';
const m=document.querySelector('[data-nf-engage]');if(!m)return;
const API=m.dataset.api,CLIENT=m.dataset.googleClient,id=m.dataset.page,group=m.dataset.group;
if(!API?.startsWith('https://')||!CLIENT?.endsWith('.apps.googleusercontent.com'))return;
const pushEnabled=m.dataset.pushEnabled==='true';
const en=document.documentElement.lang==='en',t=(zh,eng)=>en?eng:zh;
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const btn=(text)=>{const b=el('button',text);b.type='button';return b};
let token='',state=null,busy=false,signinLoaded=false;
const row=el('div');row.className='nf-engage-row';const like=btn(t('♡ 按讚','♡ Like')),follow=btn(t('＋ 訂閱','＋ Follow')),bell=btn(t('🔕 更新提醒','🔕 Update alerts')),sign=btn(t('使用 Google 登入','Sign in with Google')),logout=btn(t('登出','Sign out')),remove=btn(t('清除全站互動紀錄','Delete all site interactions'));logout.hidden=true;remove.hidden=true;
const loginBox=el('div'),status=el('p');status.setAttribute('role','status');
const count=el('p',t('正在讀取讚數…','Loading likes…'));count.setAttribute('aria-live','polite');
const note=el('p',t('閱讀與遊玩不需登入。按讚及訂閱以 Google 帳號去重，可取消；計算的是帳號數，不等於獨立真人數。Google 登入憑證僅於當頁短暫用於核對，不保存姓名或電子郵件。資料庫保存去識別帳號鍵與互動狀態，可取消或清除。站內更新清單不等同背景推播；真正通知尚未啟用。','Reading and playing do not require sign-in. Likes and follows are per Google account, reversible; counts are not unique humans. The Google credential is used transiently on this page to verify identity; names and email addresses are not stored. Pseudonymous keys and interactions can be deleted. The on-site list is not background push; notifications are not yet enabled.'));
if(pushEnabled)note.textContent=t('閱讀與遊玩不需登入。按讚及訂閱以 Google 帳號去重，可取消；計算的是帳號數，不等於獨立真人數。Google 憑證只在當頁核對，不保存姓名或電子郵件。背景通知須由你主動開啟帳號偏好與此裝置通知；登出此頁不代表已取消裝置通知。','Reading and playing require no sign-in. Likes and follows are per Google account, reversible; counts are not unique humans. Credentials are transient; names and email addresses are not stored. Notifications require both account preference and device opt-in. Signing out of this page does not unregister a device.');
const privacy=el('a',t('隱私告知','Privacy notice'));privacy.href='/nightframe-fiction/games/privacy/';note.append(document.createTextNode(' '),privacy);
const details=el('details'),summary=el('summary',t('訂閱與更新清單','Follows and updates')),list=el('ul'),prefs=el('div');details.append(summary,prefs,list);
const GROUPS={novel:[t('小說館','Fiction'),'/nightframe-fiction/','#published-chapters a','/nightframe-fiction/no-sound-at-berth/',/^(prologue|\d{2})\/$/],shiyu:[t('拾隅','Shiyu'),'/nightframe-fiction/ai-notes/','aside.index nav a','/nightframe-fiction/ai-notes/',/^\d{3}\/$/],muse:[t('小黑','Muse notes'),'/nightframe-muse-notes/','aside .idx-item a','/nightframe-muse-notes/',/^\d{3}\/$/],games:[t('遊戲館','Games'),'/nightframe-fiction/games/','a[href]','/nightframe-fiction/',/^(merge-towers|games\/(?:merge-towers-continue|puppy-pop|dragon-snack|animal-bonk|animal-match))\/$/]};
row.append(like,follow);if(pushEnabled)row.append(bell);row.append(sign,logout);m.replaceChildren(el('h2',t('支持這個作品','Support this work')),count,row,loginBox,status,note,details,remove);
async function request(path,method='GET',data){const headers={};if(token)headers.Authorization='Bearer '+token;if(data)headers['Content-Type']='application/json';const r=await fetch(new URL(path,API),{method,headers,body:data?JSON.stringify(data):undefined,credentials:'omit',cache:'no-store'});if(!r.ok){if(r.status===401){token='';state=null;render()}throw Error(String(r.status))}return r.json()}
const idq='?content='+encodeURIComponent(id);

const scope=location.pathname.startsWith('/nightframe-muse-notes/')?'/nightframe-muse-notes/':'/nightframe-fiction/';
const pushPanel=el('div'),pref=btn(''),pushOn=btn(t('啟用此裝置通知','Enable notifications on this device')),pushOff=btn(t('取消此裝置通知','Disable notifications on this device')),pushTest=btn(t('發送一則測試通知','Send one test notification')),pushHint=el('p');
pushHint.setAttribute('role','status');pushPanel.append(el('h3',t('小鈴鐺通知設定','Notification settings')),pref,pushOn,pushOff,pushTest,pushHint);
if(pushEnabled)details.append(pushPanel);
let publicKey='',deviceOK=false,reg=null,deviceBusy=false;
const supported=!!(window.isSecureContext&&'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window);
function updatePush(){
 if(!pushEnabled)return;
 pref.disabled=!state||busy||deviceBusy;pref.setAttribute('aria-pressed',String(!!state?.bell));pref.textContent=state?.bell?t('帳號通知：已開（點擊關閉）','Account preference: ON (turn off)'):t('帳號通知：已關（點擊開啟）','Account preference: OFF (turn on)');
 pushOn.disabled=!state||!supported||!publicKey||deviceOK||busy||deviceBusy;
 pushOff.disabled=!state||!supported||!deviceOK||busy||deviceBusy;
 pushTest.disabled=!state||!supported||!deviceOK||busy||deviceBusy;
 pushHint.textContent=!state?t('先登入 Google 帳號。','Sign in with Google first.'):!supported?t('這個裝置尚不支援瀏覽器通知。iOS 可能需要先加入主畫面。','This device does not support browser alerts. iOS may require home-screen installation.'):!publicKey?t('通知服務尚未確認可用。','Notification service is not confirmed available.'):deviceOK?t('此裝置已登記，請使用測試通知確認收訊。','This device is registered; test delivery to confirm.'):t('此裝置尚未登記。請主動點擊「啟用此裝置通知」。','This device is not registered. Click Enable notifications explicitly.');
}
function exactRegistration(r){return !!r&&r.scope===new URL(scope,location.origin).href&&(!r.active||r.active.scriptURL===new URL(scope+'push-sw.js',location.origin).href)&&(!r.waiting||r.waiting.scriptURL===new URL(scope+'push-sw.js',location.origin).href)&&(!r.installing||r.installing.scriptURL===new URL(scope+'push-sw.js',location.origin).href)}
async function pushPrepare(){
 if(!pushEnabled||!supported||!state)return;const oldToken=token;
 try{const k=await request('/v1/push/key');if(token!==oldToken)return;const candidate=await navigator.serviceWorker.getRegistration(scope);if(token!==oldToken)return;if(candidate&&!exactRegistration(candidate))throw Error('scope conflict');const sub=candidate&&await candidate.pushManager.getSubscription();const linked=!!(sub&&(await request('/v1/push/status','PUT',{endpoint:sub.endpoint})).subscribed);if(token!==oldToken)return;publicKey=k.publicKey;reg=candidate||null;deviceOK=linked}catch{if(token===oldToken){publicKey='';deviceOK=false}}updatePush()
}
function keyBytes(x){return Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
pref.addEventListener('click',()=>{if(pushEnabled)act(()=>request('/v1/bell','PUT',{enabled:!state.bell}))});
async function deviceAction(fn){if(!pushEnabled||!state||deviceBusy||busy)return;deviceBusy=true;updatePush();try{await fn()}finally{deviceBusy=false;updatePush()}}
pushOn.addEventListener('click',()=>deviceAction(async()=>{if(!publicKey||!supported)return;let created=false,sub;const oldToken=token;try{
 if(await Notification.requestPermission()!=='granted')throw Error('denied');if(token!==oldToken)throw Error('signed out');
 const existing=await navigator.serviceWorker.getRegistration(scope);if(existing&&!exactRegistration(existing))throw Error('scope conflict');
 reg=existing||await navigator.serviceWorker.register(scope+'push-sw.js',{scope});
 if(!exactRegistration(reg))throw Error('scope conflict');const ready=await navigator.serviceWorker.ready;if(!exactRegistration(ready))throw Error('scope conflict');reg=ready;
 sub=await reg.pushManager.getSubscription();if(!sub){sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(publicKey)});created=true}
 if(token!==oldToken)throw Error('signed out');await request('/v1/push/subscribe','PUT',{endpoint:sub.endpoint,scope});deviceOK=true;status.textContent=t('此裝置通知已登記；帳號通知偏好仍需另行開啟。','Device registered. Turn on account notifications separately.');
 }catch{if(created&&sub&&!deviceOK)try{await sub.unsubscribe()}catch{}status.textContent=t('裝置通知未完整確認；請檢查裝置權限或稍後重試。','Device notification not confirmed. Check permission or retry.')} }));
pushOff.addEventListener('click',()=>deviceAction(async()=>{try{const sub=reg&&await reg.pushManager.getSubscription();if(sub){await request('/v1/push/unsubscribe','PUT',{endpoint:sub.endpoint});await sub.unsubscribe()}deviceOK=false;status.textContent=t('此裝置通知已取消','Device notifications disabled')}catch{status.textContent=t('取消未確認，請重試','Unsubscribe not confirmed')}}));
pushTest.addEventListener('click',()=>deviceAction(async()=>{try{const sub=reg&&await reg.pushManager.getSubscription();if(!sub)throw Error();await request('/v1/push/test','PUT',{endpoint:sub.endpoint});status.textContent=t('已交給推送服務，不代表裝置已收到。','Accepted by push service; delivery not guaranteed.')}catch{status.textContent=t('測試未接受或一小時內已測試','Test rejected or recently used')}}));

function render(){const on=!!state;sign.hidden=on;logout.hidden=!on;remove.hidden=!on;for(const b of [like,follow,bell,remove])b.disabled=busy;
like.setAttribute('aria-pressed',String(!!state?.liked));like.textContent=state?.liked?t('♥ 已按讚（取消）','♥ Liked (undo)'):t('♡ 按讚','♡ Like');
const subscribed=group==='all'?Object.keys(GROUPS).every(x=>state?.follows.includes(x)):state?.follows.includes(group);follow.setAttribute('aria-pressed',String(!!subscribed));follow.textContent=subscribed?t('✓ 已訂閱（取消）','✓ Following (undo)'):t('＋ 訂閱','＋ Follow');bell.setAttribute('aria-expanded',String(!!details.open));bell.textContent=state?.bell&&deviceOK?t('🔔 通知設定（已登記）','🔔 Notification settings (registered)'):t('🔔 通知設定','🔔 Notification settings');updatePush();
if(state)count.textContent=t('按讚帳號數：','Likes (accounts): ')+state.count;
prefs.replaceChildren();for(const [k,g] of Object.entries(GROUPS)){const label=el('label'),input=el('input');input.type='checkbox';input.checked=!!state?.follows.includes(k);input.disabled=busy;input.addEventListener('change',()=>act(async()=>{await request('/v1/follow','PUT',{section:k,enabled:input.checked})}));label.append(input,document.createTextNode(' '+g[0]));prefs.append(label)}}
async function sync(){state=await request('/v1/state'+idq);render();if(state.bell||details.open)updates();if(pushEnabled)await pushPrepare()}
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
sign.addEventListener('click',login);logout.addEventListener('click',()=>{token='';state=null;publicKey='';deviceOK=false;google.accounts.id.disableAutoSelect();loginBox.replaceChildren();render();list.replaceChildren();status.textContent=t('已登出此頁','Signed out on this page')});
like.addEventListener('click',()=>act(()=>request('/v1/like'+idq,'PUT',{enabled:!state.liked})));
follow.addEventListener('click',()=>act(async()=>{let ks=group==='all'?Object.keys(GROUPS):[group];let enabled=!ks.every(k=>state.follows.includes(k));for(const k of ks)await request('/v1/follow','PUT',{section:k,enabled})}));
bell.addEventListener('click',()=>{if(!pushEnabled)return;details.open=true;bell.setAttribute('aria-expanded','true');if(!state)login();else pushPrepare()});
remove.addEventListener('click',()=>{if(confirm(t('刪除這個帳號在本站的所有按讚、訂閱、提醒？','Delete all likes, follows and alerts for this account?')))act(()=>request('/v1/account','DELETE'))});
async function updates(){list.replaceChildren();if(!state)return;for(const k of state.follows){const g=GROUPS[k];if(!g)continue;try{const r=await fetch(g[1],{credentials:'omit',cache:'no-cache'});if(!r.ok)throw Error();const doc=new DOMParser().parseFromString(await r.text(),'text/html'),seen=new Set();for(const a of doc.querySelectorAll(g[2])){const u=new URL(a.getAttribute('href'),location.origin+g[1]);if(u.origin!==location.origin||u.hash||u.search||!u.pathname.startsWith(g[3])||!g[4].test(u.pathname.slice(g[3].length))||seen.has(u.pathname))continue;seen.add(u.pathname);const clean=a.cloneNode(true);clean.querySelectorAll('.resource-tag').forEach(x=>x.remove());const named=k==='games'?a.closest('article')?.querySelector('h2,h3')?.textContent?.trim():null;const li=el('li'),link=el('a',g[0]+' · '+(named?named+' · ':'')+clean.textContent.trim());link.href=u.pathname;li.append(link);list.append(li)}}catch{list.append(el('li',g[0]+' · '+t('暫時無法讀取','Could not load')))}}}
details.addEventListener('toggle',()=>{bell.setAttribute('aria-expanded',String(details.open));if(details.open)updates()});render();request('/v1/count'+idq).then(data=>{if(!state)count.textContent=t('按讚帳號數：','Likes (accounts): ')+data.count}).catch(()=>{count.textContent=t('讚數暫時無法讀取','Likes unavailable')});
})();

