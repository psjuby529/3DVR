#!/usr/bin/env bash
# 建立本機 PostgreSQL 資料庫 3dvr（Homebrew postgresql@16 或 Postgres.app）
# 用法：./scripts/create-db.sh  或  bash scripts/create-db.sh

set -e
DB_NAME="${1:-3dvr}"

# Homebrew postgresql@16（keg-only）常用路徑
if command -v createdb &>/dev/null; then
  createdb "$DB_NAME" 2>/dev/null && echo "Database $DB_NAME created." || echo "Database $DB_NAME already exists or createdb failed."
elif [ -x "/opt/homebrew/opt/postgresql@16/bin/createdb" ]; then
  /opt/homebrew/opt/postgresql@16/bin/createdb "$DB_NAME" 2>/dev/null && echo "Database $DB_NAME created." || echo "Database $DB_NAME already exists or createdb failed."
elif [ -x "/opt/homebrew/opt/postgresql@14/bin/createdb" ]; then
  /opt/homebrew/opt/postgresql@14/bin/createdb "$DB_NAME" 2>/dev/null && echo "Database $DB_NAME created." || echo "Database $DB_NAME already exists or createdb failed."
else
  echo "Could not find createdb. Add PostgreSQL bin to PATH, for example:"
  echo '  export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"'
  echo "Then run: createdb $DB_NAME"
  exit 1
fi
