// ポータルの認証 API（Lambda 関数 URL。Amplify の /api/<*> から中継される）
// 入口: enter(ご案内したパスワード) / register(初回登録) / login / unlock(各ページの入力画面)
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
const getAcc = async place => (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `ACC#${place}` } }))).Item;
async function accByEmail(email) {
  const e = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `EMAIL#${email}` } }))).Item;
  return e ? getAcc(e.place) : undefined;
}
// いま公開中の鍵を先頭に、反映待ちの新しい鍵を後ろに返す（反映には1〜2分かかる）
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
  async register({ password, email, newPassword }, ip) {
    await limit(`enter#${ip}`, 20); await limit('enter#all', 600);
    const r = (await routes())[rid(String(password || ''))];
    if (!r || !isCustomer(r.p)) throw new Fail(401, 'bad', 'ご案内したパスワードが違います。最初からやり直してください。');
    email = normEmail(email);
    if (!okEmail(email)) throw new Fail(400, 'email', 'メールアドレスの形を確かめてください。');
    if (pwProblem(newPassword) || newPassword === password) throw PW_RULE;
    const t = iso(), acc = { pk: `ACC#${r.p}`, place: r.p, sk: r.k, email, pwHash: hashPw(newPassword), origKey: password, pageKey: newKey(), registeredAt: t, changedAt: t, lastLoginAt: t, history: [{ t, type: 'register' }] };
    try {
      await db.send(new TransactWriteCommand({ TransactItems: [
        { Put: { TableName: TABLE, Item: acc, ConditionExpression: 'attribute_not_exists(pk)' } },
        { Put: { TableName: TABLE, Item: { pk: `EMAIL#${email}`, place: r.p }, ConditionExpression: 'attribute_not_exists(pk)' } }] }));
    } catch (e) {
      if (e.name !== 'TransactionCanceledException') throw e;
      if (e.CancellationReasons?.[0]?.Code === 'ConditionalCheckFailed') throw new Fail(409, 'registered', 'すでに登録が済んでいます。IDとパスワードでログインしてください。');
      throw new Fail(409, 'email_used', 'このメールアドレスは、別のポータルで登録されています。別のメールアドレスを入力してください。');
    }
    await publish();
    await mail(email, '【インサイトセールス ポータル】登録が完了しました', ['インサイトセールス ポータルの登録が完了しました。', '次回から、ご登録のメールアドレスと、お決めいただいたパスワードでログインしてください。', 'これまでご案内していたパスワードは使えなくなります。', '', `ログイン：${SITE_URL}/`]).catch(e => console.error('mail', e.name));
    return opened(acc);
  },
  async login({ email, password }) {
    email = normEmail(email);
    await limit(`login#${email}`, 10);
    const acc = await accByEmail(email);
    if (!checkPw(String(password || ''), acc?.pwHash) || !acc) throw BAD;
    await touch(acc.place);
    return opened(acc);
  },
  // 各ページの入力画面から（場所とパスワードだけで照合する）
  async unlock({ place, password }, ip) {
    place = String(place || ''); password = String(password || '');
    await limit(`login#${place}`, 10);
    const acc = await getAcc(place);
    if (!acc) {
      await limit(`enter#${ip}`, 20);
      const r = (await routes())[rid(password)];
      if (r && r.p === place) return { needRegister: true };
      throw new Fail(401, 'bad', 'パスワードが違います。もう一度入力してください。');
    }
    if (!checkPw(password, acc.pwHash)) throw new Fail(401, 'bad', 'パスワードが違います。もう一度入力してください。');
    await touch(place);
    return opened(acc);
  },
  async change({ email, password, newPassword }) {
    email = normEmail(email);
    await limit(`login#${email}`, 10);
    const acc = await accByEmail(email);
    if (!checkPw(String(password || ''), acc?.pwHash) || !acc) throw BAD;
    if (pwProblem(newPassword) || newPassword === password || newPassword === acc.origKey) throw PW_RULE;
    const a = await setPassword(acc, newPassword, 'change');
    await noticeChanged(acc.email).catch(e => console.error('mail', e.name));
    return opened(a);
  },
  async forgot({ email }, ip) {
    email = normEmail(email);
    await limit(`forgot#${ip}`, 5); await limit(`forgot#${email}`, 3);
    const acc = okEmail(email) ? await accByEmail(email) : undefined;
    if (acc) {
      const token = crypto.randomBytes(32).toString('base64url');
      await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `RESET#${crypto.createHash('sha256').update(token).digest('hex')}` }, UpdateExpression: 'SET place = :p, #t = :ttl', ExpressionAttributeNames: { '#t': 'ttl' }, ExpressionAttributeValues: { ':p': acc.place, ':ttl': now() + 3600 } }));
      await mail(acc.email, '【インサイトセールス ポータル】パスワードの再設定', ['パスワードの再設定を受け付けました。', '次のURLを開き、新しいパスワードを決めてください。URLは60分間だけ使えます。', '', `${SITE_URL}/reset/#t=${token}`]);
    }
    return { ok: true }; // 登録の有無は返さない
  },
  async reset({ token, newPassword }, ip) {
    await limit(`reset#${ip}`, 10);
    const pk = `RESET#${crypto.createHash('sha256').update(String(token || '')).digest('hex')}`;
    const r = (await db.send(new GetCommand({ TableName: TABLE, Key: { pk } }))).Item;
    const acc = r && r.ttl > now() ? await getAcc(r.place) : undefined;
    if (!acc) throw new Fail(400, 'expired', 'このURLは使えません。有効期限が切れたか、すでに使われています。もう一度、再設定を申し込んでください。');
    if (pwProblem(newPassword) || newPassword === acc.origKey) throw PW_RULE;
    try { await db.send(new DeleteCommand({ TableName: TABLE, Key: { pk }, ConditionExpression: 'attribute_exists(pk)' })); }
    catch { throw new Fail(400, 'expired', 'このURLはすでに使われています。もう一度、再設定を申し込んでください。'); }
    await setPassword(acc, newPassword, 'reset');
    await noticeChanged(acc.email).catch(e => console.error('mail', e.name));
    return { ok: true };
  },
  // 運営の一覧（社内ポータルのパスワードで開く）
  async ops({ password }, ip) {
    await limit(`ops#${ip}`, 10);
    const r = (await routes())[rid(String(password || ''))];
    if (!r || r.p !== 'cs-internal/') throw new Fail(401, 'bad', 'パスワードが違います。');
    const items = []; let ExclusiveStartKey;
    do {
      const s = await db.send(new ScanCommand({ TableName: TABLE, FilterExpression: 'begins_with(pk, :a)', ExpressionAttributeValues: { ':a': 'ACC#' }, ExclusiveStartKey }));
      items.push(...s.Items); ExclusiveStartKey = s.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    const total = Object.values(await routes()).filter(x => isCustomer(x.p)).length;
    return { total, accounts: items.map(a => ({ place: a.place, email: a.email, registeredAt: a.registeredAt, changedAt: a.changedAt, lastLoginAt: a.lastLoginAt, history: a.history, live: a.pageKey === a.liveKey, publishError: a.publishError })).sort((x, y) => (y.changedAt || '').localeCompare(x.changedAt || '')) };
  },
};

export const handler = async ev => {
  const res = (status, body) => ({ statusCode: status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, body: JSON.stringify(body) });
  try {
    const name = (ev.rawPath || '').split('/').filter(Boolean).pop();
    if (ev.requestContext?.http?.method !== 'POST' || !Object.hasOwn(H, name)) return res(404, { error: 'not_found' });
    const raw = ev.isBase64Encoded ? Buffer.from(ev.body || '', 'base64').toString() : ev.body || '{}';
    if (raw.length > 4000) return res(413, { error: 'too_large' });
    const ip = String(ev.headers?.['x-forwarded-for'] || ev.requestContext?.http?.sourceIp || '-').split(',')[0].trim();
    return res(200, await H[name](JSON.parse(raw), ip));
  } catch (e) {
    if (e instanceof Fail) return res(e.status, { error: e.code, message: e.message });
    console.error('error', e.name, e.message);
    return res(500, { error: 'server', message: 'エラーが起きました。時間を置いてもう一度お試しください。' });
  }
};
