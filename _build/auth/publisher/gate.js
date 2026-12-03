// お客様のページの入力画面に足す部品（portal-publisher が __PLACE__ を場所に置き換えて埋め込む）
(()=>{const PL="__PLACE__";let busy=false;
// 入力画面の送信を横取りして API で照合し、返ってきた鍵でページを開く
document.addEventListener("submit",async e=>{const f=e.target;if(!f||f.id!=="gf"||typeof unlock!=="function"||typeof tryPw!=="function")return;
 e.preventDefault();e.stopPropagation();if(busy)return;busy=true;
 const pw=document.getElementById("pw").value,btn=document.getElementById("go"),err=document.getElementById("err");btn.disabled=true;err.textContent="確認しています…";
 try{const em=(document.getElementById("pp-email")||{}).value||"";
  // メールアドレスがあれば ID とパスワードで照合する。空なら場所とパスワードで照合する（社内の確認用）
  const r=await fetch(em?"/api/login":"/api/unlock",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(em?{email:em,password:pw}:{place:PL,password:pw})});const d=await r.json().catch(()=>({}));
  if(d.needRegister){location.href="/#first="+encodeURIComponent(pw);return}
  if(!r.ok)throw new Error(d.message||"パスワードが違います。もう一度入力してください。");
  if(d.p!==PL)throw new Error("IDかパスワードが正しくありません。");
  for(const k of d.keys){try{await unlock(k);busy=false;return tryPw(k,false)}catch(_){}}
  throw new Error("ページの準備中です。1〜2分置いてから、もう一度お試しください。")}
 catch(x){err.textContent=x.message;btn.disabled=false;busy=false}},true);
// 入力画面を「ID（メールアドレス）とパスワード」の形に直す（ページに焼き込まれた画面はパスワードだけなので）
(()=>{const f=document.getElementById("gf"),lab=f&&f.querySelector('label[for="pw"]');if(!f||!lab||document.getElementById("pp-email"))return;
 const p=f.querySelector("p");if(p)p.textContent="ご登録のメールアドレスとパスワードを入力してください。";
 const l=document.createElement("label");l.htmlFor="pp-email";l.textContent="ID（メールアドレス）";
 const i=document.createElement("input");i.id="pp-email";i.type="text";i.inputMode="email";i.autocomplete="username";
 i.style.cssText="font:inherit;font-size:15px;padding:11px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;width:100%;box-sizing:border-box";
 lab.before(l,i);const pw=document.getElementById("pw");if(pw)pw.autocomplete="current-password";f.setAttribute("autocomplete","on");
 const go=document.getElementById("go");if(go)go.textContent="ログイン";
 const n=document.createElement("p");n.style.cssText="font-size:13px;line-height:2";
 const a=(h,t)=>{const x=document.createElement("a");x.href=h;x.textContent=t;x.style.cssText="color:inherit;display:block";return x};
 n.append(a("/","はじめての方（パスワードの設定）はこちら"),a("/reset/","パスワードの再設定はこちら"));f.append(n);i.focus()})();
(async()=>{try{const own=sessionStorage.getItem(SK);
 // 社内ポータルからの代理ログイン（URL の #proxy=券 を鍵に替える）
 const pm=location.hash.match(/proxy=([\w-]+)/);if(pm){history.replaceState(null,"",location.pathname+location.search);
  const r=await fetch("/api/ticket",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({ticket:pm[1]})});
  if(r.ok){const d=await r.json();sessionStorage.setItem("portal-keys",JSON.stringify(d.keys))}}
 // ログイン直後は鍵が複数あることがある（公開の反映待ち）。ページ自身が試さない方の鍵をここで試す
 for(const k of JSON.parse(sessionStorage.getItem("portal-keys")||"[]")){if(k===own)continue;try{await unlock(k);if(document.getElementById("gate"))tryPw(k,true);return}catch(_){}}
 // 社内ポータルに入っているタブ（その中の「開く」の枠も同じ）なら、社内ポータルのパスワードで鍵をもらう
 const cs=sessionStorage.getItem("cs-pw");if(!cs)return;await new Promise(r=>setTimeout(r,1500));if(!document.getElementById("gate"))return;
 const r=await fetch("/api/unlock",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({place:PL,password:cs})});if(!r.ok)return;const d=await r.json();
 for(const k of d.keys||[]){try{await unlock(k);if(document.getElementById("gate"))tryPw(k,true);return}catch(_){}}}catch(_){}})();
})();
