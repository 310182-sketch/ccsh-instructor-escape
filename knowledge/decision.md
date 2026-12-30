# 待處理的決策與阻礙

## Vercel 與 Neon 多人部署

- 狀態：雙人房間 API 和遊戲同步已寫入倉庫，但本機工作區沒有可用的 Vercel 專案設定或 Neon 連線字串，因此無法從這裡驗證線上資料庫連線、部署函式及雙瀏覽器同步。GitHub Pages 仍只提供靜態單人版。
- 建議：將倉庫匯入 Vercel，使用 Neon PostgreSQL 專案，將連線字串設成 Vercel 的 `DATABASE_URL` 環境變數（Preview 與 Production），再部署。API 會在第一次房間請求建立所需資料表；不要將連線字串提交到 Git。
- 不受阻的工作：雙人前端、房間 API、資料表定義、單人 fallback、建置、既有測試、提交與推送均可先完成。

## GitHub 倉庫與登入

- 狀態：使用者已登入 GitHub，並已建立 [公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)、設定本機遠端及 Pages 的 GitHub Actions 來源。這次 `git push origin main` 卡在 Git Credential Manager 認證；關閉互動提示後確認本機沒有可用的 GitHub 使用者名稱／憑證。提交 `68d4e37` 已留在本機 `main`，尚未推到遠端。
- 建議：在此電腦使用 Git Credential Manager 登入有該倉庫寫入權限的 GitHub 帳號，再執行 `git push origin main` 並驗證 Actions 與 Pages；不把任何憑證寫進專案。
- 不受阻的工作：繼續完成本機遊戲、測試、知識紀錄與提交。
