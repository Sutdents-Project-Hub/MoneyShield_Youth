# MoneyShield Youth

[兩頁備賽報告 PDF](docs/brief.pdf) · [手機閱讀版](docs/brief.html) · [研究與驗證依據](docs/competition.md)

青年接案現金流的本機展示原型，幫助初次接案者練習報價、範圍變更與收款決策。[原始碼](https://github.com/Sutdents-Project-Hub/MoneyShield_Youth)已公開，網站尚未部署。

## 已實作功能

- 插畫、剪輯、攝影三個虛構情境，各有報價、訂金、追加工作、延後收款四步選擇。可同時挑戰客戶預算上限與自己月底的現金目標。
- 即時計算議定金額、已收／待收款、成本、現金、工時與實際時薪；可回到先前步驟、保存原路徑並比較不同選擇。
- 走完四步後按「試做下月預算」。選擇尾款到帳時間、必要支出及儲蓄目標，比較月中缺口與月底餘額，並可重答理解題。另可按「挑戰客戶議價」，比較提早收取 95% 尾款與延後全收，或列印含反摺答案的 A4 現金流練習單。預算和議價只在當次頁面保留，重玩、換案或重新整理會重設。
- 自訂 TWD／USD 報價、修改工時、訂金和尾款期限，提供送出前檢核、TXT 下載與瀏覽器列印／另存 PDF。報價結果可展開接案前現金流檢查，試算議定金額、開工訂金和尾款時間，找出先收多少、最晚何時收款才不短缺。
- 繁體中文／英文、瀏覽器本機進度保存與確認重設；無帳號、後端、付款或外部 API。

## 本機使用與檢查

需要 Node.js 24 與 pnpm 11；manifest 鎖定 pnpm 11.16.0。在 `web/` 執行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

開啟 [青年接案現金流](http://localhost:4312/)。要檢查程式與製作靜態版本，執行以下指令。

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

2026-12-13 使用 Node.js 24.16.0 與 pnpm 11.16.0，四項檢查均通過，包含 36 項單元測試。網站輸出至 `web/out/`，無需帳號、API 金鑰或資料庫。

## 資料與限制

進度以 `moneyshield-youth:v1` 儲存在目前瀏覽器／來源的 localStorage；清除瀏覽資料、更換來源或瀏覽器可能遺失。儲存受阻會顯示警示與「僅限本次練習」，操作可繼續，資料不保證保留。公開報價請使用不含個資的案名。接案前試算可填金額與收支日，在報價頁面記憶體中即算即用，離開報價、切換幣別、重設或重載頁面即清除，報價列印和 TXT 排除試算欄位及結果。沒有跨裝置同步、備份與環境變數需求。

案例採用自編情境和練習金額，尚未經真人測試。工具僅供學習使用，不提供理財、稅務或法律建議。報價不包含稅、匯率轉換與合約效力。TXT 為純文字；PDF 由使用者瀏覽器的列印功能產生。

## 文件與來源

- [web 指令與計算規則](web/README.md)
- [範圍與驗證紀錄](docs/project-overview.md)
- [架構與保存邊界](docs/architecture.md)
- [NFTE 評分表、展示算例、研究依據與送件清單](docs/competition.md)
- [專案 Profile](docs/project-profile.md)
- [開發與提交規則](AGENTS.md)

課程參考 [CFPB 現金流預算工作表](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_cash_flow_budget_tool_2018-11_ADA.pdf) 與 [NFTE EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/)。應用程式未嵌入或轉載教材，也未主張官方背書。已查閱 2026–27 公開規則，參賽資格、素材授權與平台欄位仍需投件前確認。
