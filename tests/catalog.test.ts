import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { bySlug, estimateMonthly, items } from "../src/lib/catalog";
import en from "../src/lib/i18n/en";
import zh from "../src/lib/i18n/zh";
import { buildRentalWorkbook } from "../src/lib/workbook";
import { unzipSync } from "fflate";

test("catalog has unique slugs and >= 140 verified rental tools", () => {
  assert.ok(items.length >= 140, `items=${items.length}`);
  const slugs = new Set(items.map((x) => x.slug));
  assert.equal(slugs.size, items.length);
});

test("every catalog item has matching local logo and preview image", () => {
  for (const it of items) {
    assert.ok(fs.existsSync(path.join(process.cwd(), "public/media/items/logos", `${it.slug}.png`)), `missing logo ${it.slug}`);
    assert.ok(fs.existsSync(path.join(process.cwd(), "public/media/items/previews", `${it.slug}.jpg`)), `missing preview ${it.slug}`);
  }
});

test("tier_plus_user pricing matches Current RMS, HireHop, and EZRentOut verbatim", () => {
  const cur = bySlug.get("current-rms")!;
  assert.equal(estimateMonthly(cur, { items: 500, seats: 1, cycle: "monthly" }), 84.5);
  assert.equal(estimateMonthly(cur, { items: 500, seats: 5, cycle: "monthly" }), 294.5);
  const hh = bySlug.get("hirehop")!;
  assert.equal(estimateMonthly(hh, { items: 500, seats: 10, cycle: "monthly" }), 352);
  const ez = bySlug.get("ezrentout")!;
  assert.equal(estimateMonthly(ez, { items: 500, seats: 4, cycle: "annual" }), 399);
  assert.equal(estimateMonthly(ez, { items: 500, seats: 6, cycle: "annual" }), 439);
});

test("Rentman and Booqable pricing match live rendered rate cards", () => {
  const rm = bySlug.get("rentman")!;
  assert.equal(estimateMonthly(rm, { items: 500, seats: 5, cycle: "monthly" }), 134);
  const bq = bySlug.get("booqable")!;
  assert.equal(estimateMonthly(bq, { items: 500, seats: 5, cycle: "annual" }), 29);
  assert.equal(estimateMonthly(bq, { items: 500, seats: 5, cycle: "monthly" }), 35);
});

test("open source items estimate at $0 and carry clean SPDX licenses", () => {
  const oss = items.filter((it) => it.model === "oss");
  assert.ok(oss.length >= 12, `oss=${oss.length}`);
  for (const it of oss) {
    assert.equal(estimateMonthly(it, { items: 500, seats: 5, cycle: "annual" }), 0);
    assert.ok(it.oss?.license && it.oss.license !== "NOASSERTION", `bad license ${it.slug}`);
  }
});

test("compare pairs, budget scenarios, and guides resolve cleanly", () => {
  assert.ok(COMPARE_PAIRS.length >= 24);
  for (const cp of COMPARE_PAIRS) {
    assert.ok(bySlug.has(cp.a), `missing a ${cp.a}`);
    assert.ok(bySlug.has(cp.b), `missing b ${cp.b}`);
  }
  assert.ok(BUDGET_SCENARIOS.length >= 20);
  assert.equal(GUIDES.length, 4);
});

test("workbook generates valid xlsx zip with item and seat formulas", () => {
  const bytes = buildRentalWorkbook({ mode: "pro", inputs: { items: 500, seats: 5, cycle: "annual" } });
  const files = unzipSync(bytes);
  assert.ok(files["xl/worksheets/sheet2.xml"]);
  const xml = new TextDecoder().decode(files["xl/worksheets/sheet2.xml"]);
  assert.ok(xml.includes("Inputs!$B$4"));
});

test("sample workbook caps rows at 12", () => {
  const bytes = buildRentalWorkbook({ mode: "sample", inputs: { items: 500, seats: 5, cycle: "annual" } });
  const files = unzipSync(bytes);
  const xml = new TextDecoder().decode(files["xl/worksheets/sheet2.xml"]);
  assert.ok(!xml.includes("r=\"A16\""));
});

test("en and zh locale dictionaries have identical keys and placeholder parity", () => {
  const ek = Object.keys(en).sort();
  const zk = Object.keys(zh).sort();
  assert.deepEqual(zk, ek);
  for (const k of ek) {
    const ep = [...(en as Record<string, string>)[k].matchAll(/\{[a-zA-Z0-9_]+\}/g)].map((m) => m[0]).sort();
    const zp = [...(zh as Record<string, string>)[k].matchAll(/\{[a-zA-Z0-9_]+\}/g)].map((m) => m[0]).sort();
    assert.deepEqual(zp, ep, `placeholder mismatch on ${k}`);
  }
});
