# 松本霖｜室內3D設計・VR漫遊體驗

官網與預約系統（前台 Landing + 電話預約，後台案件/可預約時段/丈量排程/案例管理）。

## 階段目標與驗收（本機 → 上線推廣）

| 項目 | 驗收 |
|------|------|
| 本機 DB 一次跑通 | `npm run db:init` 或 `bash scripts/local-init.sh` 成功，終端出現 `Admin created` 或 `Admin reset` |
| 本機登入行為正確 | 用 admin 帳密登入 `/admin/login` 後**進入 /admin**（不回宣傳頁 `/`） |
| 本機可收集資料 | 前台預約一筆後，後台「預約列表」與 DB（bookings/leads/events）可看到新記錄 |
| 上線可推廣 | Vercel + Neon Prod：Production 的 `DATABASE_URL` 指到 Neon，部署後能真實收集客戶資料 |

## 技術棧

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS**
- **Prisma** + **PostgreSQL**
- **NextAuth**（後台登入，Credentials）

## 環境需求

- Node.js 18+
- PostgreSQL 資料庫

## 快速開始

### 1. 安裝依賴

```bash
cd /path/to/3DVR
npm install
```

### 2. 本機資料庫與後台登入（一次跑通）

後台登入依賴 **DB 裡的 user 表**（NextAuth Credentials 比對的是 DB，不是 .env）。必須先有 Postgres + 建表 + Admin 帳號。

**步驟：**

1. **安裝並啟動 PostgreSQL**（必須先做，否則 `db:init` 會出現 `P1001: Can't reach database server`）：
   - **Mac 推薦**：[Postgres.app](https://postgresapp.com/) 下載後拖到「應用程式」，**開啟 App**，在選單列看到大象圖示即表示在跑（預設 port 5432）。
   - **或 Homebrew**：`brew install postgresql@16`，再 `brew services start postgresql@16`。  
     Homebrew 的 postgresql@16 是 keg-only，終端找不到 `createdb` 時請先加 PATH 或用專案腳本：
     ```bash
     export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
     createdb 3dvr
     ```
     或直接執行：`bash scripts/create-db.sh`（會自動找 Homebrew 的 createdb）。
2. **建立專案用的資料庫**（Postgres 已啟動後執行，否則會出現 `P1010: User was denied access`）：
   ```bash
   # 若用 Homebrew 且 createdb 找不到，先：export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
   createdb 3dvr
   # 或
   bash scripts/create-db.sh
   ```
   **本機 .env 的 DATABASE_URL** 請用「目前登入的 Mac 使用者」當帳號，且**不要密碼**（Homebrew 預設用 peer 認證）。  
   **一鍵設定**：執行下方「一鍵本機初始化」區塊即可自動寫入正確的 DATABASE_URL。
3. **複製並編輯 .env**（勿加引號、勿重複 NEXTAUTH_*）：
   ```bash
   cp .env.example .env
   ```
   必填：
   - `DATABASE_URL=postgresql://<mac_user>@localhost:5432/3dvr?schema=public`（`<mac_user>` 換成 `whoami` 輸出）
   - `NEXTAUTH_URL=http://localhost:3000`
   - `NEXTAUTH_SECRET=` 用 `openssl rand -base64 32` 產生至少 32 字元
   - `ADMIN_EMAIL=admin@example.com`
   - `ADMIN_PASSWORD=Abc12345!Abc12345!`（或自訂，登入時用這組）
4. **建表 + 建立/重置 Admin**（二選一）：
   ```bash
   npx prisma db push
   npx tsx scripts/reset-admin.ts
   ```
   或一鍵：
   ```bash
   npm run db:init
   ```
   終端應出現 `Admin created` 或 `Admin reset`。
5. **（可選）Demo 資料**：可預約規則 + 範例案例：
   ```bash
   npm run db:seed
   ```
   **注意**：Admin 帳號不由 seed 建立，一律用 `scripts/reset-admin.ts`。

### 3. 一鍵本機初始化（Homebrew Postgres 推薦）

若已安裝 `postgresql@16`，在專案根目錄**執行一條指令**即可（PATH → 啟動 Postgres → 建立 role/DB → 寫入 .env → 建表與 Admin）：

```bash
cd ~/Desktop/3DVR && bash scripts/local-init.sh
```

執行後應看到 `Admin created` 或 `Admin reset`。接著執行 `npm run dev`，用 .env 的 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 登入 http://localhost:3000/admin/login ，**登入成功會進入 /admin**（不會回宣傳頁）。

### 4. 啟動

```bash
npm run dev
```

- 前台：http://localhost:3000  
- 後台：http://localhost:3000/admin → 用 .env 的 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 登入

## 業務規則（系統已實作）

1. **無丈量不接設計**：後台未建立「丈量拍片」事件前，案件狀態不可選「設計中」。
2. **現場影片必拍**：丈量完成時須勾選「影片已拍」才能將狀態改為「丈量完成」。
3. **預算只做粗估**：交付物為粗估預算清單（文案固定，無詳估選項）。
4. **電話 / 丈量 / 佔用零衝突**：所有事件（含 buffer）不得重疊；同一 30 分鐘格不可被重複預約。

## 主要路由

| 路徑 | 說明 |
|------|------|
| `/` | 首頁（亮點、價格、案例、預約表單） |
| `/book` | 獨立預約頁 |
| `/booking/success` | 預約成功頁 |
| `/admin` | 後台儀表板（需登入） |
| `/admin/login` | 後台登入 |
| `/admin/bookings` | 預約列表 |
| `/admin/bookings/[id]` | 預約詳情（訪談確認、安排丈量） |
| `/admin/availability` | 可預約時段、Blackout、BLOCK 佔用 |
| `/admin/cases` | 案例 CRUD |

## 本機 / 線上初始化 Admin（含重置密碼）

- **Admin 不由 seed 建立**，一律用腳本 `scripts/reset-admin.ts`，從 .env 讀取 `ADMIN_EMAIL` / `ADMIN_PASSWORD`。
- **本機**：Postgres.app（或本機 Postgres）→ `createdb 3dvr` → .env 設好 `DATABASE_URL` 與 NEXTAUTH_*、ADMIN_* → `npm run db:init`（或 `npx prisma db push` + `npx tsx scripts/reset-admin.ts`）→ `npm run dev` → 用 ADMIN_EMAIL / ADMIN_PASSWORD 登入 /admin/login。
- **重置 Admin 密碼**：改 .env 的 `ADMIN_PASSWORD`，在專案根目錄執行：
  ```bash
  npx tsx scripts/reset-admin.ts
  ```
  若該 email 已存在會更新密碼；不存在會建立。終端會顯示 `Admin created` 或 `Admin reset`。

## 上線（Vercel + Neon）

**工具集中**：本機用 Postgres.app，上線只用 **Neon** 一家（不用 Supabase/Railway）。

1. **Neon** 開一個 project，取得連線字串（結尾加 `?sslmode=require`）。
2. **Vercel** 專案環境變數（Production）設定：
   - `DATABASE_URL` = Neon 連線字串（含 sslmode=require）
   - `NEXTAUTH_URL` = 正式域名（如 `https://xxx.vercel.app`）
   - `NEXTAUTH_SECRET` = 與本機同一組或新產生（≥32 字元）
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` = 後台帳密
3. **上線 DB 初始化**（推薦在本機執行，連到 Neon）：
   - 暫時把本機 .env 的 `DATABASE_URL` 改成 Neon 連線字串，或另開 `.env.production` 僅給此步驟用。
   - 在專案根目錄執行：
     ```bash
     npm run db:init
     ```
   - 會執行 `prisma db push` + `reset-admin.ts`，Neon 會有表與 Admin。
4. 部署後到線上 `/admin/login` 用上述帳密登入驗證。

## 驗收清單（交付時逐條打勾）

- [ ] 本機 `npx prisma db push` 無錯
- [ ] 本機 `npx tsx scripts/reset-admin.ts` 回傳 `Admin created` 或 `Admin reset`
- [ ] 本機能登入 /admin/login 並進入後台
- [ ] .env 無重複 NEXTAUTH_SECRET、無引號包住值
- [ ] 上線後 DATABASE_URL 指向 Neon（非 localhost）
- [ ] 線上能登入 /admin/login
- [ ] 在後台「案例管理」上傳/編輯案例；必要時在「可預約時段」設定 Blackout 或 BLOCK

## 故障排除

| 錯誤 | 原因 | 處理方式 |
|------|------|----------|
| `P1001: Can't reach database server at localhost:5432` | PostgreSQL 沒在跑 | 先啟動 Postgres.app（開啟 App）或 `brew services start postgresql@16`，再執行 `npm run db:init`。 |
| `P1010: User was denied access on the database` | 資料庫 `3dvr` 還沒建立，或 DATABASE_URL 帳號/密碼不對 | 先建立資料庫：`export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"` 後執行 `createdb 3dvr`，或執行 `bash scripts/create-db.sh`。本機 Homebrew 請用 `postgresql://你的Mac使用者名@localhost:5432/3dvr?schema=public`（**不要密碼**）。 |
| `createdb: command not found` | Homebrew 的 postgresql@16 未加入 PATH | 執行 `export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"`，再執行 `createdb 3dvr`。 |
| 登入 /admin/login 失敗（帳密正確仍不行） | DB 裡沒有該 Admin 或密碼沒寫入 | 執行 `npx tsx scripts/reset-admin.ts`（會依 .env 的 ADMIN_EMAIL / ADMIN_PASSWORD 建立或重設密碼）。 |

---

產品需求與 PRD 依你與 GPT 整理之「前期信息搜集→確認清單」與「引流官網＋預約系統＋後台表單＋零衝突排程」規格實作。
