# お客様のログイン（メールアドレス＋パスワード）と公開の仕組み

公開先は Amplify（https://main.d3jphejgrt6ycf.amplifyapp.com/）。AWS アカウントは 715841354226、リージョンは ap-northeast-1。

## 全体の流れ

1. `main` に push すると `.github/workflows/amplify.yml` が動く。ページ一式を zip にして S3 の `portal-source-715841354226/source.zip` に置き、Lambda `portal-publisher` を呼ぶ。
2. `portal-publisher` が zip から公開用のファイルを組み立て、Amplify へ送る。
   - `r/`（パスワード→場所の対応表）はサイトに置かない。`routes.json` として S3 にだけ置く。
   - お客様のページ（`c/<SIS>/`・`acronet/`・`aiclick/`）の入力画面に、API へ照合しに行く部品を足す。
   - 登録が済んだお客様のページは、シートのパスワードで開き、そのお客様専用の新しい鍵でかけ直す。
3. ログイン・登録・変更・再設定は Lambda `portal-api` が受ける。画面からは `/api/<名前>` で呼ぶ（Amplify のリライトで関数 URL へ中継）。

**リポジトリの中のページは、今までどおりシートのパスワードで暗号化したままにする。** 定例資料づくりの手順（`_build/teirei/RUNBOOK.md`）は変えなくてよい。鍵のかけ直しは公開のたびに `portal-publisher` が行う。

## お客様から見た動き

- はじめて：ご案内したパスワードを入れる → メールアドレスと新しいパスワードを登録する。登録のあと、ご案内したパスワードでは Amplify 上のページを開けない。
- 2 回目から：ID（メールアドレス）とパスワードでログインする。各ページの入力画面は、決めたパスワードだけで開く。
- 変更：`/account/`。再設定：`/reset/`（メールで届く URL は 60 分有効・1 回だけ使える）。
- パスワードを変える・再設定するたびに、ページの鍵も新しくなる。反映には 1〜2 分かかる。
- メールの送信元は `cs_team@writeup.co.jp`、返信先は `jd_support@writeup.co.jp`（SES）。

## 運営が見る画面

`/cs-accounts/`（社内ポータルのパスワードで開く）。登録したお客様のメールアドレス・登録日時・変更の履歴・最後のログインが出る。お客様が決めたパスワードはハッシュで保存しているので出ない。

CS が登録済みのお客様のページを確かめるときは、そのページの入力画面に社内ポータルのパスワードを入れる。未登録のお客様のページにご案内したパスワードを入れると登録の画面へ進むので、CS は登録しない（誤って登録したら「手で直すとき」の手順で取り消す）。

## AWS のリソース

| 種類 | 名前 | 役割 |
|---|---|---|
| Lambda | `portal-api` | ログインまわりの API（`api/index.mjs`） |
| Lambda | `portal-publisher` | 公開の処理（`publisher/index.mjs`・同時実行 1） |
| DynamoDB | `portal-accounts` | `ACC#<場所>`（登録内容）・`EMAIL#`・`RESET#`・`RL#`（回数制限） |
| S3 | `portal-source-715841354226` | `source.zip`・`routes.json`（非公開） |
| IAM | `portal-github-amplify-deploy` | GitHub Actions 用（OIDC。zip を置く・公開の処理を呼ぶ） |

コードを直したら `bash _build/auth/deploy.sh` で Lambda に反映する。

## 手で直すとき

- お客様の登録を取り消す（メールアドレスの入れ間違いなど）：`portal-accounts` から `ACC#<場所>` と `EMAIL#<メールアドレス>` の 2 件を消し、`portal-publisher` を 1 回実行する。お客様は、ご案内したパスワードでもう一度登録できる。
- 登録が済んだお客様のシートのパスワードを変えると、公開の処理がページを開けなくなる（`/cs-accounts/` の「公開の状態」にエラーが出る）。変えたときは上の手順で登録を取り消す。
- テスト用のお客様は `c/0000/`（【システムテスト用】）。消さない。

## まだ残っていること

- GitHub Pages（kitahara-cyber.github.io/portal）とリポジトリの公開設定。リポジトリが公開のままだと、ご案内したパスワードで GitHub 側のページを開ける。リポジトリを非公開にして Pages を止めると、Amplify だけが入口になる。
