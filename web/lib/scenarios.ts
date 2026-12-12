export type Language = "zh-TW" | "en";
export type Localized = readonly [string, string];
export const tr = (lang: Language, text: Localized) => text[lang === "en" ? 1 : 0];

export const scenarios = [
  {
    id: "illustration",
    kind: ["插畫", "Illustration"],
    title: ["替獨立咖啡店畫一套插圖", "Illustrate for an indie café"],
    brief: ["一間街角咖啡店想為新品做三張插圖。你得先買素材，才能趕上兩週後的上架日。", "A neighborhood café needs three illustrations for a launch. You’ll need to buy supplies to deliver in two weeks."],
    scope: ["3 張插圖", "3 illustrations"],
    change: ["多畫一張社群用插圖", "one extra illustration for social media"],
    opening: 2500, low: 4600, full: 6200, cost: 900, hours: 12, extraCost: 250, extraHours: 4, extraFee: 1650,
  },
  {
    id: "editing",
    kind: ["剪輯", "Video editing"],
    title: ["剪一支品牌活動短片", "Cut a short campaign video"],
    brief: ["一個校園團隊寄來活動素材，想要一支 60 秒短片。開工要先處理音樂和儲存空間。", "A campus team sends footage for a 60-second video. Music and storage have to be paid for before the edit."],
    scope: ["60 秒短片", "60-second video"],
    change: ["加剪一個直式版本", "a vertical cut"],
    opening: 1800, low: 6500, full: 9200, cost: 2200, hours: 18, extraCost: 450, extraHours: 6, extraFee: 2400,
  },
  {
    id: "photography",
    kind: ["攝影", "Photography"],
    title: ["拍一組小店的商品照", "Shoot a shop’s product photos"],
    brief: ["手作店需要八張商品照。你得先租鏡頭、帶上背景紙，再到現場拍攝。", "A maker’s shop needs eight product photos. You’ll rent a lens and bring a backdrop to the shoot."],
    scope: ["8 張商品照", "8 product photos"],
    change: ["補拍兩款新品", "photos of two more products"],
    opening: 3000, low: 8200, full: 10800, cost: 3800, hours: 15, extraCost: 900, extraHours: 5, extraFee: 3000,
  },
] as const;

export type Scenario = (typeof scenarios)[number];
export type ScenarioId = Scenario["id"];
export type Choice = 0 | 1;
export type Metrics = {
  agreed: number;
  due: number;
  paid: number;
  hours: number;
  cost: number;
  cash: number;
  hourly: number | null;
};

export const practiceTargets = {
  illustration: { budget: 6_500, cash: 4_000 },
  editing: { budget: 9_000, cash: 3_500 },
  photography: { budget: 11_500, cash: 3_800 },
} satisfies Record<ScenarioId, { budget: number; cash: number }>;

export function targetGaps(id: ScenarioId, metrics: Pick<Metrics, "agreed" | "cash">) {
  const target = practiceTargets[id];
  return {
    overBudget: Math.max(0, metrics.agreed - target.budget),
    cashShortfall: Math.max(0, target.cash - metrics.cash),
  };
}
export const stages: readonly Localized[] = [
  ["報價", "Quote"], ["訂金", "Deposit"], ["變更", "Scope"], ["收款", "Payment"],
];

export function ledger(scenario: Scenario, path: readonly Choice[]): Metrics {
  const [quote, deposit, change, payment] = path;
  const base = quote === undefined ? 0 : quote === 0 ? scenario.low : scenario.full;
  const upfront = deposit === 1 ? Math.round(base * 0.4) : 0;
  const hasChange = change !== undefined;
  const agreed = base + (change === 1 ? scenario.extraFee : 0);
  const earlyPayment = payment === 1 ? Math.round((agreed - upfront) / 2) : 0;
  const paid = upfront + earlyPayment;
  const cost = (deposit === undefined ? 0 : scenario.cost) + (hasChange ? scenario.extraCost : 0);
  const hours = (deposit === undefined ? 0 : scenario.hours) + (hasChange ? scenario.extraHours : 0) + (payment === 1 ? 1 : 0);
  return {
    agreed, due: agreed - paid, paid, cost, hours,
    cash: scenario.opening + paid - cost,
    hourly: hours ? (agreed - cost) / hours : null,
  };
}
