# MoneyShield Youth

幫助初次接案的青年練習報價、範圍變更與現金流決策的本機展示原型。階段：競賽／展示；目前不部署，未設定 Git remote。

## 已實作功能

- 插畫、剪輯、攝影三個虛構情境，各有報價、訂金、追加工作、延後收款四步選擇。
- 即時計算議定金額、已收／待收款、成本、現金、工時與實際時薪；可回到先前步驟、保存原路徑並比較不同選擇。
- 自訂 TWD／USD 報價、修改工時、訂金和尾款期限，提供送出前檢核、TXT 下載與瀏覽器列印／另存 PDF。
- 繁體中文／英文、瀏覽器本機進度保存與確認重設；無帳號、後端、付款或外部 API。

## 本機使用與檢查

需要 Node.js 24 與 pnpm 11；manifest 鎖定 pnpm 11.16.0。在 `web/` 執行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

開啟 [接案練習室](http://localhost:4312/)。要檢查程式與製作靜態版本，執行以下指令。

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

2026-12-12 使用 Node.js 24.16.0 與 pnpm 11.16.0，依鎖定檔重新安裝後，四項檢查均通過，包含 19 項單元測試。網站輸出至 `web/out/`，無需帳號、API 金鑰或資料庫。

## 資料與限制

進度以 `moneyshield-youth:v1` 儲存在目前瀏覽器／來源的 localStorage；清除瀏覽資料、更換來源或瀏覽器可能遺失。儲存受阻會顯示警示與「僅限本次練習」，操作可繼續，資料不保證保留。請勿輸入個資或真實客戶內容；沒有跨裝置同步、備份與環境變數需求。

案例採用自編情境和練習金額，尚未經真人測試。工具僅供學習使用，不提供理財、稅務或法律建議。報價不包含稅、匯率轉換與合約效力。TXT 為純文字；PDF 由使用者瀏覽器的列印功能產生。

## 文件與來源

- [web 指令與計算規則](web/README.md)
- [範圍與驗證紀錄](docs/project-overview.md)
- [架構與保存邊界](docs/architecture.md)
- [展示流程、課程來源與限制](docs/competition.md)
- [專案 Profile](docs/project-profile.md)
- [開發與提交規則](AGENTS.md)

課程參考來源為 [CFPB Your Money, Your Goals toolkit](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_financial-empowerment_toolkit.pdf) 與 [NFTE EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/)。來源連結供課程脈絡參考，未在應用程式嵌入或轉載其教材，也未主張官方背書。競賽資格、當期規則與素材再利用授權尚待投件前確認；本階段不製作投件簡報或提交文件。
