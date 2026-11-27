# 一株浮世 — 李憶銖（一株）

以 React、TypeScript、Tailwind CSS 與 Supabase 打造的響應式個人創作者網站，包含李憶銖（一株）的個人履歷、劇場與影視作品集、聯絡表單，以及以 Supabase Auth/RLS 保護的管理後台。另保留浮世繪藝術介紹與 Supabase 管理的作品專區。

履歷首頁為 `/resume`，作品集為 `/portfolio`。所有劇場演出、劇本、影視及其他文字作品，都可以從履歷點入對應的作品集紀錄。

## 本機啟動

需求：Node.js 18 或更新版本；一個 Supabase 專案。

```powershell
npm install
Copy-Item .env.example .env.local
```

編輯 `.env.local`：

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<Supabase project anon/public key>
```

使用 Supabase 專案的 **Project URL** 與 **anon/public key**。絕不可將 `service_role` key 放入以 `VITE_` 開頭的變數或任何前端程式碼。

在 Supabase Dashboard → **SQL Editor** 執行 [`supabase/schema.sql`](./supabase/schema.sql)，再於專案根目錄執行：

```powershell
npm run dev
```

初始作品、分類、消息、網站設定與 Storage bucket 都由 SQL 初始化。網站首次設定時會以公開資料表讀取這些內容；自行加的圖片則存進 Supabase `artworks` bucket。

## 建立第一位管理員

1. 在 Supabase Dashboard → **Authentication → Users** 建立管理員帳號（設定 email 與密碼）。請勿開放公開註冊。
2. 複製該使用者的 UUID，在 SQL Editor 執行：

   ```sql
   update public.profiles set role = 'admin' where id = '<Auth user UUID>';
   ```

3. 前往 `/admin` 使用該帳號登入。忘記密碼功能會寄送 Supabase Auth 密碼重設連結；請先在 Authentication 設定寄件網域與 SMTP。
4. 管理員可在 Supabase Auth 邀請同事；新帳號預設是 `visitor`，要授予編輯權限時，以管理員帳號執行 `update public.profiles set role = 'editor' where id = '<Auth user UUID>';`。編輯者可管理作品、消息及聯絡訊息；網站設定、分類及刪除聯絡訊息限管理員。

## 功能

- 首頁、品牌理念、分類與關鍵字篩選的作品集、作品詳情與聯絡頁。
- 聯絡表單有前端與資料庫長度驗證；提交資料直接寫入 Supabase。
- 管理後台 Dashboard、作品／分類／消息 CRUD、公開/草稿切換、精選設定、圖片上傳、聯絡訊息讀取與已讀標記、網站設定。
- Supabase Auth 工作階段、管理員/編輯者角色檢查及資料庫 RLS；沒有 Service Role Key。
- 和紙色系、原創 SVG 木刻風插畫、Noto Serif TC 與 Playfair Display、行動版導覽及響應式版面。
- Supabase 尚未設定或讀取失敗時顯示明確提示；尚無資料時顯示空狀態。

## 部署

1. 建立 Supabase 專案，執行 `supabase/schema.sql`，依上方步驟建立並授權管理員。
2. 將專案推送至 Git 託管服務，於 Vercel、Netlify 或 Cloudflare Pages 建立 Vite 專案部署。
3. 設定建置命令 `npm run build`、輸出目錄 `dist`，並加入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
4. Vercel 使用專案內的 [`vercel.json`](./vercel.json)；Netlify 使用 `public/_redirects` 自動提供 SPA fallback，確保 `/resume`、`/portfolio`、`/artworks/*`、`/news/*`、`/admin` 直接載入不會 404。
5. 在 Supabase Auth 設定正式網站 URL、允許的 Redirect URLs 及寄件服務；登入與重設密碼需要正確的正式網域。
6. 執行 `npm run lint`、`npm run typecheck`、`npm run build` 驗證部署產物。

## 資料與安全

`supabase/schema.sql` 建立需求中的 `profiles`、`artworks`、`categories`、`news`、`contact_messages`、`site_settings` 六張資料表，並加入管理操作紀錄表、外鍵、索引、時間戳記與稽核觸發器、Storage bucket 與政策。新 Auth 使用者的角色預設為 `visitor`，沒有自行授予權限的路徑。公開讀取只限已發布的作品與消息；管理寫入以資料庫角色函式與 RLS 判定，不依賴前端隱藏控制項。聯絡訊息不公開讀取，只有工作人員能檢視；刪除訊息僅管理員可執行。

網站設定供匿名訪客讀取，僅儲存公開內容。**不要把密碼、API secret、私密聯絡資料或其他秘密存入 `site_settings`**。RLS 無法取代 Supabase Auth 的強密碼、管理員 MFA、SMTP 與正式環境網域設定。
