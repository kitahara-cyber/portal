// 入口の画面で共通に使う部品
window.PA = {
  async api(name, body) {
    let r, d;
    try { r = await fetch('/api/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); d = await r.json(); }
    catch (_) { throw new Error('通信できませんでした。時間を置いてもう一度お試しください。'); }
    if (!r.ok) { const e = new Error(d.message || 'エラーが起きました。'); e.code = d.error; throw e; }
    return d;
  },
  // 鍵をこのタブに入れて、専用ページを開く
  open(d) { try { sessionStorage.setItem(d.k, d.keys[0]); sessionStorage.setItem('portal-keys', JSON.stringify(d.keys)); localStorage.setItem('pp-registered', '1') } catch (_) {} location.href = '/' + d.p; },
  show(id) { document.querySelectorAll('[data-view]').forEach(v => { v.hidden = v.dataset.view !== id }); const f = document.querySelector('[data-view="' + id + '"] input'); if (f) f.focus(); },
  // フォームの送信を受け、送信中はボタンを止めてエラーを欄に出す
  form(id, fn) {
    const f = document.getElementById(id), btn = f.querySelector('button[type="submit"]'), err = f.querySelector('.err');
    f.addEventListener('submit', async e => {
      e.preventDefault(); btn.disabled = true; err.textContent = '確認しています…';
      try { await fn(Object.fromEntries(new FormData(f)), f); err.textContent = ''; }
      catch (x) { err.textContent = x.message; }
      btn.disabled = false;
    });
  },
  same(v) { if (v.newPassword !== v.confirm) throw new Error('新しいパスワードが、確認用の入力と一致しません。'); },
};
