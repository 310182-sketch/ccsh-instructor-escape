# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API、遊戲同步及 `vercel.json` 部署設定已推送；本機仍沒有 Vercel 專案或 Neon 連線字串，因此尚未部署 API，也無法驗證線上資料庫連線和雙瀏覽器同步。GitHub Pages 已顯示連線介面，但只支援單人模式。
- 建議：將倉庫匯入 Vercel，使用 Neon PostgreSQL 專案，將連線字串設成 Vercel 的 `DATABASE_URL` 環境變數（Preview 與 Production），再部署。API 會在第一次房間請求建立所需資料表；不要將連線字串提交到 Git。
- 不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、建置、既有測試、提交與推送均可先完成。

## GitHub 倉庫與登入

- 狀態：Git Credential Manager 登入完成；雙人連線與紀錄提交已推送至 [公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，GitHub Pages Actions 建置及部署成功，遠端 `main` 與本機一致。
- 後續：若之後更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
