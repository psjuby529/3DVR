#!/usr/bin/env bash
# 一鍵把 .env 的 DATABASE_URL 改成「本機、無密碼」（Homebrew peer 認證用）
# 用法：bash scripts/setup-local-env.sh

cd "$(dirname "$0")/.."
ENV_FILE=".env"

[ ! -f "$ENV_FILE" ] && [ -f .env.example ] && cp .env.example "$ENV_FILE"
[ ! -f "$ENV_FILE" ] && echo "請先建立 .env（可複製 .env.example）" && exit 1

NEW_URL="DATABASE_URL=postgresql://$(whoami)@localhost:5432/3dvr?schema=public"
if grep -q "^DATABASE_URL=" "$ENV_FILE"; then
  if [[ "$(uname)" == "Darwin" ]]; then
    sed -i '' "s|^DATABASE_URL=.*|$NEW_URL|" "$ENV_FILE"
  else
    sed -i "s|^DATABASE_URL=.*|$NEW_URL|" "$ENV_FILE"
  fi
else
  echo "$NEW_URL" >> "$ENV_FILE"
fi

echo "OK DATABASE_URL 已設為本機無密碼。請執行：npm run db:init"
