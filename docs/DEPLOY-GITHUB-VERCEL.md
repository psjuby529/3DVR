# 部署到 GitHub + Vercel（Moto阿本指令包）

## 目標

1. GitHub 建立 Private repo：**3DVR**
2. 把本機 `~/Desktop/3DVR` 專案推上去
3. Vercel Import Git repo 建 project 並部署
4. 設定 Vercel Production env（Neon + NextAuth）
5. 初始化 Neon DB（建表 + 建 admin），線上能登入 `/admin/login` 並能寫入 leads/events

---

## A) 本機：把 repo 推到 GitHub（解掉 refspec main）

**若從未設過 Git 身分**，先執行（把信箱與名字換成你的）：

```bash
git config --global user.email "你的信箱@example.com"
git config --global user.name "你的名字"
```

再整段複製貼上執行（一次貼完）：

```bash
cd ~/Desktop/3DVR

# 0) 確保 .env / .next 不會被提交
touch .gitignore
grep -q '^\.env$' .gitignore || echo '.env' >> .gitignore
grep -q '^\.next$' .gitignore || echo '.next' >> .gitignore

# 1) 初始化 git（若已初始化也不影響）
git init

# 2) 從 staging 移除不該提交的檔案（若曾被 add 過）
git rm -r --cached .next 2>/dev/null || true
git rm --cached .env .DS_Store 2>/dev/null || true

# 3) 加入檔案並建立第一個 commit（這一步最關鍵）
git add .
git commit -m "init 3DVR" || echo "Commit skipped (maybe nothing to commit)"

# 4) 強制切到 main（避免你在 master 或其他分支）
git branch -M main

# 5) 綁定遠端（確保指向正確 repo）
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/psjuby529/3DVR.git

# 6) 推上去
git push -u origin main
```

✅ **成功標誌**：最後會看到 `branch 'main' set up to track 'origin/main'` 或 push 的檔案列表。

---

## B) Vercel：建立 Project（不要輸入 3DVR 當 URL）

1. Vercel → **Add New** → **Project**
2. **Import Git Repository** → GitHub → 選 **psjuby529/3DVR** → **Import** → **Deploy**
3. 如果列表看不到 repo：到 Vercel **Settings** → **Integrations** → **GitHub** → **Manage access** → 勾選 **3DVR**

---

## C) Vercel：Production 環境變數（全部勾 Production）

在 Project → **Settings** → **Environment Variables** 新增：

| Name | Value | 勾選 |
|------|--------|------|
| DATABASE_URL | Neon 連線字串（含 sslmode=require） | Production |
| NEXTAUTH_URL | 你的正式網址（https://xxx.vercel.app） | Production |
| NEXTAUTH_SECRET | 一串長亂碼（≥32 字元） | Production |
| ADMIN_EMAIL | admin@example.com | Production |
| ADMIN_PASSWORD | 你設定的密碼 | Production |

存檔後：**Deployments** → 最新 → **⋯** → **Redeploy**

---

## D) 初始化 Neon DB（必須做一次，否則線上登入會一直失敗）

因為 `authorize()` 查 DB 的 user 表，所以 Neon 必須先建表 + 寫入 admin。

**做法（在本機做一次即可）：**

1. 把 `~/Desktop/3DVR/.env` 的 **DATABASE_URL** 暫時改成 Neon 的連線字串（帶 sslmode=require）
2. 執行：
   ```bash
   cd ~/Desktop/3DVR
   npm install
   npm run db:init
   ```
3. 看到 **Admin created** 或 **Admin reset** 即成功
4. 之後把 .env 的 DATABASE_URL 改回本機或保持不動都行（上線用 Vercel env）

---

## E) 驗收（必須截圖/錄屏）

1. 線上打開：**https://xxx.vercel.app/admin/login** 能登入進入後台
2. 前台 **/book** 建一筆預約
3. 後台 **/admin/bookings** 看得到這筆預約（表示 DB 寫入成功）
