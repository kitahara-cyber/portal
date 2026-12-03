// 公開の処理: S3 の source.zip（GitHub の main そのまま）から Amplify へ出すファイルを組み立てる。
// ・登録が済んだお客様のページは、シートのパスワード(origKey)で開き、今の鍵(pageKey)でかけ直す
// ・お客様のページの入力画面に、API へ照合しに行く部品を足す
// ・r/（パスワード→場所の対応表）はサイトに置かず、routes.json として S3 にだけ置く
import crypto from 'node:crypto';
import fs from 'node:fs';
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { AmplifyClient, CreateDeploymentCommand, StartDeploymentCommand, GetJobCommand } from '@aws-sdk/client-amplify';

const { TABLE, BUCKET, APP_ID, BRANCH } = process.env;
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
const s3 = new S3Client({}), amp = new AmplifyClient({});
const isCustomer = p => /^c\/\d+\/$/.test(p) || p === 'acronet/' || p === 'aiclick/';
const rid = pw => crypto.pbkdf2Sync(pw, 'lightup-portal-route-v1', 150000, 16, 'sha256').toString('hex');
const RX = /const P=(\{"s": "[^"]+", "i": "[^"]+", "n": \d+, "c": "[^"]+"\})/;
const MARK = '<script data-portal-auth>';

function rekey(html, oldPw, newPw) {
  const m = RX.exec(html); if (!m) return html;
  const P = JSON.parse(m[1]), B = s => Buffer.from(s, 'base64');
  const ct = B(P.c), d = crypto.createDecipheriv('aes-256-gcm', crypto.pbkdf2Sync(oldPw, B(P.s), P.n, 32, 'sha256'), B(P.i));
  d.setAuthTag(ct.subarray(ct.length - 16));
  const raw = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]); // 鍵が違えばここで例外
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(newPw, salt, P.n, 32, 'sha256'), iv);
  const out = Buffer.concat([c.update(raw), c.final(), c.getAuthTag()]);
  const NP = `{"s": "${salt.toString('base64')}", "i": "${iv.toString('base64')}", "n": ${P.n}, "c": "${out.toString('base64')}"}`; // lock.py と同じ書式
  return html.slice(0, m.index + 8) + NP + html.slice(m.index + m[0].length);
}

const here = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const GATE_JS = here('./gate.js'), CS_JS = here('./cs.js');
// お客様のページの入力画面に足す部品（gate.js）と、社内ポータルに足す部品（cs.js）
const gateScript = place => `${MARK}\n${GATE_JS.replaceAll('__PLACE__', place)}</script>`;
const CS_MARK = '<script data-portal-proxy>';
const csScript = `${CS_MARK}\n${CS_JS}</script>`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

export const handler = async () => {
  const src = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: 'source.zip' }));
  const files = unzipSync(new Uint8Array(await src.Body.transformToByteArray()));

  // パスワード→場所の対応表を S3 へ移し、サイトからは外す
  const routes = {};
  for (const name of Object.keys(files)) {
    if (!name.startsWith('r/')) continue;
    if (name.endsWith('.json')) routes[name.slice(2, -5)] = JSON.parse(strFromU8(files[name]));
    delete files[name];
  }
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: 'routes.json', Body: JSON.stringify(routes), ContentType: 'application/json' }));
  const places = [...new Set(Object.values(routes).map(r => r.p).filter(isCustomer))];

  const accs = {}; let ExclusiveStartKey;
  do {
    const s = await db.send(new ScanCommand({ TableName: TABLE, FilterExpression: 'begins_with(pk, :a)', ExpressionAttributeValues: { ':a': 'ACC#' }, ExclusiveStartKey, ConsistentRead: true }));
    for (const a of s.Items) accs[a.place] = a; ExclusiveStartKey = s.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  const used = {}, errors = {};
  for (const name of Object.keys(files)) {
    if (!name.endsWith('.html')) continue;
    if (name.startsWith('cs-internal/')) {
      let h = strFromU8(files[name]);
      if (RX.test(h) && h.includes('id="gf"') && !h.includes(CS_MARK)) { const i = h.lastIndexOf('</body>'); files[name] = strToU8(i < 0 ? h + csScript : h.slice(0, i) + csScript + '\n' + h.slice(i)); }
      continue;
    }
    const place = places.find(p => name.startsWith(p)); if (!place) continue;
    let html = strFromU8(files[name]);
    if (!RX.test(html) || !html.includes('id="gf"')) continue;
    const a = accs[place];
    if (a) {
      try { html = rekey(html, a.origKey, a.pageKey); used[place] = a.pageKey; }
      catch { errors[place] = `${name} をシートのパスワードで開けませんでした`; }
    }
    if (!html.includes(MARK)) { const i = html.lastIndexOf('</body>'); const s = gateScript(place); html = i < 0 ? html + s : html.slice(0, i) + s + '\n' + html.slice(i); }
    files[name] = strToU8(html);
  }

  const zip = zipSync(files, { level: 6 });
  const dep = await amp.send(new CreateDeploymentCommand({ appId: APP_ID, branchName: BRANCH }));
  const up = await fetch(dep.zipUploadUrl, { method: 'PUT', body: zip });
  if (!up.ok) throw new Error(`upload ${up.status}`);
  await amp.send(new StartDeploymentCommand({ appId: APP_ID, branchName: BRANCH, jobId: dep.jobId }));
  let status = 'PENDING';
  for (let i = 0; i < 80 && !['SUCCEED', 'FAILED', 'CANCELLED'].includes(status); i++) {
    await sleep(3000);
    status = (await amp.send(new GetJobCommand({ appId: APP_ID, branchName: BRANCH, jobId: dep.jobId }))).job.summary.status;
  }
  if (status !== 'SUCCEED') throw new Error(`amplify job ${dep.jobId}: ${status}`);

  // 公開できた鍵を記録する（API はこの鍵と今の鍵の両方を返す）
  for (const place of Object.keys(accs)) {
    const set = [], rem = [], v = {};
    // 配信の切り替わりに数秒かかるので、ひとつ前の鍵(prevKey)も 10 分だけ API から返せるように残す
    if (used[place] && !errors[place] && used[place] !== accs[place].liveKey) { set.push('liveKey = :k', 'prevKey = :p', 'liveAt = :t'); v[':k'] = used[place]; v[':p'] = accs[place].liveKey ?? accs[place].origKey; v[':t'] = Math.floor(Date.now() / 1000); }
    if (errors[place]) { set.push('publishError = :e'); v[':e'] = errors[place]; } else if (accs[place].publishError) rem.push('publishError');
    if (!set.length && !rem.length) continue;
    await db.send(new UpdateCommand({ TableName: TABLE, Key: { pk: `ACC#${place}` }, UpdateExpression: (set.length ? 'SET ' + set.join(', ') : '') + (rem.length ? ' REMOVE ' + rem.join(', ') : ''), ExpressionAttributeValues: set.length ? v : undefined }));
  }
  const out = { job: dep.jobId, files: Object.keys(files).length, rekeyed: Object.keys(used).length, errors };
  console.log(JSON.stringify(out));
  return out;
};
