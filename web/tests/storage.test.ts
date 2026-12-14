import assert from "node:assert/strict";
import { test } from "node:test";
import { ledger, scenarios, type Choice } from "../lib/scenarios.ts";
import { freshWorkspace, restoreWorkspace, savePath } from "../lib/storage.ts";

test("new workspaces open in English and honor saved language choices", () => {
  assert.equal(restoreWorkspace(null).lang, "en");
  for (const lang of ["zh-TW", "en"]) {
    assert.equal(restoreWorkspace(JSON.stringify({ ...freshWorkspace(), lang })).lang, lang);
  }
});

test("fresh workspaces do not share mutable progress, quote or checklist", () => {
  const first = freshWorkspace();
  first.practice.illustration.path.push(1);
  first.quote.cost = "0";
  first.checklist[0] = true;
  assert.deepEqual(freshWorkspace(), restoreWorkspace(null));
  assert.deepEqual(freshWorkspace().practice.illustration.path, []);
  assert.equal(freshWorkspace().quote.cost, "800");
  assert.equal(freshWorkspace().checklist[0], false);
});

test("save, deduplicate and restore alternative paths for comparison in all scenarios", () => {
  const state = freshWorkspace();
  state.lang = "en";
  state.view = "quote";
  state.scenario = "photography";
  state.quote.currency = "USD";
  state.checklist = [true, false, true, false];
  for (const scenario of scenarios) {
    const practice = state.practice[scenario.id];
    practice.path = [0, 0, 0, 0];
    Object.assign(practice, savePath(practice));
    assert.equal(practice.baseline, 0);
    const originalHistory = practice.history;
    const duplicate = savePath(practice);
    assert.equal(duplicate.history, originalHistory);
    assert.equal(duplicate.history.length, 1);
    // Rewind retains the saved result and allows a different current route.
    practice.path = [1, 1, 1, 1];
    const oldResult = ledger(scenario, practice.history[0]);
    const currentResult = ledger(scenario, practice.path);
    assert.ok(currentResult.cash > oldResult.cash);
    assert.ok(currentResult.hourly! > oldResult.hourly!);
  }
  const restored = restoreWorkspace(JSON.stringify(state));
  assert.deepEqual(restored, state);
  for (const scenario of scenarios) {
    const practice = restored.practice[scenario.id];
    Object.assign(practice, savePath(practice));
    assert.equal(practice.history.length, 2);
    assert.equal(practice.baseline, 1);
    practice.path = [0, 0, 0, 0];
    assert.equal(savePath(practice).baseline, 0);
  }
});

test("partial paths can be saved and compared at their current step", () => {
  const practice = { path: [1, 0] as Choice[], history: [] as Choice[][], baseline: null };
  const saved = savePath(practice);
  assert.deepEqual(saved, { history: [[1, 0]], baseline: 0 });
  assert.deepEqual(practice.history, []);
});

test("malformed JSON and non-object roots restore defaults", () => {
  for (const raw of [null, "", "{", "undefined", "null", "true", "12", '"text"', "[]"]) {
    assert.deepEqual(restoreWorkspace(raw), freshWorkspace(), String(raw));
  }
});

test("corrupt fields are filtered and baseline tracks original history indices", () => {
  const restored = restoreWorkspace(JSON.stringify({
    lang: "unknown", scenario: "unknown", view: "unknown",
    practice: {
      illustration: { path: [0, 1, 2], history: [null, [0], [], [1, 1], [1, 2], [0, 0, 0, 0, 0]], baseline: 3 },
      editing: { path: "01", history: [[true]], baseline: 0 },
      photography: { path: [1, 0], history: [[1]], baseline: 99 },
    },
    quote: { currency: "EUR", title: "x".repeat(120), cost: 500, hours: "9".repeat(30) },
    checklist: [true, 1, "true", false, true],
  }));
  assert.equal(restored.lang, "en");
  assert.equal(restored.scenario, "illustration");
  assert.equal(restored.view, "practice");
  assert.deepEqual(restored.practice.illustration, { path: [], history: [[0], [1, 1]], baseline: 1 });
  assert.deepEqual(restored.practice.editing, { path: [], history: [], baseline: null });
  assert.deepEqual(restored.practice.photography, { path: [1, 0], history: [[1]], baseline: null });
  assert.equal(restored.quote.currency, "TWD");
  assert.equal(restored.quote.title.length, 100);
  assert.equal(restored.quote.cost, "800");
  assert.equal(restored.quote.hours.length, 24);
  assert.deepEqual(restored.checklist, [true, false, false, false]);
});

test("unexpected nested types and discarded baselines never select a wrong comparison", () => {
  for (const value of [null, false, 1, "bad", []]) {
    assert.deepEqual(restoreWorkspace(JSON.stringify({ practice: value, quote: value, checklist: value })), freshWorkspace());
  }
  for (const baseline of [0, -1, "1", 100, null]) {
    const restored = restoreWorkspace(JSON.stringify({ practice: { illustration: { path: [1], history: [null, [0]], baseline } } }));
    assert.equal(restored.practice.illustration.baseline, null);
    assert.deepEqual(restored.practice.illustration.history, [[0]]);
  }
});
