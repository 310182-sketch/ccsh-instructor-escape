# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API、同步邏輯、Vercel 部署設定與輪詢競態保護已準備好；目前環境沒有 `VERCEL_TOKEN`、`DATABASE_URL` 或 `NEON_API_KEY`，也沒有 Vercel CLI 登入資料。尚未找到可連用的 Vercel 專案或 Neon 資料庫，因此不能代替帳戶持有人建立資源、設定伺服器環境變數或完成雲端雙瀏覽器驗證。
- 建議：使用有權限的 Vercel 帳戶登入 CLI 並連接此 GitHub 倉庫；在 Neon 建立 PostgreSQL 資料庫，把連線字串透過 Vercel 專案的環境變數設定為 `DATABASE_URL`（至少 Preview、Production），再部署 Production。連線字串不要提交到 Git。部署後由兩個瀏覽器驗證建房、加入、位置及狀態同步、離線重連、房主交接與資料庫錯誤提示。
- 需使用者提供的條件：完成 Vercel/Neon 帳戶授權，或在此環境提供不寫入版本庫的部署登入方式；不需要更改既定的 Vercel + Neon 架構。
- 推薦操作：登入後執行 `vercel link` 連接專案，使用 `vercel env add DATABASE_URL` 設定 Preview 與 Production，再執行 `vercel --prod`。API 首次請求會初始化資料表。
- 已完成且不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、輪詢錯誤處理、自動化測試、建置設定、經驗回流與推送。

## GitHub 倉庫與登入

- 狀態：Git Credential Manager 登入完成；雙人連線與紀錄提交已推送至 [公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，GitHub Pages Actions 建置及部署成功，遠端 `main` 與本機一致。
- 後續：若之後更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
