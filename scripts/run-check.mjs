import assert from "node:assert/strict";
const BASE = process.env.CHECK_URL || "https://geargrouse.windseed.app";
const UA = { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36" };
const mode = process.argv[2] || "verify";

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: UA });
  return res;
}

if (mode === "verify") {
  const paths = [
    "/", "/zh", "/zh-tw", "/ja", "/ko", "/de", "/fr", "/es", "/pt", "/it", "/nl", "/pl", "/ru", "/tr", "/vi", "/id",
    "/compare", "/compare/booqable-vs-ezrentout",
    "/budget", "/budget/fleet-500i-5s-annual",
    "/guides", "/zh/guides",
    "/guides/equipment-and-tool-rental-software-pricing-2026",
    "/zh/guides/equipment-and-tool-rental-software-pricing-2026",
    "/pricing", "/export", "/submit", "/account",
    "/tools/booqable", "/tools/snipe-it-oss",
    "/privacy",
  ];
  let ok = 0;
  for (const p of paths) {
    const r = await get(p);
    assert.equal(r.status, 200, `Expected 200 on ${p}, got ${r.status}`);
    console.log(`[PASS] ${r.status} ${p}`);
    ok++;
  }
  console.log(`VERIFY COMPLETE: ${ok}/${paths.length}`);
} else {
  const h = await (await get("/api/health")).json();
  assert.equal(h.ok, true);
  assert.ok(h.count >= 140, `count=${h.count}`);
  console.log(`[PASS] SM-08 health count=${h.count} priced=${h.priced}`);

  const d = await (await get("/api/discovery/items")).json();
  assert.equal(d.ok, true);
  assert.equal(d.items.length, 6, `discovery=${d.items.length}`);
  console.log(`[PASS] SM-08 discovery active=${d.items.length}`);

  const nf = await get("/non-existent-gg-integration-check");
  assert.equal(nf.status, 404);
  assert.match(nf.headers.get("x-robots-tag") || "", /noindex/i);
  console.log("[PASS] SM-08 custom 404");

  const pro = await get("/api/export/workbook?mode=pro");
  assert.equal(pro.status, 401);
  console.log("[PASS] SM-08 pro workbook 401 gate");

  const sm = await get("/api/export/workbook?mode=sample&items=500&seats=5&cycle=annual");
  assert.equal(sm.status, 200);
  const buf = new Uint8Array(await sm.arrayBuffer());
  assert.ok(buf.byteLength > 5000 && buf[0] === 0x50 && buf[1] === 0x4b);
  console.log(`[PASS] SM-08 sample xlsx bytes=${buf.byteLength}`);
  console.log("INTEGRATION COMPLETE: 5/5");
}
