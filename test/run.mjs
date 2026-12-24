#!/usr/bin/env node
/**
 * pit-fundamentals-mcp, end to end over stdio against a local fake API.
 *
 *   npm install && npm test
 *
 * No network: the server is started with TRADINGAGENT_BASE_URL pointing at
 * an HTTP server in this process, with made-up rows. Checks that the row cap
 * keeps every metric's latest rows, that licence, company and history-depth
 * fields reach the tool output, that malformed dates are refused by the tool
 * schema, that search passes `market` on, and that an empty
 * TRADINGAGENT_API_KEY counts as unset (the demo key).
 */
import assert from "node:assert/strict";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const INDEX = path.join(HERE, "..", "index.js");

process.env.PIT_FUNDAMENTALS_MCP_NO_SERVE = "1";
const { recentRowsPerMetric, KNOWN_ISSUES } = await import(new URL("../index.js", import.meta.url).href);
delete process.env.PIT_FUNDAMENTALS_MCP_NO_SERVE;
const { MARKET_SEMANTICS, LINE_ITEM_CODES } = await import(new URL("../tools.js", import.meta.url).href);

let passed = 0, failed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ok  ${name}`); }
  catch (e) { failed++; console.log(`  FAIL ${name}\n       ${String(e.stack ?? e).split("\n").slice(0, 6).join("\n       ")}`); }
};

// 20 metrics x 50 periods = 1,000 rows, in the API's order (metric, then fy desc).
const METRICS = Array.from({ length: 20 }, (_, i) => (i === 17 ? "revenue" : i === 13 ? "net_income" : `m${String(i).padStart(2, "0")}`)).sort();
const ROWS = [];
for (const m of METRICS) {
  for (let k = 0; k < 50; k++) {
    const y = 2026 - Math.floor(k / 4), q = 4 - (k % 4);
    ROWS.push({ mkt: "US", t: "AAPL", c: "0000320193", m, fy: y, fp: `Q${q}`, end: `${y}-${String(q * 3).padStart(2, "0")}-28`, filed: `${y}-${String(q * 3).padStart(2, "0")}-30`, form: "10-Q", v: k, u: "USD" });
  }
}
const LICENCE = { name: "Trading Agent Data Free Licence", url: "https://www.tradingagentapp.com/licences/free", notice: "This is Free Data. Using it means you accept the Free Licence." };
const COMPANY = { name: "Apple", source: { register: "SEC EDGAR", id: "0000320193", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=10-K" } };
const DEPTH = { scope: "latest_fiscal_year_only", note: "Free tier: only the most recent fiscal year this company reported." };

const seen = [];
const auths = [];
const api = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  seen.push(u.pathname + u.search);
  auths.push(req.headers.authorization ?? null);
  const json = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  if (u.pathname === "/api/search") return json(200, { results: [{ ticker: "AAPL", name: "Apple", market: "US" }] });
  if (u.pathname !== "/api/v1/fundamentals") return json(404, { message: "not found" });
  const t = u.searchParams.get("ticker");
  if (!t) return json(200, { tier: "free", licence: LICENCE, evaluation: undefined, markets: ["US"], attribution: { US: "SEC EDGAR" } });
  if (u.searchParams.get("view") === "latest") {
    return json(200, { ticker: t, as_of: "2026-10-21", point_in_time: "…", full_history: false, history_depth: DEPTH, attribution: { US: "SEC EDGAR" }, licence: LICENCE, company: COMPANY, schema: { fp: "…" }, data: { revenue: { value: 1, fy: 2026, fp: "Q2", end: "2026-06-27", filed: "2026-07-31", form: "10-Q", unit: "USD", basis: "consolidated" } } });
  }
  return json(200, { ticker: t, as_of: "2026-10-21", point_in_time: "…", count: ROWS.length, full_history: true, attribution: { US: "SEC EDGAR" }, licence: LICENCE, company: COMPANY, schema: { fp: "…" }, data: ROWS });
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
const port = api.address().port;

// A minimal MCP client over stdio (newline-delimited JSON-RPC), started with
// the given TRADINGAGENT_API_KEY.
function startClient(key) {
  const child = spawn(process.execPath, [INDEX], {
    env: { ...process.env, TRADINGAGENT_BASE_URL: `http://127.0.0.1:${port}/api/v1`, TRADINGAGENT_API_KEY: key },
    stdio: ["pipe", "pipe", "inherit"],
  });
  let buf = "";
  const waiting = new Map();
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
    }
  });
  let nextId = 1;
  const rpc = (method, params) => new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => reject(new Error(`timeout on ${method}`)), 15_000);
    waiting.set(id, (m) => { clearTimeout(timer); resolve(m); });
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
  const initialize = async () => {
    const m = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } });
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
    return m;
  };
  const call = (name, args) => rpc("tools/call", { name, arguments: args });
  return { child, rpc, initialize, call };
}
const { child, rpc, initialize, call } = startClient("ta_test_fake_key");
const body = (m) => JSON.parse(m.result.content[0].text);

console.log("pit-fundamentals-mcp");
await test("initialize", async () => {
  const m = await initialize();
  assert.ok(m.result, JSON.stringify(m));
});

await test("recentRowsPerMetric keeps every metric's newest rows", () => {
  const { rows, per_metric } = recentRowsPerMetric(ROWS, 250);
  assert.equal(rows.length, 250);
  const metrics = new Set(rows.map((r) => r.m));
  assert.equal(metrics.size, 20);
  assert.ok(metrics.has("revenue") && metrics.has("net_income"));
  const rev = rows.filter((r) => r.m === "revenue");
  assert.equal(rev[0].fy, 2026, "newest revenue row kept");
  assert.deepEqual(per_metric.revenue, { returned: 12, of: 50 });
  // back in the API's order
  const order = rows.map((r) => ROWS.indexOf(r));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

await test("history: capped output names the cut and carries licence, company, depth", async () => {
  const out = body(await call("get_fundamentals_history", { ticker: "AAPL" }));
  assert.equal(out.returned, 250);
  assert.equal(out.truncated, true);
  assert.ok(out.data.some((r) => r.m === "revenue"));
  assert.equal(out.per_metric.revenue.of, 50);
  assert.equal(out.licence.url, LICENCE.url);
  assert.equal(out.company.source.id, "0000320193");
  assert.equal(out.full_history, true);
  assert.ok(out.attribution.US);
});

await test("latest: carries fp, licence, company and the free-tier depth", async () => {
  const out = body(await call("get_latest_fundamentals", { ticker: "IBM" }));
  assert.equal(out.data.revenue.fp, "Q2");
  assert.equal(out.licence.notice, LICENCE.notice);
  assert.equal(out.company.name, "Apple");
  assert.equal(out.full_history, false);
  assert.equal(out.history_depth.scope, "latest_fiscal_year_only");
});

await test("a malformed as_of or from is refused before any API call", async () => {
  const before = seen.length;
  for (const args of [{ ticker: "AAPL", as_of: "2022/01/01" }, { ticker: "AAPL", as_of: "2022-1-1" }]) {
    const m = await call("get_latest_fundamentals", args);
    const isError = m.error || m.result?.isError;
    assert.ok(isError, `accepted ${JSON.stringify(args)}: ${JSON.stringify(m).slice(0, 200)}`);
  }
  const m = await call("get_fundamentals_history", { ticker: "AAPL", from: "garbage" });
  assert.ok(m.error || m.result?.isError);
  assert.equal(seen.length, before, "no request reached the API");
  const ok = body(await call("get_latest_fundamentals", { ticker: "AAPL", as_of: "2022-01-01" }));
  assert.ok(ok.data);
  assert.ok(seen.at(-1).includes("as_of=2022-01-01"));
});

await test("latest: metric is in the schema and reaches the API's latest view", async () => {
  const tools = (await rpc("tools/list", {})).result.tools;
  const latest = tools.find((t) => t.name === "get_latest_fundamentals");
  assert.deepEqual(Object.keys(latest.inputSchema.properties).sort(), ["as_of", "compact", "metric", "ticker"]);
  body(await call("get_latest_fundamentals", { ticker: "AAPL", metric: "revenue,net_income" }));
  const q = new URLSearchParams(seen.at(-1).split("?")[1]);
  assert.equal(q.get("view"), "latest");
  assert.equal(q.get("metric"), "revenue,net_income");
});

await test("search passes market on", async () => {
  await call("search_companies", { query: "apple", market: "us" });
  assert.ok(seen.at(-1).startsWith("/api/search?"), seen.at(-1));
  assert.ok(seen.at(-1).includes("market=US"));
});

await test("coverage carries the licence", async () => {
  const out = body(await call("get_coverage", {}));
  assert.equal(out.licence.url, LICENCE.url);
  assert.deepEqual(out.known_issues, KNOWN_ISSUES);
});

await test("known issues: none open; the field stays, empty, in every data reply", async () => {
  assert.deepEqual(KNOWN_ISSUES, {});
  const tools = (await rpc("tools/list", {})).result.tools;
  for (const name of ["get_latest_fundamentals", "get_fundamentals_history"]) {
    const d = tools.find((t) => t.name === name).description;
    assert.ok(!/known_issues field|Korean|share capital|undefined/.test(d), name);
  }
  const latest = body(await call("get_latest_fundamentals", { ticker: "005930.KS" }));
  assert.deepEqual(latest.known_issues, KNOWN_ISSUES);
  const history = body(await call("get_fundamentals_history", { ticker: "35651594.DK" }));
  assert.deepEqual(history.known_issues, KNOWN_ISSUES);
});

await test("every tool description is short (under 2,000 characters; mcptry flags over 4,000) and keeps the caveats a model needs before calling", async () => {
  const tools = (await rpc("tools/list", {})).result.tools;
  assert.equal(tools.length, 8);
  for (const t of tools) {
    assert.ok(t.description.length < 4000, `${t.name}: ${t.description.length} characters`);
    assert.ok(t.description.length < 2000, `${t.name}: ${t.description.length} characters`);
  }
  for (const name of ["get_latest_fundamentals", "get_fundamentals_history"]) {
    const d = tools.find((t) => t.name === name).description;
    for (const s of ["as filed", "filing date", "SINGLE-QUARTER", "differencing adjacent quarters", "CALENDAR quarter", "market_notes", "get_data_dictionary", "`attribution`", "`licence`", "fundamentals/methodology"]) {
      assert.ok(d.includes(s), `${name} says ${s}`);
    }
    // The per-market notes moved out of the description, into every reply.
    assert.ok(!d.includes(MARKET_SEMANTICS) && !d.includes("Period labels:"), name);
  }
  const latest = tools.find((t) => t.name === "get_latest_fundamentals").description;
  assert.ok(latest.includes("ONE quarter's figure") && latest.includes("`stale`"), "latest view: one quarter, stale");
  const dictionary = tools.find((t) => t.name === "get_data_dictionary").description;
  assert.ok(dictionary.includes(LINE_ITEM_CODES), "the dictionary names every line-item code");
});

await test("the per-market notes that left the descriptions ride, whole, in every data reply", async () => {
  for (const [tool, args] of [["get_latest_fundamentals", { ticker: "AAPL" }], ["get_fundamentals_history", { ticker: "AAPL" }], ["get_coverage", {}]]) {
    const out = body(await call(tool, args));
    assert.equal(out.market_notes, MARKET_SEMANTICS, tool);
  }
  for (const s of ["SINGLE-QUARTER", "Period labels:", "STATUTORY SOLO", "REGISTERED CHARITIES", "/scale-differs-later", "/same-as-adjacent", "require the `attribution` notices"]) {
    assert.ok(MARKET_SEMANTICS.includes(s), s);
  }
});

await test("the key in TRADINGAGENT_API_KEY is the one sent", async () => {
  await call("get_latest_fundamentals", { ticker: "AAPL" });
  assert.equal(auths.at(-1), "Bearer ta_test_fake_key");
});

for (const empty of ["", "   "]) {
  await test(`an empty TRADINGAGENT_API_KEY (${JSON.stringify(empty)}) counts as unset: the demo key, and the tools work`, async () => {
    const other = startClient(empty);
    try {
      assert.ok((await other.initialize()).result);
      const before = auths.length;
      const m = await other.call("get_latest_fundamentals", { ticker: "AAPL" });
      assert.ok(!m.error && !m.result.isError, JSON.stringify(m).slice(0, 200));
      assert.equal(auths.length, before + 1);
      assert.equal(auths.at(-1), "Bearer demo");
    } finally {
      other.child.kill();
    }
  });
}

child.kill();
api.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
