# 系統架構與元件邊界

## 架構原則

- Repository 預設為單一 Git repository，只有根目錄可擁有 `.git/`。
- `web/`、`app/`、`cms/`、`backend/`、`worker/` 等 component 本身就是 framework root；manifest 與 lockfile 直接位於該目錄。
- 不建立 project-name 或 framework-name wrapper。跨 component 共用程式碼只有在至少兩個真實使用者存在時才放入 `packages/`。
- 未指定技術時採公司基線：Node.js 24 LTS、TypeScript、pnpm、Next.js、React Native with Expo、Payload CMS、NestJS 與 PostgreSQL。
- 學生因競賽、既有 starter、硬體、授權或團隊能力採不同技術時，以核准 Profile 記錄的選型為準。
- 本機 Docker Compose project 固定為 `moneyshield_youth`。
- 主要 Compose 檔明確設定頂層 `name: moneyshield_youth`，service 使用責任角色且原則上不設定 `container_name`。



## 已核准元件

- `web/`：Web 前端；framework=`Next.js`；package_manager=`pnpm`；technology_source=`specified`。

## 結構例外

無；使用公司固定 component root。

## 跨元件與信任邊界

- UI 可見性不是授權；秘密、資料庫、重要外部 API 與高風險操作由可信任的 backend／platform 邊界持有。
- 新增 component、改變 framework／runtime／package manager、移動責任或建立新的外部服務前，先更新本文件與 Profile 並取得批准。

## 專案限制

- 進度只存於本機，不收集個資或連接付費服務。

## 目前實作（2026-12-12）

- 單一 `web/` Next.js 靜態匯出，`app/page.tsx` 載入 client 工作區；沒有 API、伺服器資料庫或付款整合。
- `app/practice.tsx` 呈現決策與比較，`app/quote-tool.tsx` 提供報價及本機匯出；`lib/scenarios.ts`、`lib/quote.ts`、`lib/storage.ts` 分別處理帳目、報價、狀態還原。
- localStorage 是使用者可編輯且可能受阻的本機儲存，不能當可信任資料來源。還原會檢查結構、過濾歷程並重映射比較索引；報價輸入另外驗證。儲存錯誤不阻擋記憶體中的操作，但不保證重新載入後保留。
- 下載使用瀏覽器 Blob，PDF 透過瀏覽器列印；不向外傳送內容。無環境變數或秘密需求，不需 Docker 或其他元件。
- 詳細公式、精度與指令見 [web README](../web/README.md)。

## 下月預算（2026-12-13）

四步完成後，`app/budget-practice.tsx` 以該情境的月底現金和待收餘額呼叫 `lib/budget.ts`。試算只加當月實收、扣一次必要支出，另計儲蓄目標可達額。負餘額保留為缺口，仍未收到的款項不當作現金。此區只接受新臺幣整元，與自訂報價工具的幣別分開。

草稿與理解題選擇由 `app/workspace.tsx` 在記憶體管理。切換語言及往返報價頁保留，重玩、換案、重設或重新載入會清空。沒有擴充 `moneyshield-youth:v1`，預算與議價不寫入歷程、報價或報價匯出檔。

`lib/scenarios.ts` 的 `targetGaps` 分別算出議定金額超過預算及月底現金不足的部分，原有 `ledger` 計算不變。`lib/budget.ts` 的 `negotiatePayment` 先將待收款乘 95% 後四捨五入至整元，或保留原額，再交由 `nextMonthBudget` 試算。折讓已免付，不列入待收。`app/cash-worksheet.tsx` 使用同一套算式產生獨立的列印頁。支出或目標無效時不產生練習單。

## 接案前現金流檢查（2026-12-13）

`app/quote-tool.tsx` 將既有 `priceQuote` 結果帶入報價結果內的 `app/cash-check.tsx`。`lib/cash-check.ts` 將金額換為 TWD 整元或 USD 美分，按日排序並以固定同日順序計算現金餘額，另算最低訂金、上取整百分比與尾款安全到帳日。試算尾款日從開工日算起，公開報價的尾款期限從交付日算起。

試算欄位由檢查元件在記憶體中管理，沒有新增 `Workspace` 或 localStorage 欄位。切換幣別、離開報價、重設或重載均清除試算。TXT 使用原報價結果與送出檢核，列印樣式隱藏整個試算區。
