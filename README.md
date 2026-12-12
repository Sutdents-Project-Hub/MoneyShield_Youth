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
# Homebrew 使用者可先指定 Node 24
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
# 已有 node_modules 時，避免 pnpm 執行 script 前自動重新安裝
export pnpm_config_verify_deps_before_run=false
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

上述檢查於 2026-12-12 通過；`pnpm test` 使用 Node 原生 TypeScript 測試，共 19 項。靜態輸出位於 `web/out/`，與 `web/node_modules/` 留供本機試用、不提交。新環境安裝使用 `pnpm install --frozen-lockfile`（此輪未重新安裝）。開發 script `pnpm dev` 設定為 `http://localhost:4312`，此輪未另開服務。

## 資料與限制

進度以 `moneyshield-youth:v1` 儲存在目前瀏覽器／來源的 localStorage；清除瀏覽資料、更換來源或瀏覽器可能遺失。儲存受阻會顯示警示與「僅限本次練習」，操作可繼續，資料不保證保留。請勿輸入個資或真實客戶內容；沒有跨裝置同步、備份與環境變數需求。

情境金額與反應皆為模擬，未經真人使用者測試；原型不構成理財、稅務或法律建議。報價不包含稅、匯率轉換與合約效力。TXT 為純文字；PDF 由使用者瀏覽器的列印功能產生。

## 文件與來源

- [web 指令與計算規則](web/README.md)
- [範圍與驗證紀錄](docs/project-overview.md)
- [架構與保存邊界](docs/architecture.md)
- [展示流程、課程來源與限制](docs/competition.md)
- [專案 Profile](docs/project-profile.md)
- [開發與提交規則](AGENTS.md)

課程參考來源為 [CFPB Your Money, Your Goals toolkit](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_financial-empowerment_toolkit.pdf) 與 [NFTE EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/)。來源連結供課程脈絡參考，未在應用程式嵌入或轉載其教材，也未主張官方背書。競賽資格、當期規則與素材再利用授權尚待投件前確認；本階段不製作投件簡報或提交文件。
