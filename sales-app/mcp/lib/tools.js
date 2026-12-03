// AI に渡す道具（すべて読み取り）。答えは JSON の文字列で返す
const OPEN = d => !['受注', '失注'].includes(d.rank);
const sum = a => a.reduce((x, y) => x + y, 0);
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 + '%' : null;
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const monOf = iso => addDays(iso, -((new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7));
const norm = s => String(s || '').normalize('NFKC').replace(/株式会社|有限会社|合同会社|一般社団法人|\(株\)|（株）|\s/g, '').toLowerCase();

function whoOf(D, who) {
  if (who === '全員' || who === 'all') return '';
  if (who) return who;
  return D.me.name || '';     // 名前の登録がない人（管理者など）は全員
}
const brief = d => ({ 行: d.id, 社名: d.company, ヨミ: d.yomi, 担当: d.owner + (d.ownerSet || d.owner === '未設定' ? '' : '（推定）'), 商談日: d.date || null, 次回アクション: d.na || null, 次回アクション日: d.due || null, 提案商材: d.product, 受注金額: d.amount || null });

function findDeal(D, args) {
  if (args.row) return D.deals.find(d => d.id === Number(args.row));
  const q = norm(args.company);
  if (!q) return null;
  const hits = D.deals.filter(d => norm(d.company).includes(q));
  return hits.sort((a, b) => (a.date < b.date ? 1 : -1))[0] || null;
}

const TOOLS = [
  {
    name: 'board_info',
    description: 'ログイン中の人（名前・管理者かどうか）、メンバー、データの日付を返す。最初に呼ぶと、担当名の書き方がわかる。',
    inputSchema: { type: 'object', properties: {} },
    run: (D) => ({ ログイン: D.me.email, 名前: D.me.name || '（未登録）', 管理者: D.me.admin, メンバー: D.members, 担当として出てくる名前: [...new Set(D.deals.map(d => d.owner))], 今日: D.today, 案件数: D.deals.length, 進行中: D.deals.filter(OPEN).length }),
  },
  {
    name: 'today_tasks',
    description: '「今日やること」：次回アクション日が今日までの案件（期限切れを含む）、次回アクションが未記入の案件、お礼メールを送っていない商談、担当が決まっていない案件、未対応のお客様の返信。',
    inputSchema: { type: 'object', properties: { who: { type: 'string', description: '担当名（例：金﨑）。省略すると自分。「全員」で全員分' } } },
    run: (D, a) => {
      const w = whoOf(D, a.who), mine = D.deals.filter(d => OPEN(d) && (!w || d.owner === w));
      const due = mine.filter(d => d.na && d.due && d.due <= D.today).sort((x, y) => x.due < y.due ? -1 : 1);
      return {
        対象: w || '全員', 今日: D.today, 注意: (!w && !a.who && !D.me.admin) ? 'ログイン中の人の担当名が登録されていないため全員分を返しています。自分の分だけにするには who に担当名（board_info の「担当として出てくる名前」）を入れてください' : undefined,
        期限が今日まで: due.map(d => Object.assign(brief(d), { 状態: d.due < D.today ? '期限切れ' : '今日' })),
        次回アクション未記入: mine.filter(d => !d.na).map(brief),
        お礼メール未送信: D.deals.filter(d => (!w || d.owner === w) && d.thanks === 'draft').map(brief),
        担当未設定: D.deals.filter(d => OPEN(d) && d.owner === '未設定').map(brief),
        お客様の返信: (D.inbox || []).filter(m => !w || (D.deals.find(d => d.id === m.dealId) || {}).owner === w || m.mine).map(m => ({ 社名: m.company, 受信: m.at, 差出人: m.from, 件名: m.subject, 抜粋: m.snippet, 誰のGmail: m.owner })),
      };
    },
  },
  {
    name: 'search_deals',
    description: '案件（商談議事録の行）を探す。社名の一部・ヨミ・担当で絞れる。何も指定しなければ進行中の案件を新しい順に返す。',
    inputSchema: { type: 'object', properties: {
      query: { type: 'string', description: '社名の一部' },
      yomi: { type: 'string', enum: ['A', 'B', 'C', '長期', 'ネタ', '受注', '失注', '未設定'], description: 'ヨミ' },
      owner: { type: 'string', description: '担当名' },
      include_closed: { type: 'boolean', description: '受注・失注も含める（社名やヨミを指定したときは既定で含む）' },
      overdue_only: { type: 'boolean', description: '次回アクション日が過ぎているものだけ' },
      limit: { type: 'number', description: '最大件数（既定 30・最大 200）' },
    } },
    run: (D, a) => {
      const q = norm(a.query);
      let l = D.deals.filter(d => (!q || norm(d.company).includes(q)) && (!a.yomi || d.rank === a.yomi) && (!a.owner || d.owner === a.owner) && (a.yomi || a.include_closed || (q && a.include_closed !== false) || OPEN(d)) && (!a.overdue_only || (d.due && d.due < D.today)));
      l.sort((x, y) => (x.date < y.date ? 1 : -1));
      const n = Math.min(200, Number(a.limit) || 30);
      return { 件数: l.length, 表示: Math.min(n, l.length), 案件: l.slice(0, n).map(brief) };
    },
  },
  {
    name: 'get_deal',
    description: '案件の詳細：基本情報、商談議事録の本文（長いものは先頭6000字）、キックオフ議事録、ボードでの経緯（ヨミ変更・メール・ドライブの議事録・返信）、未対応の返信、AIの提案。社名（一部でよい）か行番号で指定。',
    inputSchema: { type: 'object', properties: { company: { type: 'string', description: '社名（一部でよい。複数当たるときは商談日の新しい方）' }, row: { type: 'number', description: 'スプシの行番号' } } },
    run: (D, a, ctx) => {
      const d = findDeal(D, a);
      if (!d) return { 見つかりません: a.company || a.row, ヒント: 'search_deals で社名を確かめてください' };
      let c = {}; try { c = JSON.parse(JSON.stringify(ctx.__ctx(d.id, d.company))); } catch (e) {}
      const others = D.deals.filter(x => x.id !== d.id && norm(x.company) === norm(d.company)).map(x => ({ 行: x.id, 商談日: x.date, ヨミ: x.yomi }));
      return Object.assign(brief(d), {
        都道府県: d.pref || null, 社員数: d.size || null, 仕事内容: d.job || null, 理由メモ: d.memo || null, メール: d.email || null, お礼メール: d.thanks,
        商談議事録: c.minutes || null, キックオフ議事録: c.kickoff || null,
        経緯: d.events.map(e => ({ 日付: e.d, 内容: e.t, 詳細: e.s, 出どころ: e.src, リンク: e.url || undefined })),
        完了した次回アクション: d.done,
        未対応の返信: (D.inbox || []).filter(m => m.dealId === d.id).map(m => ({ 受信: m.at, 差出人: m.from, 件名: m.subject, 抜粋: m.snippet })),
        AIの提案: (D.proposals || []).filter(p => p.dealId === d.id).map(p => ({ 提案: p.text, 期限: p.due })),
        同じ会社のほかの行: others.length ? others : undefined,
      });
    },
  },
  {
    name: 'pipeline_summary',
    description: '見込みの全体像：ヨミ別×担当別の件数、受注金額の合計、止まっているA・B（商談から14日以上で次回アクションが期限切れか未記入）。管理者には CS タスクボードの数字（未完了・期限切れなど）も付く。',
    inputSchema: { type: 'object', properties: {} },
    run: (D) => {
      const ranks = ['A', 'B', 'C', '長期', 'ネタ', '未設定', '受注', '失注'], owners = [...new Set(D.deals.map(d => d.owner))];
      const table = owners.map(o => Object.assign({ 担当: o }, Object.fromEntries(ranks.map(r => [r, D.deals.filter(d => d.owner === o && d.rank === r).length]))));
      const days = d => d.date ? Math.round((new Date(D.today) - new Date(d.date)) / 864e5) : null;
      const stalled = D.deals.filter(d => ['A', 'B'].includes(d.rank) && days(d) >= 14 && (!d.na || (d.due && d.due < D.today)));
      const amt = D.deals.filter(d => d.rank === '受注').map(d => Number(String(d.amount).replace(/[^\d]/g, '')) || 0);
      return { 今日: D.today, ヨミ別合計: Object.fromEntries(ranks.map(r => [r, D.deals.filter(d => d.rank === r).length])), 担当別: table, 受注金額の合計: sum(amt), 止まっているAB: stalled.map(d => Object.assign(brief(d), { 商談から日数: days(d) })), CSタスクボード: D.cs || undefined };
    },
  },
  {
    name: 'activity_stats',
    description: '定量（チームの行動量）：架電・通電・通電率・セミナー集客（申込日）・セミナー参加・商談アポ獲得（アポ獲得日）・商談日の件数を、日別・週別（月曜はじまり）・月別で返す。担当者別の内訳つき。',
    inputSchema: { type: 'object', properties: {
      unit: { type: 'string', enum: ['day', 'week', 'month'], description: '日別・週別・月別（既定 week）' },
      periods: { type: 'number', description: 'さかのぼる数（既定：日14・週8・月6）' },
      end: { type: 'string', description: 'この日を含む期間まで（YYYY-MM-DD。既定は今日）' },
    } },
    run: (D, a) => {
      const unit = a.unit || 'week', n = Math.min(60, Number(a.periods) || { day: 14, week: 8, month: 6 }[unit]), end = /^\d{4}-\d{2}-\d{2}$/.test(a.end || '') ? a.end : D.today;
      const keyOf = iso => unit === 'month' ? iso.slice(0, 7) : unit === 'week' ? monOf(iso) : iso;
      const keys = []; let k = keyOf(end);
      for (let i = 0; i < n; i++) { keys.push(k); k = unit === 'month' ? (() => { const [y, m] = k.split('-').map(Number); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); })() : addDays(k, unit === 'week' ? -7 : -1); }
      const days = new Set(); Object.keys(D.act).concat(Object.keys(D.daily), Object.keys(D.apo), Object.keys(D.mdays), D.seminars.map(s => s.at.slice(0, 10))).forEach(x => x && x <= D.today && days.add(x));
      const rows = keys.map(key => {
        const ds = [...days].filter(d => keyOf(d) === key);
        const t = [0, 1, 2].map(i => sum(ds.map(d => sum(Object.values(D.act[d] || {}).map(v => v[i])))));
        const per = {};
        ds.forEach(d => { Object.entries(D.act[d] || {}).forEach(([p, v]) => { const x = per[p] = per[p] || { 架電: 0, 通電: 0, 集客: 0, 商談アポ: 0 }; x.架電 += v[0]; x.通電 += v[1]; x.集客 += v[2]; });
          Object.entries(D.apo[d] || {}).forEach(([p, c]) => { const x = per[p] = per[p] || { 架電: 0, 通電: 0, 集客: 0, 商談アポ: 0 }; x.商談アポ += c; }); });
        return { 期間: unit === 'week' ? key + '〜' + addDays(key, 6) : key, 架電: t[0], 通電: t[1], 通電率: pct(t[1], t[0]), セミナー集客: sum(ds.map(d => sum(Object.values(D.daily[d] || {})))),
          セミナー参加: sum(D.seminars.filter(s => ds.includes(s.at.slice(0, 10))).map(s => s.attend)), 商談アポ獲得: sum(ds.map(d => sum(Object.values(D.apo[d] || {})))), 商談日: sum(ds.map(d => D.mdays[d] || 0)), 担当者別: per };
      });
      return { 単位: { day: '日別', week: '週別（月曜はじまり）', month: '月別' }[unit], 今日: D.today, 出どころ: '架電・通電・集客は「活動入力」、セミナー集客は申込日、参加は開催日、商談アポは「アポ獲得日」、商談日は「商談獲得日」', 期間ごと: rows };
    },
  },
  {
    name: 'seminar_stats',
    description: 'セミナーの申込・参加・不参加・未確認・参加率・商談設定済を、開催回ごと・日別・週別・月別で返す（スプシ「セミナー申込フォーム」の参加希望日ごと）。参加率は開催済みの回だけで計算。',
    inputSchema: { type: 'object', properties: {
      unit: { type: 'string', enum: ['session', 'day', 'week', 'month'], description: '開催回ごと・日別・週別・月別（既定 month）' },
      range: { type: 'string', enum: ['future', 'recent', 'all'], description: 'これから・直近（日30日／週12週／月6か月）・すべて（既定 recent）' },
    } },
    run: (D, a) => {
      const unit = a.unit || 'month', range = a.range || 'recent', T = D.today;
      const keyOf = s => unit === 'month' ? s.at.slice(0, 7) : unit === 'week' ? monOf(s.at.slice(0, 10)) : unit === 'day' ? s.at.slice(0, 10) : s.at;
      const g = {};
      D.seminars.forEach(s => { const k = keyOf(s), x = g[k] = g[k] || { 期間: k, 回数: 0, 申込: 0, 参加: 0, 不参加: 0, 未確認: 0, 商談設定済: 0, pa: 0, pt: 0 };
        x.回数++; x.申込 += s.apps; x.参加 += s.attend; x.不参加 += s.absent; x.未確認 += s.unknown; x.商談設定済 += s.meet; if (s.at.slice(0, 10) < T) { x.pa += s.apps; x.pt += s.attend; } });
      const cur = unit === 'month' ? T.slice(0, 7) : unit === 'week' ? monOf(T) : T;
      const from = unit === 'month' ? addDays(T, -183).slice(0, 7) : unit === 'week' ? addDays(monOf(T), -77) : addDays(T, -30);
      let l = Object.values(g);
      if (range === 'future') l = l.filter(x => x.期間.slice(0, 10) >= (unit === 'month' ? T.slice(0, 7) : unit === 'week' ? monOf(T) : T));
      else if (range === 'recent') l = l.filter(x => x.期間 >= from && x.期間.slice(0, unit === 'month' ? 7 : 10) <= cur);
      l.sort((x, y) => x.期間 < y.期間 ? 1 : -1);
      return { 単位: unit, 範囲: range, 今日: T, 一覧: l.map(x => { const o = Object.assign({}, x, { 参加率: x.pa ? pct(x.pt, x.pa) : null }); if (unit === 'week') o.期間 = x.期間 + '〜' + addDays(x.期間, 6); delete o.pa; delete o.pt; return o; }) };
    },
  },
];
module.exports = { TOOLS };
