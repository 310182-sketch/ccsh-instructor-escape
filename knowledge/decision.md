# 待處理的決策與阻礙

## GitHub 倉庫與登入（已解決）

- 狀態：使用者已完成 GitHub 與 Git Credential Manager 授權，建立 [公開遊戲倉庫](https://github.com/310182-sketch/ccsh-instructor-escape)、設定 Pages 的 GitHub Actions 來源，並已成功推送 `main`。
- 結果：Actions 的建置與測試已通過，並已發布及開啟[線上遊戲](https://310182-sketch.github.io/ccsh-instructor-escape/)；不把任何憑證寫進專案。

## Vercel 與 Neon 的專案授權

- 狀態：使用者已指定最終部署到 Vercel，線上多人及資料使用 Neon；目前沒有可用的 Vercel 登入或 Neon 資料庫連線設定。
- 建議：使用有權限的帳號建立或連接 Vercel 專案與 Neon PostgreSQL，將資料庫連線設定為 Vercel 伺服器端的 `DATABASE_URL` 環境變數。帳號登入和授權由使用者本人完成；不把密碼、連線字串或 token 寫入 Git。
- 不受阻的工作：先完成校園、多樓層、智慧教官及多人程式，使用替身儲存測試核心邏輯；授權後再測試真實資料庫和部署。
