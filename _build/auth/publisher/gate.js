// お客様のページの入力画面に足す部品（portal-publisher が __PLACE__ を場所に置き換えて埋め込む）
(()=>{const PL="__PLACE__";let busy=false;
// 入力画面の送信を横取りして API で照合し、返ってきた鍵でページを開く
document.addEventListener("submit",async e=>{const f=e.target;if(!f||f.id!=="gf"||typeof unlock!=="function"||typeof tryPw!=="function")return;
 e.preventDefault();e.stopPropagation();if(busy)return;busy=true;
 const pw=document.getElementById("pw").value,btn=document.getElementById("go"),err=document.getElementById("err");btn.disabled=true;err.textContent="確認しています…";
 try{const r=await fetch("/api/unlock",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({place:PL,password:pw})});const d=await r.json().catch(()=>({}));
  if(d.needRegister){location.href="/#first="+encodeURIComponent(pw);return}
  if(!r.ok)throw new Error(d.message||"パスワードが違います。もう一度入力してください。");
  for(const k of d.keys){try{await unlock(k);busy=false;return tryPw(k,false)}catch(_){}}
  throw new Error("ページの準備中です。1〜2分置いてから、もう一度お試しください。")}
 catch(x){err.textContent=x.message;btn.disabled=false;busy=false}},true);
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
