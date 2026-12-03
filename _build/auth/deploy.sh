#!/bin/bash
# Lambda 2本（portal-api / portal-publisher）のコードを入れ替える。使い方: bash _build/auth/deploy.sh
set -euo pipefail
cd "$(dirname "$0")"
(cd publisher && npm ci --no-audit --no-fund --silent)
for f in api publisher; do
  rm -f "$f.zip"; (cd "$f" && zip -qr "../$f.zip" . -x '*.DS_Store')
  aws lambda update-function-code --region ap-northeast-1 --function-name "portal-$f" --zip-file "fileb://$f.zip" --query LastUpdateStatus --output text
  rm -f "$f.zip"
done
