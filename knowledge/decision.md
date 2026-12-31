# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API、同步邏輯、Vercel 部署設定與輪詢競態保護已準備好，Vercel 工作區也已登入。Vercel 的 GitHub App 安裝頁使用 `yoursugargrandpa` 帳戶，但原始倉庫屬於 `310182-sketch`；將權限限縮為特定倉庫後，清單找不到該 repo。尚無 Vercel 專案或 Neon 資料庫，`DATABASE_URL` 與 `NEON_API_KEY` 也未設定。
- 建議：由 `310182-sketch` 倉庫擁有者登入 GitHub，將 Vercel App 安裝權限限縮到 `ccsh-instructor-escape`，再從 Vercel 匯入原始倉庫。避免改選「全部倉庫」或建立不同步的私人副本。之後在 Neon 建立 PostgreSQL 資料庫，把連線字串透過 Vercel 環境變數設成 `DATABASE_URL`（Preview 與 Production），再部署。部署後由兩個瀏覽器驗證建房、加入、位置及狀態同步、離線重連、房主交接與資料庫錯誤提示。
- 需使用者提供的條件：完成 `310182-sketch` 帳戶對 Vercel GitHub App 的特定倉庫授權；如該帳戶無法授權，需決定是否改用私人副本。既定的 Vercel + Neon 架構不需改變。
- 推薦操作：登入後執行 `vercel link` 連接專案，使用 `vercel env add DATABASE_URL` 設定 Preview 與 Production，再執行 `vercel --prod`。API 首次請求會初始化資料表。
- 已完成且不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、輪詢錯誤處理、自動化測試、建置設定與經驗回流。

## GitHub 倉庫與登入

- 歷史紀錄：雙人原型與前期經驗紀錄曾推送至[公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，GitHub Pages 的 Actions 建置及靜態部署成功。Pages 無法執行 Vercel 房間 API。這次 `main` 已同步至 `1fe5658`。
- 後續：若更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
