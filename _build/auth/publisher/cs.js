// 社内ポータル（cs-internal/）に足す部品（portal-publisher が埋め込む）
// ・「顧客ポータル」の一覧で、パスワードを表示しない
// ・場所（c/5502/ など）を押すと、パスワードの入力なしでお客様のページを開く（代理ログイン）
// ・「コピー」は、未登録なら初回登録用のURL、登録済みならログイン画面のURLをコピーする
// ・「メール登録」で、お客様のメールアドレスを組織にひも付ける（お客様はログイン画面でそのメールアドレスを入れるだけで登録を始められる）
(()=>{const PLACE=/^(c\/\d+\/|acronet\/|aiclick\/)$/,PATH=/^\/(c\/\d+\/|acronet\/|aiclick\/)(.*)$/,PWLIKE=/^[A-Za-z0-9][\w.\-]{5,40}$/;
const pwOf=new WeakMap(),placeOf=new WeakMap();let reg=null,inv=new Map();
const label=pl=>reg&&reg.has(pl)?"登録済み":inv.has(pl)?"メール登録済み（"+inv.get(pl)+"）":"未登録";
const paint=()=>document.querySelectorAll("[data-pp-state]").forEach(b=>{b.textContent=label(b.dataset.ppState)});
const csPw=()=>{try{return sessionStorage.getItem(SK)}catch(_){return null}};
const leafText=el=>el.children.length===0?(el.textContent||"").trim():"";
async function loadReg(){if(reg||!csPw())return;reg=new Set();try{const r=await fetch("/api/ops",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:csPw()})});if(r.ok){const d=await r.json();for(const a of d.accounts)reg.add(a.place);for(const a of d.invited||[])inv.set(a.place,a.email)}}catch(_){}
 paint()}
async function go(place,rest,hash,pw){const plain="/"+place+(rest||"")+(hash||"");try{if(!csPw())return plain;
 const r=await fetch("/api/proxy",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:csPw(),place,candidates:pw?[pw]:[]})});const d=await r.json();
 return d.ticket?"/"+place+(rest||"")+"#proxy="+d.ticket:plain}catch(_){return plain}}
const openTab=(place,rest,hash,pw)=>{const w=window.open0("about:blank");go(place,rest,hash,pw).then(u=>{if(w)w.location.href=u;else location.href=u})};
// 一覧の1行を整える: 場所の札を見つけ、同じ行のパスワードの札を隠す
function scan(){for(const el of document.querySelectorAll("#app *")){if(el.dataset.pp||!PLACE.test(leafText(el)))continue;el.dataset.pp="1";const place=leafText(el);
  let row=el.parentElement;for(let i=0;i<3&&row&&!row.querySelector("button");i++)row=row.parentElement;row=row||el.parentElement;
  let pw="";for(const x of row.querySelectorAll("*")){const t=leafText(x);if(x===el||!t||PLACE.test(t)||!PWLIKE.test(t)||x.tagName==="BUTTON")continue;if(x.className!==el.className)continue;
   pw=t;x.dataset.ppState=place;x.textContent=reg?label(place):"…";break}
  pwOf.set(el,pw);placeOf.set(row,{place,pw});
  el.style.cursor="pointer";el.style.textDecoration="underline";el.title="パスワードなしでお客様のページを開く";el.setAttribute("role","link");el.tabIndex=0;
  for(const b of row.querySelectorAll("button"))if(leafText(b)==="コピー"){placeOf.set(b,{place,pw});
   if(pw){const m=b.cloneNode(false);m.textContent="メール登録";m.dataset.ppInvite=place;m.style.marginLeft="6px";pwOf.set(m,pw);b.after(m)}}}
 if(document.querySelector("[data-pp]"))loadReg()}
document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
 const chip=t.closest("[data-pp]");
 if(chip){e.preventDefault();e.stopPropagation();openTab(leafText(chip),"","",pwOf.get(chip));return}
 const ib=t.closest("[data-pp-invite]");
 if(ib){e.preventDefault();e.stopPropagation();invite(ib.dataset.ppInvite,pwOf.get(ib),ib);return}
 const btn=t.closest("button");const info=btn&&placeOf.get(btn);
 if(info){e.preventDefault();e.stopPropagation();const registered=reg&&reg.has(info.place);
  const text=registered||!info.pw?"インサイトセールス ポータル（ログイン）\n"+location.origin+"/":"インサイトセールス ポータル（初回のご登録）\n"+location.origin+"/#first="+encodeURIComponent(info.pw);
  navigator.clipboard.writeText(text).then(()=>{const o=btn.textContent;btn.textContent="コピーしました";setTimeout(()=>{btn.textContent=o},1500)});return}
 // ふつうのリンクでお客様のページへ行くときも代理ログインにする
 const a=t.closest("a[href]");if(a&&e.button===0){const m=parse(a.getAttribute("href"));if(m){e.preventDefault();e.stopPropagation();
  if(a.target==="_blank"||e.metaKey||e.ctrlKey)openTab(m.place,m.rest,m.hash);else go(m.place,m.rest,m.hash).then(u=>{location.href=u})}}},true);
function parse(h){try{const u=new URL(h,location.href);let p=u.pathname;if(/github\.io$/.test(u.hostname))p=p.replace(/^\/portal/,"");else if(u.origin!==location.origin)return null;const m=PATH.exec(p);return m?{place:m[1],rest:m[2]+u.search,hash:u.hash}:null}catch(_){return null}}
window.open0=window.open.bind(window);
window.open=function(u,...rest){const m=u&&parse(String(u));if(!m)return window.open0(u,...rest);const w=window.open0("about:blank",...rest);go(m.place,m.rest,m.hash).then(x=>{if(w)w.location.href=x;else location.href=x});return w};
// 設定シートに無いテスト用のポータルを、一覧のすぐ上に出す（一覧そのものはシートから作られるので行を足せない）
const TESTS=[{place:"c/9999/",name:"郷テスト"}];
function tests(){if(document.getElementById("pp-tests"))return;let head=null;for(const el of document.querySelectorAll("#app *"))if(leafText(el).startsWith("URL／パスワード")){head=el;break}if(!head)return;
 const table=head.closest("table")||head.parentElement.parentElement||head.parentElement;const box=document.createElement("div");box.id="pp-tests";box.style.cssText="margin:12px 0;padding:12px 16px;border:1px dashed currentColor;border-radius:12px;font-size:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;opacity:.9";
 for(const t of TESTS){const n=document.createElement("b");n.textContent="テスト用："+t.name;const c=document.createElement("span");c.textContent=t.place;const st=document.createElement("span");st.dataset.ppState=t.place;st.textContent=reg?label(t.place):"…";
  const mk=(txt,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=txt;b.style.cssText="font:inherit;font-size:13px;padding:4px 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer";b.addEventListener("click",e=>{e.stopPropagation();fn(b)});return b};
  box.append(n,c,st,mk("開く",()=>openTab(t.place,"","","")),mk("メール登録",b=>invite(t.place,"",b)))}
 table.before(box);loadReg()}
function invite(place,pw,ib){if(reg&&reg.has(place)){ib.textContent="登録済みです";return}
 const email=window.prompt("お客様のメールアドレスを入力してください。\nお客様は、ログイン画面でこのメールアドレスを入れるとパスワードを設定できます。",inv.get(place)||"");if(!email)return;
 fetch("/api/invite",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:csPw(),place,email,candidates:pw?[pw]:[]})}).then(async r=>{const d=await r.json().catch(()=>({}));if(r.ok){inv.set(place,d.email);paint();ib.textContent="登録しました"}else ib.textContent=d.message||"登録できませんでした";setTimeout(()=>{ib.textContent="メール登録"},4000)})}
new MutationObserver(()=>{clearTimeout(scan.t);scan.t=setTimeout(()=>{scan();tests()},150)}).observe(document.documentElement,{childList:true,subtree:true});scan();tests();
})();
