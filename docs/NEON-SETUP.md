# 上線步驟：Vercel + Neon（一步一步做）

## 第一步：本機用 Neon 建好表與 Admin（只做一次）

1. 打開終端機。

2. 進入專案資料夾（複製貼上後按 Enter）：
   ```bash
   cd ~/Desktop/3DVR
   ```

3. 打開你的 `.env` 檔案（用 Cursor 或文字編輯器打開專案裡的 `.env`）。

4. 找到這一行（可能長得不太一樣）：
   ```bash
   DATABASE_URL=postgresql://jfai@localhost:5432/3dvr?schema=public
   ```

5. **整行**改成下面這樣，**把「你的Neon連線字串」換成你從 Neon 複製的那一整串**（不要留空格、不要加引號）：
   ```bash
   DATABASE_URL=你的Neon連線字串
   ```
   例如會長這樣：`DATABASE_URL=postgresql://帳號:密碼@ep-xxx.aws.neon.tech/neondb?sslmode=require`  
   存檔後關閉。

6. 在終端機執行（複製貼上後按 Enter）：
   ```bash
   npm run db:init
   ```

7. 看到最後出現 **`Admin created`** 或 **`Admin reset`** 就代表成功。  
   若失敗，把終端機整段錯誤訊息複製下來，給阿本或 GPT 看。

8. **重要**：若你本機還要跑本地 Postgres，把 `.env` 的 `DATABASE_URL` 改回本機的：
   ```bash
   DATABASE_URL=postgresql://jfai@localhost:5432/3dvr?schema=public
   ```
   （把 `jfai` 換成你 Mac 的使用者名）。  
   若本機不再用，可以不用改。

---

## 第二步：在 Vercel 設定環境變數

1. 打開瀏覽器，登入 [vercel.com](https://vercel.com)，進入你的 3DVR 專案。

2. 點上方的 **Settings**，左邊點 **Environment Variables**。

3. 依序新增下面這些（Name 和 Value 都要對，Production 要勾）：

   | Name | Value | 要勾 Production |
   |------|--------|-----------------|
   | DATABASE_URL | 貼上你的 Neon 連線字串（和 .env 用同一串） | ✅ |
   | NEXTAUTH_URL | 你的正式網址，例如 `https://你的專案名.vercel.app` | ✅ |
   | NEXTAUTH_SECRET | 用本機終端執行 `openssl rand -base64 32` 產生的那一串（或跟本機 .env 同一串） | ✅ |
   | ADMIN_EMAIL | `admin@example.com`（或你要的後台帳號） | ✅ |
   | ADMIN_PASSWORD | 你要的後台密碼（例如 `Abc12345!Abc12345!`） | ✅ |

4. 每一欄填完都按 **Save**。

---

## 第三步：部署

1. 在 Vercel 專案頁，點 **Deployments**。
2. 若剛改過環境變數，點最新一次部署右邊的 **⋯** → **Redeploy**，讓新變數生效。
3. 等部署完成（綠勾）。

---

## 第四步：驗證上線可登入

1. 打開：`https://你的專案名.vercel.app/admin/login`
2. 用你設定的 **ADMIN_EMAIL** 和 **ADMIN_PASSWORD** 登入。
3. 有進到後台畫面（/admin）就代表成功，可以開始用連結推廣、收集客戶資料。

---

## 安全提醒

- **Neon 連線字串裡有密碼**，不要貼到公開的地方、不要 commit 到 GitHub。
- 若密碼曾外流，到 Neon 後台改密碼，並在 Vercel 的 Environment Variables 裡把 `DATABASE_URL` 更新成新的連線字串。
