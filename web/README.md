# MoneyShield Youth Web

Next.js 16.5.1、React 19.3.1、TypeScript 的靜態前端；入口 `app/page.tsx`，互動工作區為 `app/workspace.tsx`。沒有後端或外部 API。

## 指令

前置需求：Node.js 24、pnpm 11（packageManager：11.16.0）。在此目錄執行：

```sh
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
export pnpm_config_verify_deps_before_run=false
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

2026-12-12 以 Node 24.16.0／pnpm 11.16.0 執行上述四項通過，原生測試 19 項。pnpm 11 預設執行前的依賴檢查可能嘗試重裝，非 TTY 會中止；這裡停用該自動動作以保留現有依賴。新環境先執行 `pnpm install --frozen-lockfile`（本輪未重裝）。

`pnpm build` 使用 `output: "export"` 生成 `out/`。`node_modules/`、`.next/`、`out/` 均不提交；保留 `out/` 與 `node_modules/` 供試用。`pnpm dev` 的設定為 localhost:4312，此輪沒有啟動額外測試服務。無需環境變數、憑證或付費服務；目前不部署。

## 功能與計算

- `lib/scenarios.ts`：三個 TWD 接案情境，四步決策。訂金為原報價 40%，追加費須選擇確認加價，分期於月底先收待收額的一半並增加一小時工時；訂金與分期金額取整數四捨五入。
- 現金＝起始現金＋實收－已付成本；議定總額＝實收＋待收。實際時薪＝（議定總額－成本）÷工時，包含尚未收到的款項，不能視為已到手收入；零工時顯示「—」。
- `lib/storage.ts`：情境分別保留路徑、歷程與比較基準。回上一步或重玩時保存原路徑，相同路徑不重複；比較呈現各自最新步驟的累計結果，不一定都是完整四步。
- `lib/quote.ts`：報價＝（製作工時＋修改輪次×每輪工時）×時薪＋直接成本。工時費與成本分別四捨五入至 TWD 整元／USD 美分，再以總額計算訂金；尾款為總額減訂金。使用整數比例計算避免二進位小數造成進位偏差；0.29 小時×750 TWD＝218，0.29×125.50 USD＝36.40。
- 輸入最多兩位小數；修改輪次與尾款天數為整數。成本、修改輪次與每輪工時允許 0；製作工時和時薪至少 0.01。其餘上下限見 `fieldLimits`，無效輸入不產生報價、停用匯出。
- TXT 下載包含報價與檢核狀態；列印／PDF 呼叫瀏覽器列印並套用列印樣式，沒有獨立 PDF 產生器。

## 保存與驗證邊界

localStorage key 為 `moneyshield-youth:v1`，保存語言、視圖、三情境進度、報價及檢核；確認重設回復預設工作區。損毀 JSON 回復預設，無效路徑／歷程會過濾，比較基準會依原歷程索引重映射。報價字串還原後仍經報價驗證。儲存受阻時顯示警示與中英「僅限本次練習」標籤，仍可在記憶體中操作。

`tests/*.test.ts` 覆蓋三情境帳務／現金／工時、所有完整二元決策組合的帳目守恆、訂金、路徑保存去重與還原、損毀資料、報價驗證與進位。本輪未重新執行瀏覽器驗收；主管已驗桌機／手機、中英、比較、報價、TXT、列印樣式、重設與 axe，新加入的儲存失敗標籤須另行重驗。沒有真人測試、跨瀏覽器完整測試或正式競賽驗收。

課程來源與展示限制見 [competition.md](../docs/competition.md)。
