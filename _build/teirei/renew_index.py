"""継続提案資料の一覧ページを作る（12/3 北原さん「纏めてあるとよい」）
使い方: python3 _build/teirei/renew_index.py <社内ポータルのパスワード>
・renew/<SIS>/<定例日>/index.html をすべて開き、会社・定例日・満了月・段階・担当・実績・条件の記入状況を集めて、
  renew/index.html（社内ポータルと同じパスワード）に一覧として置く。資料を作った・作り直したあとに毎回実行する。"""
import sys, os, re, json, html, glob, subprocess, tempfile, datetime
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
sys.path.insert(0, H); import pcrypt
pw = sys.argv[1]; rows = []
for f in sorted(glob.glob(os.path.join(R, 'renew', '*', '*', 'index.html'))):
    sis, day = f.split(os.sep)[-3:-1]
    raw = open(f, encoding='utf8').read()
    try: b = pcrypt.open_page(raw, pw)[0]
    except Exception: print('開けません', sis, day); continue
    m = re.search(r'<textarea id="renew-src" hidden>(.*?)</textarea>', b, re.S)
    J = json.loads(html.unescape(m.group(1))) if m else {}
    F = J.get('facts') or {}; S = J.get('story') or {}; PL = S.get('plan') if isinstance(S.get('plan'), dict) else {}
    name = re.sub(r'\s*様.*$', '', (re.search(r'<h1>([^<]*)', raw) or [0, ''])[1]).strip()
    d = re.search(r'担当ディレクター ([^<]*)</b>', b); res = re.search(r'<span>実績<b>([^<]*)</b>', b); made = re.search(r'<span>作成<b>(\d+)年(\d+)月(\d+)日', b)
    need = [('name', 'プラン'), ('price', '料金'), ('discount', '割引・特典'), ('term', '契約期間'), ('renew', '更新の条件')]
    miss = [lb for k, lb in need if not PL.get(k)]
    rows.append(dict(sis=sis, day=f'{day[:4]}-{day[4:6]}-{day[6:]}', name=name, dir=(d.group(1).strip() if d else ''), stage=F.get('stage') or '',
                     end=(F.get('end') or '')[:7], fee=F.get('fee') or 0, res=(res.group(1) if res else ''), miss=miss,
                     made=(f'{int(made.group(2))}/{int(made.group(3))}' if made else ''), url=f'{sis}/{day}/'))
rows.sort(key=lambda r: r['day'], reverse=True)
DATA = json.dumps(rows, ensure_ascii=False).replace('</', '<\\/')
page = '''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>継続提案資料 一覧</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=IBM+Plex+Mono:wght@400;600&display=swap">
<style>:root{--bg:#f4f2ec;--card:#fbfaf6;--ink:#15171b;--mute:#6b6f76;--line:#dcd8cc;--accent:#d9481f;--accent-ink:#b23a17;--soft:#fbe7de;--ok:#1f7a55}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 "Noto Sans JP",system-ui,sans-serif}
.w{max-width:1080px;margin:0 auto;padding:28px max(16px,env(safe-area-inset-right,0px)) 60px max(16px,env(safe-area-inset-left,0px))}
header p{margin:0;font:600 12px "IBM Plex Mono",monospace;color:var(--accent-ink);letter-spacing:.08em}h1{margin:2px 0 4px;font-size:clamp(24px,4vw,34px);font-weight:900;line-height:1.3}header small{color:var(--mute)}
.kp{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 8px}.kp div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 18px;min-width:120px}.kp span{display:block;font-size:12px;color:var(--mute)}.kp b{font-size:26px;font-weight:900}
.flt{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 6px;align-items:center;font-size:13px;color:var(--mute)}.flt button{font:inherit;font-weight:700;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 14px;cursor:pointer}.flt button[aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
h2{font-size:17px;margin:26px 0 8px;display:flex;gap:8px;align-items:baseline}h2 small{font-weight:400;font-size:13px;color:var(--mute)}
.ls{display:grid;gap:8px}.r{display:grid;grid-template-columns:104px minmax(0,1.6fr) minmax(0,1fr) minmax(0,1.3fr) auto;gap:6px 16px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;text-decoration:none;color:inherit}
.r:hover{border-color:var(--accent)}.r:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.d b{display:block;font:600 18px "IBM Plex Mono",monospace;line-height:1.2}.d small{font-size:12px;color:var(--mute)}.d .soon{color:var(--accent-ink);font-weight:700}
.n b{display:block;font-size:16px;line-height:1.4}.n small,.c small{font-size:12.5px;color:var(--mute)}
.tg{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:1px 10px;background:var(--soft);color:var(--accent-ink);margin-right:6px}.tg.m{background:var(--ink);color:var(--bg)}
.c b{font-size:13.5px}.c .ok{color:var(--ok)}.c .ng{color:var(--accent-ink)}.go{font-weight:700;font-size:13px;color:var(--accent-ink);white-space:nowrap}
.past .r{opacity:.78}.emp{color:var(--mute);font-size:14px;padding:8px 2px}
@media (max-width:760px){.r{grid-template-columns:minmax(0,1fr) auto}.d{grid-column:1/-1;display:flex;gap:10px;align-items:baseline}.d b{font-size:16px}.s,.c{grid-column:1/-1}}
</style></head><body><div class="w"><header><p>INTERNAL ／ 社外秘</p><h1>継続提案資料 一覧</h1><small>満了の前月・満了月の定例に向けて自動で作った下書きです。定例の5営業日前に作られ、#チーム北見 に通知されます。お客様のポータルには入りません。</small></header>
<div class="kp" id="kp"></div><div class="flt" id="flt" role="group" aria-label="担当で絞る"><span>担当：</span></div>
<h2>これからの定例 <small id="c1"></small></h2><div class="ls" id="up"></div><h2>終わった定例 <small id="c2"></small></h2><div class="ls past" id="past"></div>
<p class="emp" style="margin-top:24px">最終更新：__NOW__</p></div>
<script>const D=__DATA__;const W="日月火水木金土";const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const t0=new Date();t0.setHours(0,0,0,0);let cur="";
function row(r){const d=new Date(r.day+"T00:00:00"),n=Math.round((d-t0)/864e5);const when=n===0?"今日":n>0?`あと${n}日`:`${-n}日前`;
return `<a class="r" href="${r.url}"><div class="d"><b>${d.getMonth()+1}/${d.getDate()}（${W[d.getDay()]}）</b><small class="${n>=0&&n<=3?"soon":""}">${when}</small></div>
<div class="n"><b>${esc(r.name)}</b><small>SIS ${esc(r.sis)}・担当 ${esc(r.dir||"—")}・作成 ${esc(r.made)}</small></div>
<div class="s"><span class="tg${r.stage==="満了月"?" m":""}">${r.stage==="満了月"?"満了月":"満了の前月"}</span><small>${r.end?r.end.replace("-","年")+"月満了":""}</small></div>
<div class="c">${r.miss.length?`<b class="ng">条件の未記入 ${r.miss.length}つ</b><br><small>${esc(r.miss.join("・"))}</small>`:`<b class="ok">条件は記入済み</b>`}<br><small>${esc(r.res)}</small></div><span class="go">開く →</span></a>`}
function draw(){const L=D.filter(r=>!cur||r.dir===cur);const up=L.filter(r=>new Date(r.day+"T00:00:00")>=t0).sort((a,b)=>a.day<b.day?-1:1),pa=L.filter(r=>new Date(r.day+"T00:00:00")<t0);
document.getElementById("up").innerHTML=up.map(row).join("")||'<p class="emp">これからの定例に向けた資料は、いまはありません。</p>';document.getElementById("past").innerHTML=pa.map(row).join("")||'<p class="emp">ありません。</p>';
document.getElementById("c1").textContent=up.length+"件";document.getElementById("c2").textContent=pa.length+"件";
document.getElementById("kp").innerHTML=`<div><span>これからの定例</span><b>${up.length}</b></div><div><span>うち条件が未記入</span><b>${up.filter(r=>r.miss.length).length}</b></div><div><span>これまでに作った資料</span><b>${L.length}</b></div>`}
const F=document.getElementById("flt");["",...new Set(D.map(r=>r.dir).filter(Boolean))].forEach(n=>{const b=document.createElement("button");b.type="button";b.textContent=n||"全員";b.setAttribute("aria-pressed",String(n===cur));b.onclick=()=>{cur=n;[...F.querySelectorAll("button")].forEach(x=>x.setAttribute("aria-pressed",String(x===b)));draw()};F.appendChild(b)});draw();</script></body></html>'''
page = page.replace('__DATA__', DATA).replace('__NOW__', datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y/%m/%d %H:%M'))
d = tempfile.mkdtemp(); open(f'{d}/i.html', 'w', encoding='utf8').write(page)
out = os.path.join(R, 'renew', 'index.html')
r = subprocess.run(['python3', f'{H}/lock.py', f'{d}/i.html', out, '--password', pw, '--title', '継続提案資料 一覧', '--eyebrow', 'INTERNAL ／ 社外秘', '--standalone', '--gzip', '--storage-key', 'cs-pw'], capture_output=True, text=True)
print((r.stdout or r.stderr).strip(), '|', len(rows), '件')
if len(sys.argv) > 2: open(sys.argv[2], 'w', encoding='utf8').write(page)   # 確認用の平文（リポジトリには置かない）
