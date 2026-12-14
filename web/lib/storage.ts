import { scenarios, type Choice, type Language, type ScenarioId } from "./scenarios.ts";
import { defaultQuote, fields, type QuoteInput } from "./quote.ts";

export const storageKey = "moneyshield-youth:v1";
type Practice = { path: Choice[]; history: Choice[][]; baseline: number | null };
export type Workspace = {
  lang: Language;
  scenario: ScenarioId;
  view: "practice" | "quote";
  practice: Record<ScenarioId, Practice>;
  quote: QuoteInput;
  checklist: boolean[];
};
const freshPractice = (): Practice => ({ path: [], history: [], baseline: null });

export const freshWorkspace = (): Workspace => ({
  lang: "en", scenario: "illustration", view: "practice",
  practice: { illustration: freshPractice(), editing: freshPractice(), photography: freshPractice() },
  quote: { ...defaultQuote }, checklist: [false, false, false, false],
});

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function isPath(value: unknown): value is Choice[] {
  return Array.isArray(value) && value.length <= 4 && value.every((choice) => choice === 0 || choice === 1);
}

export function savePath(practice: Practice) {
  const index = practice.history.findIndex((path) => path.join() === practice.path.join());
  return index === -1
    ? { history: [...practice.history, practice.path], baseline: practice.history.length }
    : { history: practice.history, baseline: index };
}

export function restoreWorkspace(raw: string | null): Workspace {
  const state = freshWorkspace();
  if (!raw) return state;
  let data: Record<string, unknown>;
  try {
    data = object(JSON.parse(raw));
  } catch {
    return state;
  }

  if (data.lang === "zh-TW") state.lang = "zh-TW";
  if (data.view === "quote") state.view = "quote";
  const selected = scenarios.find((scenario) => scenario.id === data.scenario);
  if (selected) state.scenario = selected.id;

  const saved = object(data.practice);
  for (const { id } of scenarios) {
    const practice = object(saved[id]);
    const indexed = Array.isArray(practice.history) ? Array.from(practice.history.entries()) : [];
    const valid = indexed.filter((entry): entry is [number, Choice[]] => isPath(entry[1]) && !!entry[1].length);
    const baseline = valid.findIndex(([index]) => index === practice.baseline);
    state.practice[id] = {
      path: isPath(practice.path) ? practice.path : [],
      history: valid.map(([, path]) => path),
      baseline: baseline === -1 ? null : baseline,
    };
  }

  const quote = object(data.quote);
  if (quote.currency === "USD") state.quote.currency = "USD";
  if (typeof quote.title === "string") state.quote.title = quote.title.slice(0, 100);
  for (const field of fields) {
    if (typeof quote[field] === "string") state.quote[field] = quote[field].slice(0, 24);
  }
  const checks = data.checklist;
  if (Array.isArray(checks)) state.checklist = state.checklist.map((_, index) => checks[index] === true);
  return state;
}
