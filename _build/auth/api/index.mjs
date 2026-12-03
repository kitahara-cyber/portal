// ポータルの認証 API（Lambda 関数 URL。Amplify の /api/<*> から中継される）
// 入口: enter(ご案内したパスワード) / signup・confirm(初回登録。メールアドレスの確認つき) / login / unlock(各ページの入力画面)
//       change(変更) / forgot・reset(再設定) / ops(運営の一覧)
import crypto from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, UpdateCommand, DeleteCommand, ScanCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';

const { TABLE, BUCKET, PUBLISHER, SITE_URL, MAIL_FROM, MAIL_REPLY_TO } = process.env;
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const s3 = new S3Client({}), ses = new SESv2Client({}), lam = new LambdaClient({});

const now = () => Math.floor(Date.now() / 1000);
const iso = () => new Date().toISOString();
const rid = pw => crypto.pbkdf2Sync(pw, 'lightup-portal-route-v1', 150000, 16, 'sha256').toString('hex');
const isCustomer = p => /^c\/\d+\/$/.test(p) || p === 'acronet/' || p === 'aiclick/';
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 };
const hashPw = pw => { const s = crypto.randomBytes(16); return `s1$${s.toString('base64')}$${crypto.scryptSync(pw, s, 32, SCRYPT).toString('base64')}`; };
const checkPw = (pw, h) => { const [, s, v] = String(h || 's1$AAAAAAAAAAAAAAAAAAAAAA==$').split('$'); const a = crypto.scryptSync(pw, Buffer.from(s, 'base64'), 32, SCRYPT), b = Buffer.from(v || '', 'base64'); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const newKey = () => crypto.randomBytes(24).toString('base64url');
const normEmail = e => String(e || '').trim().toLowerCase();
const okEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const pwProblem = pw => typeof pw !== 'string' || pw.length < 10 || pw.length > 128 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw);

class Fail extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const BAD = new Fail(401, 'bad', 'IDかパスワードが正しくありません。');
const PW_RULE = new Fail(400, 'pw_rule', '新しいパスワードは、英字と数字を両方含む10文字以上で決めてください。');

let routeCache = { at: 0, map: {} };
async function routes() {
  if (Date.now() - routeCache.at < 60000) return routeCache.map;
  const r = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: 'routes.json' }));
  routeCache = { at: Date.now(), map: JSON.parse(await r.Body.transformToString()) };
  return routeCache.map;
}

// 10分あたりの回数で止める（総当たりの対策）
async function limit(bucket, max) {
  const w = Math.floor(now() / 600);
  const r = await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `RL#${bucket}#${w}` }, UpdateExpression: 'ADD n :one SET #t = if_not_exists(#t, :ttl)', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':one': 1, ':ttl': now() + 1800 }, ReturnValues: 'UPDATED_NEW' }));
  if (r.Attributes.n > max) throw new Fail(429, 'busy', '試行回数が上限を超えました。10分ほど置いてからもう一度お試しください。');
}
// 失敗した回だけを数える上限。相手＋IP で 10 回、相手全体で 50 回（他人が回数を使い切って締め出すのを防ぐ）
const failKeys = (id, ip) => { const w = Math.floor(now() / 600); return [[`RL#fail#${id}#${ip}#${w}`, 10], [`RL#fail#${id}#${w}`, 50]]; };
async function guard(id, ip) {
  for (const [pk, max] of failKeys(id, ip)) { const r = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk } }))).Item; if (r && r.n >= max) throw new Fail(429, 'busy', '試行回数が上限を超えました。10分ほど置いてからもう一度お試しください。'); }
}
const failed = (id, ip) => Promise.all(failKeys(id, ip).map(([pk]) => db.send(new UpdateCommand({ TableName: TABLE, Key: { pk }, UpdateExpression: 'ADD n :one SET #t = if_not_exists(#t, :ttl)', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':one': 1, ':ttl': now() + 1800 } }))));
const getAcc = async place => (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `ACC#${place}` } }))).Item;
async function accByEmail(email) {
  const e = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `EMAIL#${email}` } }))).Item;
  return e ? getAcc(e.place) : undefined;
}
// いま公開中の鍵を先頭に、反映待ちの新しい鍵を後ろに返す（反映には1〜2分かかる）
// メール登録の記録(PRE#)があれば、そこにあるページの鍵を使う（鍵だけの控えは持たない）
const savedKey = async place => (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `PRE#${place}` } }))).Item?.origKey;
const keysOf = a => [...new Set([a.liveKey ?? a.origKey, a.pageKey, ...(a.prevKey && now() - (a.liveAt || 0) < 600 ? [a.prevKey] : [])])];
const opened = a => ({ p: a.place, k: a.sk, keys: keysOf(a) });
const publish = () => lam.send(new InvokeCommand({ FunctionName: PUBLISHER, InvocationType: 'Event', Payload: Buffer.from('{"reason":"account"}') }));
const touch = place => db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `ACC#${place}` }, UpdateExpression: 'SET lastLoginAt = :t', ExpressionAttributeValues: { ':t': iso() } }));

// パスワードを入れ替え、ページの鍵も新しくして公開し直す
async function setPassword(acc, pw, type) {
  const t = iso(), key = newKey();
  await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `ACC#${acc.place}` }, UpdateExpression: 'SET pwHash = :h, pageKey = :k, changedAt = :t, history = list_append(if_not_exists(history, :e), :ev)', ExpressionAttributeValues: { ':h': hashPw(pw), ':k': key, ':t': t, ':e': [], ':ev': [{ t, type }] } }));
  await publish();
  return { ...acc, pageKey: key };
}

async function mail(to, subject, lines) {
  const text = ['ご担当者さま', '', ...lines, '', 'このメールに心当たりがない場合は、このメールへの返信でお知らせください。', '', '株式会社ライトアップ インサイトセールスCSチーム'].join('\n');
  await ses.send(new SendEmailCommand({ FromEmailAddress: `株式会社ライトアップ インサイトセールスCSチーム <${MAIL_FROM}>`, ReplyToAddresses: [MAIL_REPLY_TO], Destination: { ToAddresses: [to] }, Content: { Simple: { Subject: { Data: subject, Charset: 'UTF-8' }, Body: { Text: { Data: text, Charset: 'UTF-8' } } } } }));
}
const noticeChanged = to => mail(to, '【インサイトセールス ポータル】パスワードを変更しました', ['インサイトセールス ポータルのパスワードを変更しました。', '次回から、新しいパスワードでログインしてください。', '', `ログイン：${SITE_URL}/`]);

const H = {
  // ご案内したパスワード（初回）と、社内用ページの入口
  async enter({ password }, ip) {
    await limit(`enter#${ip}`, 20); await limit('enter#all', 600);
    const r = (await routes())[rid(String(password || ''))];
    if (!r) throw new Fail(401, 'bad', 'パスワードが違います。もう一度入力してください。');
    if (!isCustomer(r.p)) return { p: r.p, k: r.k, keys: [password] };
    if (await getAcc(r.p)) throw new Fail(409, 'registered', 'すでに登録が済んでいます。IDとパスワードでログインしてください。');
    return { needRegister: true };
  },
  // 初回の登録 1/2: ご案内したパスワード（初回登録用URLに入っている）とメールアドレスを受け、確認メールを送る
  async signup({ password, email }, ip) {
    await limit(`enter#${ip}`, 20); await limit('enter#all', 600);
    const r = (await routes())[rid(String(password || ''))];
    if (!r || !isCustomer(r.p)) throw new Fail(401, 'bad', 'ご案内したパスワードが違います。最初からやり直してください。');
    email = normEmail(email);
    if (!okEmail(email)) throw new Fail(400, 'email', 'メールアドレスの形を確かめてください。');
    if (await getAcc(r.p)) throw new Fail(409, 'registered', 'すでに登録が済んでいます。IDとパスワードでログインしてください。');
    await limit(`signup#${r.p}`, 5); await limit(`signup#${email}`, 3);
    // ほかの組織で使われているメールアドレスには送らない（画面の応答は同じにして、登録の有無を教えない）
    const used = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `EMAIL#${email}` } }))).Item;
    if (!used || (used.pending && used.place === r.p)) {
      const token = crypto.randomBytes(32).toString('base64url');
      await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `VERIFY#${crypto.createHash('sha256').update(token).digest('hex')}` }, UpdateExpression: 'SET place = :p, sk = :k, email = :e, origKey = :o, #t = :ttl', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':p': r.p, ':k': r.k, ':e': email, ':o': password, ':ttl': now() + 3600 } }));
      await mail(email, '【インサイトセールス ポータル】メールアドレスの確認', ['インサイトセールス ポータルの登録を受け付けました。', '次のURLを開き、パスワードを決めてください。URLは60分間だけ使えます。', '', `${SITE_URL}/#verify=${token}`]);
    }
    return { ok: true };
  },
  // 初回の登録（ログイン画面から）: CS が登録しておいたメールアドレスなら、確認メールを送る
  async begin({ email }, ip) {
    email = normEmail(email);
    await limit('forgot#all', 200); await limit(`forgot#${ip}`, 5); await limit(`forgot#${email}`, 3);
    const e = okEmail(email) ? (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `EMAIL#${email}` } }))).Item : undefined;
    const pre = e?.pending ? (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `PRE#${e.place}` } }))).Item : undefined;
    if (pre && pre.email === email) {
      const token = crypto.randomBytes(32).toString('base64url');
      await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `VERIFY#${crypto.createHash('sha256').update(token).digest('hex')}` }, UpdateExpression: 'SET place = :p, sk = :k, email = :e, origKey = :o, #t = :ttl', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':p': pre.place, ':k': pre.sk, ':e': email, ':o': pre.origKey, ':ttl': now() + 3600 } }));
      await mail(email, '【インサイトセールス ポータル】メールアドレスの確認', ['インサイトセールス ポータルの登録を受け付けました。', '次のURLを開き、パスワードを決めてください。URLは60分間だけ使えます。', '', `${SITE_URL}/#verify=${token}`]);
    }
    return { ok: true }; // 登録の有無は返さない
  },
  // 初回の登録 2/2: 確認メールのURLから、パスワードを決めて登録を終える
  async confirm({ token, newPassword }, ip) {
    await limit(`reset#${ip}`, 10); await limit('confirm#all', 600);
    const pk = `VERIFY#${crypto.createHash('sha256').update(String(token || '')).digest('hex')}`;
    const v = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk } }))).Item;
    if (!v || v.ttl <= now()) throw new Fail(400, 'expired', 'このURLは使えません。有効期限が切れたか、すでに使われています。もう一度、最初から登録してください。');
    if (pwProblem(newPassword) || newPassword === v.origKey) throw PW_RULE;
    const t = iso(), acc = { pk: `ACC#${v.place}`, place: v.place, sk: v.sk, email: v.email, pwHash: hashPw(newPassword), origKey: v.origKey, pageKey: newKey(), registeredAt: t, changedAt: t, lastLoginAt: t, history: [{ t, type: 'register' }] };
    try {
      await db.send(new TransactWriteCommand({ TransactItems: [
        { Put: { TableName: TABLE, Item: acc, ConditionExpression: 'attribute_not_exists(pk)' } },
        { Put: { TableName: TABLE, Item: { pk: `EMAIL#${v.email}`, place: v.place }, ConditionExpression: 'attribute_not_exists(pk) OR (pending = :t AND place = :p)', ExpressionAttributeValues: { ':t': true, ':p': v.place } } },
        { Delete: { TableName: TABLE, Key: { pk }, ConditionExpression: 'attribute_exists(pk)' } },
        { Delete: { TableName: TABLE, Key: { pk: `PRE#${v.place}` } } }] }));
    } catch (e) {
      if (e.name !== 'TransactionCanceledException') throw e;
      if (e.CancellationReasons?.[0]?.Code === 'ConditionalCheckFailed') throw new Fail(409, 'registered', 'すでに登録が済んでいます。IDとパスワードでログインしてください。');
      throw new Fail(400, 'expired', 'このURLは使えません。もう一度、最初から登録してください。');
    }
    await publish();
    await mail(v.email, '【インサイトセールス ポータル】登録が完了しました', ['インサイトセールス ポータルの登録が完了しました。', '次回から、ご登録のメールアドレスと、お決めいただいたパスワードでログインしてください。', '', `ログイン：${SITE_URL}/`]).catch(e => console.error('mail', e.name));
    return opened(acc);
  },
  async login({ email, password }, ip) {
    email = normEmail(email);
    await limit('login#all', 600); await guard(email, ip);
    const acc = await accByEmail(email);
    if (!checkPw(String(password || ''), acc?.pwHash) || !acc) { await failed(email, ip); throw BAD; }
    await touch(acc.place);
    return opened(acc);
  },
  // 各ページの入力画面から（場所とパスワードだけで照合する）
  async unlock({ place, password }, ip) {
    place = String(place || ''); password = String(password || '');
    await limit('login#all', 600); await guard(place, ip);
    const wrong = async () => { await failed(place, ip); return new Fail(401, 'bad', 'パスワードが違います。もう一度入力してください。'); };
    const acc = await getAcc(place);
    if (!acc) {
      const r = (await routes())[rid(password)];
      if (r && r.p === place) return { needRegister: true };
      // 社内ポータルのタブから未登録のお客様のページを開いたとき（失敗として数えない）
      if (r?.p === 'cs-internal/') { const k = await savedKey(place); return { p: place, keys: k ? [k] : [] }; }
      throw await wrong();
    }
    if (!checkPw(password, acc.pwHash)) {
      // 社内ポータルのパスワードなら、CS が登録済みのお客様のページを確かめられる
      if ((await routes())[rid(password)]?.p === 'cs-internal/') return opened(acc);
      throw await wrong();
    }
    await touch(place);
    return opened(acc);
  },
  async change({ email, password, newPassword }, ip) {
    email = normEmail(email);
    await limit('login#all', 600); await guard(email, ip);
    const acc = await accByEmail(email);
    if (!checkPw(String(password || ''), acc?.pwHash) || !acc) { await failed(email, ip); throw BAD; }
    if (pwProblem(newPassword) || newPassword === password || newPassword === acc.origKey) throw PW_RULE;
    const a = await setPassword(acc, newPassword, 'change');
    await noticeChanged(acc.email).catch(e => console.error('mail', e.name));
    return opened(a);
  },
  async forgot({ email }, ip) {
    email = normEmail(email);
    await limit('forgot#all', 200); await limit(`forgot#${ip}`, 5); await limit(`forgot#${email}`, 3);
    const acc = okEmail(email) ? await accByEmail(email) : undefined;
    if (acc) {
      const token = crypto.randomBytes(32).toString('base64url');
      await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `RESET#${crypto.createHash('sha256').update(token).digest('hex')}` }, UpdateExpression: 'SET place = :p, #t = :ttl, changedAt = :c', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':p': acc.place, ':ttl': now() + 3600, ':c': acc.changedAt } }));
      await mail(acc.email, '【インサイトセールス ポータル】パスワードの再設定', ['パスワードの再設定を受け付けました。', '次のURLを開き、新しいパスワードを決めてください。URLは60分間だけ使えます。', '', `${SITE_URL}/reset/#t=${token}`]);
    }
    return { ok: true }; // 登録の有無は返さない
  },
  async reset({ token, newPassword }, ip) {
    await limit(`reset#${ip}`, 10);
    const pk = `RESET#${crypto.createHash('sha256').update(String(token || '')).digest('hex')}`;
    const r = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk } }))).Item;
    let acc = r && r.ttl > now() ? await getAcc(r.place) : undefined;
    if (acc && acc.changedAt !== r.changedAt) acc = undefined; // 発行のあとでパスワードが変わった
    if (!acc) throw new Fail(400, 'expired', 'このURLは使えません。有効期限が切れたか、すでに使われています。もう一度、再設定を申し込んでください。');
    if (pwProblem(newPassword) || newPassword === acc.origKey) throw PW_RULE;
    try { await db.send(new DeleteCommand({ TableName: TABLE, Key: { pk }, ConditionExpression: 'attribute_exists(pk)' })); }
    catch { throw new Fail(400, 'expired', 'このURLはすでに使われています。もう一度、再設定を申し込んでください。'); }
    await setPassword(acc, newPassword, 'reset');
    await noticeChanged(acc.email).catch(e => console.error('mail', e.name));
    return { ok: true };
  },
  // 社内ポータルからの代理ログイン: 社内ポータルのパスワードで、お客様のページを開く1回かぎりの券を出す
  // 未登録のお客様は API が鍵を持たないので、社内ポータルの画面にある値(candidates)からご案内したパスワードを探す
  async proxy({ password, place, candidates }, ip) {
    await limit('ops#all', 600); await limit(`ops#${ip}`, 120);
    const R = await routes();
    if (R[rid(String(password || ''))]?.p !== 'cs-internal/') throw new Fail(401, 'bad', 'パスワードが違います。');
    place = String(place || '');
    const route = Object.values(R).find(r => r.p === place);
    if (!route || !isCustomer(place)) throw new Fail(404, 'no_place', 'このお客様のページは見つかりません。');
    const acc = await getAcc(place);
    let keys = acc ? keysOf(acc) : undefined;
    if (!keys) { const c = (Array.isArray(candidates) ? candidates : []).slice(0, 30).find(c => typeof c === 'string' && c.length <= 128 && R[rid(c)]?.p === place) ?? await savedKey(place); if (c) keys = [c]; }
    if (!keys) return { manual: true };
    const ticket = crypto.randomBytes(24).toString('base64url');
    await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `TICKET#${crypto.createHash('sha256').update(ticket).digest('hex')}` }, UpdateExpression: 'SET place = :p, sk = :k, #keys = :ks, #t = :ttl', ExpressionAttributeNames: { '#t': 'ttl', '#keys': 'keys' }, ExpressionAttributeValues: { ':p': place, ':k': route.k, ':ks': keys, ':ttl': now() + 60 } }));
    console.log(JSON.stringify({ event: 'proxy', place, registered: !!acc }));
    return { ticket, registered: !!acc };
  },
  // CS が、お客様のメールアドレスを組織にひも付ける（社内ポータルの一覧から）。お客様はこのメールアドレスだけで初回の登録を始められる
  async invite({ password, place, email, candidates }, ip) {
    await limit('ops#all', 600); await limit(`ops#${ip}`, 120);
    const R = await routes();
    if (R[rid(String(password || ''))]?.p !== 'cs-internal/') throw new Fail(401, 'bad', 'パスワードが違います。');
    place = String(place || ''); email = normEmail(email);
    const route = Object.values(R).find(r => r.p === place);
    if (!route || !isCustomer(place)) throw new Fail(404, 'no_place', 'このお客様のページは見つかりません。');
    if (!okEmail(email)) throw new Fail(400, 'email', 'メールアドレスの形を確かめてください。');
    if (await getAcc(place)) throw new Fail(409, 'registered', 'このお客様は、すでに登録が済んでいます。');
    const origKey = (Array.isArray(candidates) ? candidates : []).slice(0, 30).find(c => typeof c === 'string' && c.length <= 128 && R[rid(c)]?.p === place) ?? await savedKey(place);
    if (!origKey) throw new Fail(400, 'no_key', 'このお客様のページの鍵を画面から読み取れませんでした。');
    const prev = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `PRE#${place}` } }))).Item;
    const tx = [
      { Put: { TableName: TABLE, Item: { pk: `EMAIL#${email}`, place, pending: true }, ConditionExpression: 'attribute_not_exists(pk) OR (pending = :t AND place = :p)', ExpressionAttributeValues: { ':t': true, ':p': place } } },
      { Put: { TableName: TABLE, Item: { pk: `PRE#${place}`, place, sk: route.k, email, origKey, invitedAt: iso() } } }];
    if (prev?.email && prev.email !== email) tx.push({ Delete: { TableName: TABLE, Key: { pk: `EMAIL#${prev.email}` }, ConditionExpression: 'pending = :t AND place = :p', ExpressionAttributeValues: { ':t': true, ':p': place } } });
    try { await db.send(new TransactWriteCommand({ TransactItems: tx })); }
    catch (e) { if (e.name !== 'TransactionCanceledException') throw e; throw new Fail(409, 'email_used', 'このメールアドレスは、別の組織で使われています。'); }
    return { ok: true, email };
  },
  // 券を鍵に替える（60秒・1回だけ）
  async ticket({ ticket }) {
    await limit('ticket#all', 600);
    const pk = `TICKET#${crypto.createHash('sha256').update(String(ticket || '')).digest('hex')}`;
    let r; try { r = (await db.send(new DeleteCommand({ TableName: TABLE, Key: { pk }, ConditionExpression: 'attribute_exists(pk)', ReturnValues: 'ALL_OLD' }))).Attributes; } catch { r = undefined; }
    if (!r || r.ttl <= now()) throw new Fail(400, 'expired', 'この入口は使えません。社内ポータルからもう一度開いてください。');
    return { p: r.place, k: r.sk, keys: r.keys };
  },
  // 運営の一覧（社内ポータルのパスワードで開く）
  async ops({ password }, ip) {
    await limit('ops#all', 600); await limit(`ops#${ip}`, 60);
    const r = (await routes())[rid(String(password || ''))];
    if (!r || r.p !== 'cs-internal/') throw new Fail(401, 'bad', 'パスワードが違います。');
    const items = []; let ExclusiveStartKey;
    do {
      const s = await db.send(new ScanCommand({ TableName: TABLE, FilterExpression: 'begins_with(pk, :a) OR begins_with(pk, :b)', ExpressionAttributeValues: { ':a': 'ACC#', ':b': 'PRE#' }, ExclusiveStartKey }));
      items.push(...s.Items); ExclusiveStartKey = s.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    const total = Object.values(await routes()).filter(x => isCustomer(x.p)).length;
    const invited = items.filter(a => a.pk.startsWith('PRE#') && a.email).map(a => ({ place: a.place, email: a.email, invitedAt: a.invitedAt }));
    return { total, invited, accounts: items.filter(a => a.pk.startsWith('ACC#')).map(a => ({ place: a.place, email: a.email, registeredAt: a.registeredAt, changedAt: a.changedAt, lastLoginAt: a.lastLoginAt, history: a.history, live: a.pageKey === a.liveKey, publishError: a.publishError })).sort((x, y) => (y.changedAt || '').localeCompare(x.changedAt || '')) };
  },
};

export const handler = async ev => {
  const res = (status, body) => ({ statusCode: status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, body: JSON.stringify(body) });
  try {
    const name = (ev.rawPath || '').split('/').filter(Boolean).pop();
    if (ev.requestContext?.http?.method !== 'POST' || !Object.hasOwn(H, name)) return res(404, { error: 'not_found' });
    const raw = ev.isBase64Encoded ? Buffer.from(ev.body || '', 'base64').toString() : ev.body || '{}';
    if (raw.length > 4000) return res(413, { error: 'too_large' });
    // X-Forwarded-For は送り手が書き換えられる（2026-12-03 実測）。IP ごとの上限は補助で、守りの本体は相手ごと・全体の上限
    const ip = String(ev.headers?.['x-forwarded-for'] || ev.requestContext?.http?.sourceIp || '-').split(',')[0].trim();
    return res(200, await H[name](JSON.parse(raw), ip));
  } catch (e) {
    if (e instanceof Fail) return res(e.status, { error: e.code, message: e.message });
    console.error('error', e.name, e.message);
    return res(500, { error: 'server', message: 'エラーが起きました。時間を置いてもう一度お試しください。' });
  }
};
