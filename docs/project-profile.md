# 學生專案 Profile

## 基本資訊

- Project name：MoneyShield Youth
- Repository name：`MoneyShield_Youth`
- Project slug：`moneyshield-youth`
- Local Docker Compose project：`moneyshield_youth`
- Stage：`competition`
- 競賽狀態：已完成 NFTE WSI 2026–2027 報名，入圍及成績資訊未提供。
- Product type：`web`
- Bootstrap mode：`scaffold`
- Deployment：`none`
- Team collaboration：`true`
- Technology policy：未指定時採公司技術基線
- Structure exception：無；使用固定 component root

## 摘要

幫助初次接案的青年練習報價、訂金與尾款時點等現金流決策。

## 元件

- `web`：path=`web`，kind=`web`，framework=`Next.js`，package_manager=`pnpm`，quality=lint, typecheck, test, build，technology_source=`specified`

## 功能領域

- 接案情境
- 客戶預算和現金雙目標、下月預算、儲蓄與尾款折讓比較，附雙語紙本練習單
- TWD／USD 報價工具及接案前現金流檢查

## 專案限制

- 進度只存於本機，不收集個資或連接付費服務。

## 關注事項

- 練習案例使用虛構資料，區分實收、待收與資金缺口。下月預算與報價內的接案前現金流檢查僅供本輪試算；後者可自訂條件，無須填客戶資料。

## 假設

- 繁體中文與英文介面。

## 未決定事項

- 試辦方式與學習成效仍待驗證，詳見[競賽研究](competition.md)。

## 實作狀態（2026-12-13）

本機 Next.js 靜態原型已實作，品質檢查通過；bootstrap mode 保留原始 scaffold 記錄，不表示目前仍無程式。三情境、路徑比較、雙語、報價、接案前現金流檢查與匯出可展示，進度只存目前瀏覽器；無真人測試，網站尚未部署。詳見 [範圍與驗證](project-overview.md)。
