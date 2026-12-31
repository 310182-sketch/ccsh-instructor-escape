# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API、同步邏輯、Vercel 部署設定與輪詢競態保護已準備好。Vercel GitHub App 安裝成功，但安裝在 `yoursugargrandpa` 個人帳戶；GitHub 安裝設定顯示 Vercel 可讀寫該帳戶「全部倉庫」，包含未來倉庫。遊戲 repo 屬於 `310182-sketch`，Vercel 搜尋仍顯示無結果，未連接遊戲 repo。Vercel CLI 另行檢查為未登入。尚無 Vercel 專案或 Neon 資料庫，`DATABASE_URL` 與 `NEON_API_KEY` 也未設定。`vercel.com/new` 可從本機資料夾建立專案；已由最新推送提交產生不含 `.git` 的 49 檔部署資料夾（874 KB），位於 `C:\Users\USER\Documents\Codex\2026-12-31\https-github-com-310182-sketch-ccsh\work\vercel-upload-787b51e`。瀏覽器自動化無法填入此資料夾，檔案欄位仍為空，沒有檔案送出或建立專案。
- 建議：要讓 GitHub 推送自動部署，由 `310182-sketch` 倉庫擁有者在該帳戶安裝 Vercel App，權限只限 `ccsh-instructor-escape`，然後從 Vercel 匯入該 repo。不要為了匯入而授權其他帳戶的全部倉庫。若 `yoursugargrandpa` 的全部倉庫存取不是刻意設定，請帳戶擁有者在 GitHub App 安裝設定收窄範圍；變更前先確認是否有其他 Vercel 專案依賴該安裝。若暫時不能連接 repo，備用方案是由使用者手動選取上述本機部署資料夾建立非 Git 連接專案。之後在 Neon 建立 PostgreSQL 資料庫，把連線字串透過 Vercel 環境變數設成 `DATABASE_URL`（Preview 與 Production），再部署；部署後由兩個瀏覽器驗證建房、加入、同步與重連。
- 需使用者處理的條件：建議先以 `310182-sketch` 帳戶登入 GitHub，並只授權 `ccsh-instructor-escape`；若不方便切換帳戶，改由 Vercel 頁面手動選取本機部署資料夾。若 `yoursugargrandpa` 的「全部倉庫」授權並非預期，需由該帳戶擁有者確認要收窄或保留；既定的 Vercel + Neon 架構不需改變。
- 推薦操作：完成資料夾部署後，在 Neon 建立資料庫並於 Vercel 專案設定 `DATABASE_URL`（Preview 與 Production）；API 首次請求會初始化資料表。未來若使用 CLI，先執行 `vercel whoami` 確認 CLI 已登入；Vercel 網頁登入不會同步成 CLI 登入狀態。
- 已完成且不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、輪詢錯誤處理、自動化測試、建置設定與經驗回流。

## GitHub 倉庫與登入

- 歷史紀錄：雙人原型與前期經驗紀錄曾推送至[公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，GitHub Pages 的 Actions 建置及靜態部署成功。Pages 無法執行 Vercel 房間 API；後續更新持續推送至 `main`。
- 後續：若更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
