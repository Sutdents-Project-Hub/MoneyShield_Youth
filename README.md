<p align="center">
  <img src="docs/logo.png" width="195" alt="MoneyShield Youth">
</p>

# MoneyShield Youth

**讓第一次接案的青年，看懂報價和手上可用現金的差別。**

已完成 NFTE World Series of Innovation 2026–2027（Impact League）報名<br>
EverBank Smart Hustle Challenge · SDG 4 優質教育

[閱讀兩頁專題介紹（PDF）](docs/brief.pdf)

## 月底一樣有錢，為什麼月中卻付不出錢？

假設接了一件插畫案，扣掉已付的成本，月初手上剩下 1,350 元，還有 4,600 元案款沒收到。第 14 天要付 3,000 元。只改變收款日，結果會差多少？

| 案款到帳日 | 第 14 天付費時 | 月底餘額 |
| --- | ---: | ---: |
| 第 7 天 | 剩 2,950 元 | 2,950 元 |
| 第 21 天 | **缺 1,650 元** | 2,950 元 |

這是以新臺幣計算的練習案例，假設期間沒有其他收支。第二種情況要等到第 21 天才有足夠的錢，月底的數字看不出這段空窗。

## 孩子可以試著做哪些決定？

- **接案時**　從插畫、剪輯、攝影選一個案例，決定如何報價、收訂金、處理追加工作和延後付款。回頭改一個選擇，比較收入和工時。
- **談付款時**　用報價工具試算。以上面的例子來說，若開工先收四成，也就是 1,840 元，第 14 天付完費用還剩 190 元。
- **安排下個月時**　換一個收款日或儲蓄目標，看看哪一天會缺錢。也能把時間軸印成一張 A4，用紙筆推算。

> **和孩子聊聊**　如果客戶只能在第 21 天付尾款，你會怎麼跟對方談訂金？為什麼？

## 需要用到真實帳戶嗎？

練習使用虛構案例，不連接銀行，也不收付款。進度保存在目前的瀏覽器。接案前現金流試算不會存檔，也不會出現在匯出的報價單上。練習時請用虛構案名和金額。工具僅供學習，不提供理財、稅務或法律建議。

## 進一步了解

目前提供繁體中文與英文的網站原型，可在電腦本機執行，尚未公開部署。兩頁介紹可直接閱讀，當中的試辦規劃尚未經實地驗證。

[專題研究與試辦設計](docs/competition.md) · [功能與驗證範圍](docs/project-overview.md) · [離線閱讀版（下載 HTML 後開啟）](docs/brief.html)

<details>
<summary>開發與維護說明</summary>

使用 Node.js 24、pnpm 11.16.0 和 Next.js。從專案根目錄執行以下指令，無需設定環境變數或 API 金鑰。

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

啟動後開啟 <http://localhost:4312>。在 `web/` 執行以下檢查，靜態網站會輸出至 `web/out/`。

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

[網站說明](web/README.md) · [系統架構](docs/architecture.md) · [專案設定](docs/project-profile.md) · [協作規則](AGENTS.md)

課程參考 [CFPB 現金流預算工作表](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_cash_flow_budget_tool_2018-11_ADA.pdf) 與 [NFTE EverBank Smart Hustle Challenge](https://innovation.nfte.com/impact-challenges/everbank-smart-hustle-challenge/)。應用程式未嵌入或轉載教材，也未主張官方背書。

</details>
