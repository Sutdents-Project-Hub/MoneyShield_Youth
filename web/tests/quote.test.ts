import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultQuote, fieldLimits, fields, priceQuote, validate, type QuoteInput } from "../lib/quote.ts";

const quote = (overrides: Partial<QuoteInput> = {}) => ({ ...defaultQuote, ...overrides });

test("default quote includes revision time, direct costs, deposit and balance", () => {
  assert.deepEqual(priceQuote(quote()), { invalid: [], result: { total: 7800, cost: 800, deposit: 3120, balance: 4680, labor: 7000, totalHours: 14, terms: 14 } });
});

test("zero costs and zero revisions are valid; fractional labor rounds in currency units", () => {
  assert.deepEqual(priceQuote(quote({ cost: "0", revisions: "0", revisionHours: "0", hours: "0.29", rate: "750" })), {
    invalid: [], result: { total: 218, cost: 0, deposit: 87, balance: 131, labor: 218, totalHours: 0.29, terms: 14 },
  });
  assert.deepEqual(priceQuote(quote({ currency: "USD", cost: "0", revisions: "0", revisionHours: "0", hours: "0.29", rate: "125.50" })), {
    invalid: [], result: { total: 36.40, cost: 0, deposit: 14.56, balance: 21.84, labor: 36.40, totalHours: 0.29, terms: 14 },
  });
});

test("cost and labor round separately before the deposit is calculated", () => {
  const result = priceQuote(quote({ cost: "0.50", hours: "0.01", rate: "50", revisions: "0", deposit: "50", terms: "0" })).result;
  assert.deepEqual(result, { total: 2, cost: 1, deposit: 1, balance: 1, labor: 1, totalHours: 0.01, terms: 0 });
  assert.equal(priceQuote(quote({ currency: "USD", cost: "0.01", hours: "0.01", rate: "0.50", revisions: "0", deposit: "50" })).result?.total, 0.02);
});

test("deposit endpoints keep total equal to deposit plus balance", () => {
  assert.equal(priceQuote(quote({ deposit: "0" })).result?.deposit, 0);
  assert.equal(priceQuote(quote({ deposit: "100" })).result?.balance, 0);
  for (const currency of ["TWD", "USD"] as const) for (const deposit of ["0", "33.33", "100"]) {
    const result = priceQuote(quote({ currency, deposit })).result!;
    assert.equal(Math.round((result.deposit + result.balance) * 100), Math.round(result.total * 100));
  }
});

test("each numeric field enforces bounds and rejects malformed input", () => {
  for (const field of fields) {
    const [min, max] = fieldLimits[field];
    assert.equal(validate(field, String(min)), min);
    assert.equal(validate(field, String(max)), max);
    assert.equal(validate(field, String(max + 1)), null);
    for (const value of ["", " ", "-1", "+1", "NaN", "Infinity", "1e2", "0x10", "1,000", ".5", "1.", "1.234", "1\n2", "１２"]) {
      assert.equal(validate(field, value), null, `${field}: ${JSON.stringify(value)}`);
      assert.equal(priceQuote(quote({ [field]: value })).result, null);
      assert.ok(priceQuote(quote({ [field]: value })).invalid.includes(field));
    }
  }
  assert.equal(validate("hours", "0"), null);
  assert.equal(validate("rate", "0"), null);
  assert.equal(validate("cost", " 0.29 "), 0.29);
  assert.equal(validate("revisions", "1.5"), null);
  assert.equal(validate("terms", "1.5"), null);
  assert.deepEqual(priceQuote(quote({ hours: "", rate: "0", revisions: "1.1" })).invalid, ["hours", "rate", "revisions"]);
});

test("maximum allowed inputs produce finite amounts within safe integer precision", () => {
  const input = quote(Object.fromEntries(fields.map((field) => [field, String(fieldLimits[field][1])])));
  for (const currency of ["TWD", "USD"] as const) {
    const result = priceQuote({ ...input, currency }).result!;
    assert.equal(result.totalHours, 3000);
    assert.equal(result.total, 301000000);
    assert.equal(result.deposit, result.total);
    assert.equal(result.balance, 0);
    assert.ok(Number.isSafeInteger(result.total * 100));
  }
});
