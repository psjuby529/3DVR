#!/usr/bin/env bash
# 本機一鍵初始化：Postgres PATH、建立 role/DB、寫入 .env、建表與 Admin
# 解決 P1001/P1010，執行後應看到 Admin created 或 Admin reset
# 用法：cd ~/Desktop/3DVR && bash scripts/local-init.sh

set -e
cd "$(dirname "$0")/.."
echo ">>> 1) 加 Homebrew postgresql@16 到 PATH"
export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"

echo ">>> 2) 啟動 Postgres（若已啟動會略過）"
brew services start postgresql@16 >/dev/null 2>&1 || true
sleep 1

echo ">>> 3) 建立與目前 Mac 使用者同名的 Postgres role（若不存在）"
PGUSER="$(whoami)"
createuser -s "$PGUSER" 2>/dev/null || true

echo ">>> 4) 建立資料庫 3dvr，owner 為 $PGUSER"
createdb -O "$PGUSER" 3dvr 2>/dev/null || true

echo ">>> 5) 寫入 .env 本機 DATABASE_URL（無密碼）"
bash scripts/setup-local-env.sh

echo ">>> 6) 建表 + 建立/重置 Admin"
npm run db:init

echo ""
echo "完成。請執行 npm run dev，用 .env 的 ADMIN_EMAIL / ADMIN_PASSWORD 登入 http://localhost:3000/admin/login ，登入後會進入 /admin。"
