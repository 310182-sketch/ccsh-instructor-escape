# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API、同步邏輯、Vercel 部署設定與輪詢競態保護已準備好。Vercel 網頁已登入，但 GitHub App 安裝頁使用 `yoursugargrandpa` 帳戶，原始倉庫屬於 `310182-sketch`；限縮為特定倉庫後找不到目標 repo。Vercel CLI 另行檢查為未登入。尚無 Vercel 專案或 Neon 資料庫，`DATABASE_URL` 與 `NEON_API_KEY` 也未設定。`vercel.com/new` 可從本機資料夾建立專案；已由最新推送提交產生不含 `.git` 的 49 檔部署資料夾（874 KB），位於 `C:\Users\USER\Documents\Codex\2026-12-31\https-github-com-310182-sketch-ccsh\work\vercel-upload-787b51e`。瀏覽器自動化無法填入此資料夾，檔案欄位仍為空，沒有檔案送出或建立專案。
- 建議：目前先由使用者在已登入的 Vercel「New Project」頁面手動選取上述部署資料夾，建立本機來源專案；這不會連接 GitHub 自動部署。之後在 Neon 建立 PostgreSQL 資料庫，把連線字串透過 Vercel 環境變數設成 `DATABASE_URL`（Preview 與 Production），再部署。若要讓每次推送自動部署，請 `310182-sketch` 倉庫擁有者將 Vercel App 權限限縮至 `ccsh-instructor-escape` 後連接原始 repo；不要選「全部倉庫」或建立不同步的私人副本。部署後由兩個瀏覽器驗證建房、加入、位置及狀態同步、離線重連、房主交接與資料庫錯誤提示。
- 需使用者處理的條件：在 Vercel 頁面手動選取本機部署資料夾；如需 GitHub 自動部署，再由 `310182-sketch` 倉庫擁有者授權該 repo。既定的 Vercel + Neon 架構不需改變。
- 推薦操作：完成資料夾部署後，在 Neon 建立資料庫並於 Vercel 專案設定 `DATABASE_URL`（Preview 與 Production）；API 首次請求會初始化資料表。未來若使用 CLI，先執行 `vercel whoami` 確認 CLI 已登入；Vercel 網頁登入不會同步成 CLI 登入狀態。
- 已完成且不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、輪詢錯誤處理、自動化測試、建置設定與經驗回流。

## GitHub 倉庫與登入

- 歷史紀錄：雙人原型與前期經驗紀錄曾推送至[公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，GitHub Pages 的 Actions 建置及靜態部署成功。Pages 無法執行 Vercel 房間 API；後續更新持續推送至 `main`。
- 後續：若更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
