# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API 和遊戲同步已寫入倉庫，但本機工作區沒有可用的 Vercel 專案設定或 Neon 連線字串，因此無法從這裡驗證線上資料庫連線、部署函式及雙瀏覽器同步。GitHub Pages 仍只提供靜態單人版。
- 建議：將倉庫匯入 Vercel，使用 Neon PostgreSQL 專案，將連線字串設成 Vercel 的 `DATABASE_URL` 環境變數（Preview 與 Production），再部署。API 會在第一次房間請求建立所需資料表；不要將連線字串提交到 Git。
- 不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、建置、既有測試、提交與推送均可先完成。

## GitHub 倉庫與登入

- 狀態：Git Credential Manager 登入完成；雙人連線提交 `d4c064e` 已推送至 [公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)，遠端 `main` 與本機一致。GitHub Pages Actions 正在執行。
- 後續：若之後更換電腦或 GitHub 帳號，重新用 Git Credential Manager 登入；不要把任何憑證寫進專案。
