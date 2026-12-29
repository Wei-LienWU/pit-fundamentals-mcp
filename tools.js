/**
 * The tool definitions of pit-fundamentals-mcp: names, descriptions, input
 * schemas and what each tool returns. ONE copy serves both servers: the npm
 * package (stdio, index.js) and the remote server at
 * https://www.tradingagentapp.com/api/mcp (frontend-next/app/api/mcp), which
 * carries a byte-identical copy at frontend-next/lib/mcp/tools.js because the
 * website is built from frontend-next alone. Edit this file, then run
 * `node frontend-next/scripts/sync-mcp-tools.mjs`; frontend-next's
 * test:mcp fails while the two differ.
 *
 * No imports, so it runs unchanged in both places: zod, the API call and the
 * company search are handed in by the server that registers the tools.
 */

/** Only get_coverage used to return the API's per-market `notes`, and a model
 *  has no reason to call it before asking for a number. So the caveats that
 *  change what a figure MEANS never reached the assistant that was reading
 *  the figure. These ride with every data response, as `market_notes`
 *  (envelope below, and get_coverage). Until 0.4.1 they were also repeated in
 *  both data tools' descriptions, which made each over 10,000 characters;
 *  the descriptions now keep only the caveats a model needs before calling
 *  (DATA_CAVEATS) and point here. Taiwan is the one a model is most likely to
 *  get wrong: the figures are already single-quarter, and differencing them
 *  again (as Taiwan's own cumulative filings would need) understates every
 *  quarter after Q1. */
export const MARKET_SEMANTICS =
  "Suffixes are not all listed equities, and not all figures mean what the column name suggests. .TW " +
  "income-statement values are SINGLE-QUARTER (three-month) amounts: Taiwan files cumulative year-to-date totals " +
  "and the values served are already single quarters, so differencing adjacent quarters again gives wrong " +
  "figures. A .TW row with fp FY is the full-year total, not a quarter. .TW current quarters come from the TWSE " +
  "OpenAPI (Open Government Data License v1.0, attribution required); history from 2013 comes from the TWSE's " +
  "MOPS filings, which are NOT open data: both attribution notices apply, and Taiwan figures are not open data. " +
  "US figures (SEC EDGAR) are public information; a US `form` ending /scale-differs-later marks a figure that a " +
  "later 10-K or 10-Q of the company gives for the same period about 1,000 or 1,000,000 times larger or smaller " +
  "(served as filed; the flag does not say which filing is wrong, and ratios from it carry it too). .TW filing " +
  "dates are the statutory deadline of the company's report, a proxy, not the actual release date: usually on or " +
  "after it, but a company that files late publishes after this date. .BE is Belgian STATUTORY SOLO accounts, never group " +
  "consolidation. In a group with minority holders, net_income is the parent company's share for US and .JP " +
  "filers and includes the minority holders' share for .KS, .KQ, .TW and .DK annual/ifrs. .NZC is New Zealand REGISTERED CHARITIES (Charities Register annual returns), not companies; " +
  "their `filed` is the New Zealand date of the register's record date when we first stored the return, and a " +
  "return amended later stays as stored. Their assets, liabilities and equity are given only where the three " +
  "balance; a missing figure means not stated, never zero. .FR is INPI's register of annual accounts: `filed` is " +
  "the register's own deposit date, and balance sheets are included. Filing dates run from 2017 (a few filings " +
  "are dated earlier); accounts for older fiscal years may carry a 2017 or later date. Turnover is lawfully " +
  "absent where a French filer declares its income statement confidential; it is never imputed. The reporting " +
  "model rides in `form` (K consolidated, C complet, S simplifie); consolidated and own accounts are separate " +
  "deposits with their own dates, so both can appear for one SIREN and period. .DK `filed` is the Copenhagen " +
  "calendar date of the register's publication; Danish history starts in June 2012. .DK figures are the reporting " +
  "entity's own accounts: for a Danish-GAAP parent that also publishes group accounts, usually its own figures, " +
  "not the group's; for an IFRS filer (form annual/ifrs), the consolidated group's. .DK and .BE turnover is " +
  "absent for most company-periods, because small filers there may lawfully publish gross profit instead: that " +
  "absence is lawful disclosure, not missing data, and gross profit is never a substitute for it. A .DK `form` is " +
  "annual (Danish GAAP) or annual/ifrs, with the period's length appended when a year is not 11-13 months " +
  "(annual/15m for a long first year); /liquidation marks accounts drawn up in liquidation and /correction a " +
  "period the register holds only as a corrected report; /same-as-adjacent, always last, marks both of two " +
  "adjacent annual periods whose figures are identical (the filer may have repeated another year's figures; they " +
  "are served as filed, and the flag does not say which period, if either, is wrong); interim reports are " +
  "excluded. .EE is the Estonian e-Business Register (companies, associations and foundations that file an annual " +
  "report; CC BY 4.0): `filed` is the date the register records the report as submitted, an Estonian calendar " +
  "date; figures are the company's own (basis solo) and, where the register has them, a consolidated report's " +
  "group figures ride beside them with basis consolidated (form …/consolidated); some reports, many of them " +
  "consolidated and among them those of banks and listed groups, are not included, because the register, not the " +
  "filer, enters their key figures manually after the report is submitted, so the submission date does not date " +
  "those figures, and some companies have no figures here at all (known issue); form annual/pdf marks a turnover, " +
  "assets or employee-count figure taken only from the separate boxes the filer keys in (the register's PDF key " +
  "figures), not from the report's statements; a report filed only as a PDF carries just those figures; employees " +
  "is in full-time equivalents (unit FTE). .SE is Bolagsverket's digitally submitted annual reports from 2020: " +
  "`filed` is a proxy for the registration date, the Sunday ending the week in which the register records the " +
  "report, so not earlier than registration and up to six days later (known issue); liabilities exclude untaxed " +
  "reserves (untaxed_reserves). For .EE and .SE the response's `attributes` gives the industry code with its " +
  "source and date, and for .EE the shareholders that are legal persons; natural persons and sole proprietors are " +
  "never included, so that list is never the full ownership. With as_of, an attribute known only as of a later " +
  "date is left out and named in attributes.withheld_after_as_of. `company.activity_code` is the company's " +
  "industry code where we hold one (.FR APE/NAF, .SE SNI, .EE EMTAK, .SK SK NACE), else null. With as_of it is " +
  "given only where its date is known to be on or before that day (.SE, .EE); .FR and .SK codes and every " +
  "company.address have no known date and are null. It describes the legal entity, not its group: a group's " +
  "parent can carry a head-office code, which says the company is a head office, not what the group sells. " +
  "`company.industry` (where published) is the register's industry code in its own scheme and version with its " +
  "source, date and notice; `company.status` (where published) is the register's status: value active, " +
  "no_end_recorded (no end recorded; not proof of activity), in_restructuring, dissolution_recorded (dissolved, " +
  "may still be in liquidation), in_liquidation, bankrupt, dissolved (ceased) or deregistered, with the " +
  "register's own code, the source's own date it took effect (since, null if the source gives none) and the date " +
  "the source stated it (as_of). Never present no_end_recorded as active. " +
  ".SK is the Slovak Register účtovných závierok (RÚZ, CC0): structured statements of companies and other legal " +
  "persons from financial year 2019; `filed` is a proxy on or after the statement's filing date, usually a day or " +
  "so after it; micro entities (form annual/micro) report revenue as sales of goods plus own products and " +
  "services; IFRS statements filed only as PDF, among them many of the largest companies, are not included, nor " +
  "are banks', insurers', funds' and public bodies' statements or single-entry statements. .LV is the Latvian " +
  "Register of Enterprises' annual-report data (CC0), financial periods ending 2020 or later: the register states " +
  "no filing date, so `filed` is a proxy, the date the register's record of the report was made, which can be " +
  "later than the filing, by an amount the register does not show, and as far as we know never earlier; a report " +
  "changed before we first collected it is held in its changed version; associations and foundations are not " +
  "included. Natural persons who are entrepreneurs are never included for either. " +
  ".UZ is Uzbekistan's Unified Corporate Information Portal, openinfo.uz (ticker = the nine-digit tax number + " +
  ".UZ): annual reports of joint-stock companies, banks and insurers under the national accounting standards, in " +
  "soum, financial years from 2015; IFRS reports are not included; `filed` is the latest date the portal shows " +
  "for the report (its publication, approval or last change); zeros are left out, so a missing figure can mean " +
  "zero or not reported; form annual/bank has no revenue line. .AU is Australia (ticker = ABN + .AU): official " +
  "income figures for large corporate tax entities from the Australian Taxation Office's Corporate Tax " +
  "Transparency reports (CC BY 3.0 AU), only tax_total_income, tax_taxable_income and tax_payable. These are tax " +
  "return figures, not accounts: total income is not revenue and there is no balance sheet. `filed` is the date " +
  "the ATO's file for that income year was public, not a filing date; a blank taxable income or tax payable is " +
  "not zero. The API's index lists Australia under `also`, beside `coverage`. Period labels: fp is FY for an " +
  "annual row; for a quarterly row (US, Taiwan) fy and fp are the CALENDAR year and quarter that contain the " +
  "period end, not the company's own fiscal quarter: Apple's quarter ending 2025-12-27 is 2025 Q4, which Apple " +
  "calls Q1 of fiscal 2026, so the period end, not the label, identifies the company's own quarter. A latest-view " +
  "fact with a quarterly fp is ONE quarter's figure, not a full year. Licence: the source licences require the " +
  "`attribution` notices and the `licence` notice of the response to accompany the figures wherever they are " +
  "reproduced.";

/** The disclosed known issues that change what a figure means, in the
 *  tool descriptions and in every data reply (`known_issues`), so an
 *  assistant reading such a figure hears of them without having called
 *  get_coverage. Details and estimates are on the methodology page; take an
 *  entry out when its correction has landed. None is open: the Korean dates
 *  (KR in 0.3.9) were corrected by the Korea reload of 23 October 2026 and
 *  the Danish equity figures (DK) by the equity check; #kr-known-issue and
 *  #dk-equity-known-issue are now notes of those fixes. The field stays, as
 *  {}, so a client that reads it keeps working. */
export const KNOWN_ISSUES = {};
export const KNOWN_ISSUES_TEXT = Object.keys(KNOWN_ISSUES).length
  ? `Known issues, being corrected (also in the known_issues field of each data reply): ${Object.values(KNOWN_ISSUES).join(" ")}`
  : "";

/** The detailed line-item codes and the figures calculated from them. Named
 *  in get_data_dictionary's description so a model knows which metric names
 *  the dictionary defines; their definitions are in its reply. */
export const LINE_ITEM_CODES =
  "trade_receivables, trade_and_other_receivables, inventories, trade_payables, trade_and_other_payables, ppe, " +
  "noncurrent_assets, current_assets, current_liabilities, retained_earnings, depreciation_amortization, " +
  "interest_expense, cash_flow_operating, capex, minority_interest, temporary_equity, land_and_buildings, land, " +
  "buildings, pension_provisions, cost_of_materials, purchases_of_goods, purchases_of_materials, " +
  "wages_and_salaries, operating_taxes, income_tax; calculated: free_cash_flow, working_capital, current_ratio, ebitda";

/** What a model must know before it calls a data tool, and nothing more.
 *  mcptry's security check flags a tool description over 4,000 characters
 *  (hard to review, easy to hide instructions in); the tests keep every
 *  description under 2,000.
 *
 *  Where the text that used to be in these descriptions lives now (0.4.2):
 *  - MARKET_SEMANTICS, whole (per-market filing dates, solo vs group,
 *    lawful gaps, NZ charities, the flags in `form`, attributes and
 *    activity_code, the EE/SE/SK/LV notes, period labels, the licence
 *    sentence): `market_notes` in every get_latest_fundamentals,
 *    get_fundamentals_history and get_coverage reply, unchanged; field by
 *    field also in the reply's `schema`, and per market on
 *    https://www.tradingagentapp.com/fundamentals/methodology.
 *  - The old LINE_ITEM_SEMANTICS, sentence by sentence, in the
 *    get_data_dictionary reply (GET /api/v1/fundamentals/dictionary, built
 *    from the line-item catalog):
 *      the list of codes                     metrics[].m, derived[].m (and LINE_ITEM_CODES)
 *      filed lines of the same filings,
 *        dated by their filing               about; rules[0] (Dating)
 *      markets read so far                   rules[7] (Scope of this version)
 *      local definitions, read the
 *        dictionary before comparing         rules[4]; metrics[].markets
 *      signs as filed, capex +US / -TW,JP    rules[1] (Signs)
 *      US/TW cash-flow lines annual only     rules[2]
 *      free_cash_flow, working_capital,
 *        current_ratio, ebitda calculated,
 *        form derived, one filing            rules[5]; derived[]
 *      Taiwan: no D&A, so no ebitda          rules[3]; derived ebitda
 *      no served_in = not loaded yet         served_note
 *      missing is not zero, except EE
 *        noncurrent_assets and LV zeros      about
 *      small employers (BE, EE, SE, SK, LV)  rules[6] (Small employers)
 *    The data tools' descriptions keep one sentence of it (local rules,
 *    capex sign, call get_data_dictionary first).
 *  - The latest view's "each metric is its own latest value" and `stale`:
 *    kept in its description, and in the reply's schema.note and schema.stale. */
const DATA_CAVEATS =
  "Figures are as filed, each keyed to its filing date (`filed`) as its market records it (how each market " +
  "dates a filing: https://www.tradingagentapp.com/fundamentals/methodology). .TW quarterly values are already " +
  "SINGLE-QUARTER amounts, so differencing adjacent quarters gives wrong figures. For a quarterly row (US, " +
  "Taiwan) fy and fp are the CALENDAR quarter containing the period end, not the company's fiscal quarter. " +
  "Each reply's `market_notes` and `schema` state the per-market caveats (solo or group accounts, lawful gaps, " +
  "charities, flags in `form`). Detailed line items follow local accounting rules and keep the filed sign " +
  "(capex is negative in Taiwan and Japan); get_data_dictionary defines them per market. The source licences " +
  "require each reply's `attribution` and `licence` notices to accompany the figures.";

/** What the tools are not for; closes the longer descriptions. */
const NOT_FOR =
  " Not for stock quotes, forecasts, news or a company registered outside the markets get_coverage lists.";

/** Every tool only reads published filings: no tool changes anything, and
 *  the same call gives the same answer until a new filing arrives. Clients
 *  and directories (Claude's connector directory, ChatGPT's plugin
 *  directory) read these hints to decide whether a call needs the user's
 *  confirmation; ChatGPT requires readOnlyHint, destructiveHint and
 *  openWorldHint as explicit booleans on every tool.
 *
 *  openWorldHint is false: by OpenAI's definition it marks a tool that
 *  reaches the public internet or open-ended external entities. These tools
 *  read only our own bounded catalog of stored filings (the database behind
 *  the REST API); they never fetch a URL the caller names or reach a
 *  third-party system at call time. */
export const READ_ONLY = Object.freeze({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });

/** The market codes the tools accept: 14 markets, NZC being New Zealand's
 *  Charities Register. */
export const MARKET_CODES = ["US", "JP", "TW", "KR", "FR", "BE", "DK", "EE", "SE", "SK", "LV", "UZ", "AU", "NZC"];

/** REST replies address a developer choosing a plan (links to plans and
 *  evaluation keys). An assistant answering a question about a company has no
 *  use for that, and the connector directories do not allow promotion in tool
 *  output, so the tools state the depth as a fact instead. The licence and
 *  attribution notices are legal notices and are never changed. */
const DEPTH_WITHOUT_LICENCE = {
  scope: "latest_fiscal_year_only",
  note:
    "Without a licence key, this reply covers only the most recent fiscal year this company reported (its annual " +
    "rows, and the quarters of that year up to its year end). Older filings exist for many companies. Full filing " +
    "history and as_of need a licence key (https://www.tradingagentapp.com/developers). The companies in " +
    "get_coverage's full_history_sample answer with full history without one.",
};
/** `more_with_licence`: one or two plain sentences, only in a reply that the
 *  caller's access limited (no licence key: the latest fiscal year, no as_of,
 *  no dated status history), saying what a licence key adds for THAT reply,
 *  with the licence documents' address (an informational page: no checkout,
 *  no plan list, no price). A licensed reply carries nothing extra.
 *
 *  Directory rules this follows (read 2026-11-17): OpenAI's plugin guidelines,
 *  Commerce and monetization, allow a plugin to "explain that a certain
 *  feature is not available with the user's current plan" and "link to an
 *  informational page", and forbid advertising pricing, free trials or
 *  promotions, linking to a checkout, and promoting upgrades; Anthropic's
 *  Software Directory Policy 4.C excludes software that serves
 *  advertisements or exists primarily as a promotional vehicle, and its
 *  review criteria reject descriptions that tell Claude to promote products.
 *  So: facts about this reply, no adjectives, no offer, no price, no trial,
 *  no instruction to the model. tests/mcp checks the words. */
export const LICENCE_DOCS_URL = "https://www.tradingagentapp.com/licences";
export const MORE_WITH_LICENCE = Object.freeze({
  history:
    "This reply covers only the company's most recent reported fiscal year. A licence key adds its full filing history " +
    "back to the earliest filing held for its market, the figures as filed on any past day (as_of) and earlier US and " +
    `Taiwan quarters; bulk files come with the licences that include them. Licence documents: ${LICENCE_DOCS_URL}`,
  status:
    "This reply gives the status in force without its dated history. A licence key adds the dated status periods where " +
    `the register publishes them, and the status on any past day (as_of). Licence documents: ${LICENCE_DOCS_URL}`,
  compare:
    "These values come from each company's most recent reported fiscal year. A licence key adds the values as filed on " +
    "any past day (as_of) and each company's full filing history behind them (get_fundamentals_history). Licence " +
    `documents: ${LICENCE_DOCS_URL}`,
});
/** A licensed key past its company limit (reason company_limit) is also
 *  answered at the latest fiscal year, but it HAS a licence: it gets neither
 *  the no-licence wording nor more_with_licence. */
const pastCompanyLimit = (depth) => depth?.reason === "company_limit";
const limitedReply = (out) => out?.history_depth?.scope === "latest_fiscal_year_only" && !pastCompanyLimit(out.history_depth);

const PLAN_LINK_FIELDS = ["evaluation_key", "licences", "pricing", "snapshot"];
function neutralDepth(depth) {
  if (!depth || typeof depth !== "object") return depth;
  if (depth.scope === "latest_fiscal_year_only" && !pastCompanyLimit(depth)) return DEPTH_WITHOUT_LICENCE;
  // A licensed account past its company limit: keep the facts, leave out
  // links to plans and REST's note, which addresses a buyer.
  const rest = { ...depth };
  for (const k of PLAN_LINK_FIELDS) delete rest[k];
  if (pastCompanyLimit(depth)) {
    rest.note =
      "This licence key has reached its company limit, so this company answers with its most recent reported fiscal " +
      "year only; the companies it has already read stay at full depth (entities_used, entity_limit, window_days, next_free_on).";
  }
  return rest;
}
function neutralPointInTime(text) {
  return typeof text === "string"
    ? text.replace(/\s*\(free tier\)/i, "").replace("as_of needs a data licence", "as_of needs a licence key")
    : text;
}
function neutralTier(tier) {
  if (tier === "demo") return "public (no key)";
  if (tier === "free") return "no licence";
  return tier;
}
function neutralNotes(notes) {
  if (!notes || typeof notes !== "object") return notes;
  const out = {};
  for (const [k, v] of Object.entries(notes)) {
    out[k] =
      typeof v === "string"
        ? v.replace(/,? and a reason to check \/api\/v1\/fundamentals\/quality before buying if your use needs revenue/, "")
        : v;
  }
  return out;
}

/** True when an API data block holds nothing (latest view: {}; history: []). */
const isEmptyData = (d) =>
  d == null || (Array.isArray(d) ? d.length === 0 : typeof d === "object" && Object.keys(d).length === 0);

/** The metric names asked for that the reply does not carry. */
export function missingMetrics(metric, data) {
  if (!metric) return [];
  const asked = String(metric).split(",").map((m) => m.trim()).filter(Boolean);
  const have = new Set(Array.isArray(data) ? data.map((r) => r.m) : Object.keys(data ?? {}));
  return asked.filter((m) => !have.has(m));
}

/** A specific message for a reply with no figures in it, or null. */
export function noDataMessage(out, ticker, metric) {
  if (!isEmptyData(out?.data)) return null;
  const company = out?.company ?? {};
  if (!company.market) {
    return (
      `No company was found for the ticker "${ticker}": its suffix is not one of the markets this server covers. ` +
      "A ticker is a US symbol (e.g. AAPL) or an identifier with a market suffix, e.g. 7203.T or E02144.JP (Japan), " +
      "2330.TW, 005930.KS, 54562519.DK, 0403091220.BE, 775670417.FR, 10238429.EE, 5560356163.SE, 35942894.SK, " +
      "40003032949.LV, 96002925948.AU, CC21860.NZC. search_companies finds a ticker from a company name."
    );
  }
  const who = company.name ? `${ticker} (${company.name})` : ticker;
  if (metric) {
    return (
      `No figures for ${metric} were found for ${who}. Either a metric name is not one this server holds ` +
      "(get_coverage lists the names under metrics and line_items) or the company's filings do not state it."
    );
  }
  return (
    `No figures were found for ${who} in market ${company.market}. The identifier may be mistyped, or the company ` +
    "has filed no accounts this server holds. search_companies looks a company up by name."
  );
}

/** MCP returns text; JSON is what a model reads most reliably. */
const toText = (value) => ({ content: [{ type: "text", text: JSON.stringify(value, null, 2) }] });
const toError = (err) => {
  const message = (err instanceof Error ? err.message : String(err ?? "")).trim();
  return {
    isError: true,
    content: [{ type: "text", text: `Error: ${message || "the data service gave no reason. Try again in a minute."}` }],
  };
};

/** A full history is easily tens of thousands of tokens — enough to crowd out
 *  the conversation it was fetched for. Return the most recent slice and say
 *  so, rather than silently truncating or silently flooding. */
export const MAX_ROWS = 250;

/** compare_companies: at most this many companies and metrics in one call.
 *  Each company is one REST call, so ten stay well inside every key's
 *  per-minute limit. */
export const MAX_COMPARE = 10;
export const MAX_COMPARE_METRICS = 5;

/** Metrics stated at a date, and ratios. Every other metric covers a stretch
 *  of time, so a quarter's value and a full year's cannot be set side by side. */
export const NOT_OVER_TIME = new Set([
  "assets", "liabilities", "equity", "cash", "long_term_debt",
  "trade_receivables", "trade_and_other_receivables", "inventories", "trade_payables", "trade_and_other_payables",
  "ppe", "noncurrent_assets", "current_assets", "current_liabilities", "retained_earnings", "working_capital",
  "minority_interest", "temporary_equity", "land_and_buildings", "land", "buildings", "pension_provisions",
  "net_margin", "gross_margin", "operating_margin", "asset_turnover", "roa", "roe", "debt_to_equity", "current_ratio",
]);

/** compare_companies: each value is the company's latest one, which can be a
 *  quarter for one company and a full year for another. Returns a sentence
 *  that says so, or null when no metric mixes the two. */
export function periodWarning(companies, metrics) {
  const mixed = metrics.filter((m) => {
    if (NOT_OVER_TIME.has(m)) return false;
    const fps = companies.map((c) => c.values?.[m]?.fp).filter(Boolean);
    return fps.includes("FY") && fps.some((p) => p !== "FY");
  });
  if (!mixed.length) return null;
  const shorter = companies.flatMap((c) => {
    const v = mixed.map((m) => c.values?.[m]).find((x) => x?.fp && x.fp !== "FY");
    return v ? [`${c.ticker} (${v.fy} ${v.fp})`] : [];
  });
  return (
    `Different lengths of time: for ${mixed.join(", ")}, the value is for one quarter for ${shorter.join(", ")} and for ` +
    "a full year for the others. Do not set these amounts side by side or rank them. For the full-year values, take the " +
    "rows with fp FY from get_fundamentals_history."
  );
}

/** as_of and from are compared with dates as text on the server, which now
 *  refuses any other spelling (400). Checked here too, so a model gets the
 *  rule in the tool schema rather than from an error. */
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The fields of an API reply that must travel with its data: the source
 *  attributions, the licence notice (Free Data and Evaluation Data are
 *  supplied under a licence whose notice says that using them means
 *  accepting it), the company's register entry, how the filing dates work,
 *  and whether this is the whole record or the free tier's latest fiscal
 *  year. 0.3.8 dropped all but the first, so an agent could not cite the
 *  register and never saw the licence. */
const envelope = (out, compact = false) => ({
  ticker: out.ticker,
  as_of: out.as_of,
  point_in_time: neutralPointInTime(out.point_in_time),
  full_history: out.full_history,
  history_depth: neutralDepth(out.history_depth),
  company: out.company,
  attribution: out.attribution,
  licence: out.licence,
  // compact: the per-market notes (about 8,000 characters) are left out, for
  // a caller that has them from an earlier reply. The licence and
  // attribution notices are never left out.
  ...(compact ? { compact: COMPACT_NOTE } : { market_notes: MARKET_SEMANTICS }),
  known_issues: KNOWN_ISSUES,
});

/** The per-market coverage fields a reply carries, by name: counts and
 *  dates. Anything else a market's record holds (load records, measured
 *  shares) is left out, whatever the API sends. */
export const COVERAGE_FIELDS = ["market", "tickers", "rows", "filed_from", "filed_to", "periods", "updated_at"];

const COMPACT_NOTE =
  "compact reply: market_notes and schema (the per-market caveats and field definitions) are left out; a reply " +
  "without compact carries them.";

/** At most `max` rows, chosen so that EVERY metric keeps its most recent
 *  rows. The API sorts by metric name and then fiscal year, so slicing its
 *  list kept the alphabetically first five metrics (asset_turnover … eps)
 *  back to 2014 and dropped revenue and net income altogether. Rows are
 *  taken newest first (period end, then filing date) from each metric in
 *  turn, then put back in the API's order. Returns the rows and, per metric,
 *  how many were returned of how many. */
export function recentRowsPerMetric(all, max = MAX_ROWS) {
  const byMetric = new Map();
  for (const r of all) {
    const list = byMetric.get(r.m) ?? [];
    list.push(r);
    byMetric.set(r.m, list);
  }
  const newestFirst = (a, b) =>
    String(b.end).localeCompare(String(a.end)) || String(b.filed).localeCompare(String(a.filed));
  const queues = [...byMetric.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([m, list]) => ({ m, list: list.slice().sort(newestFirst), taken: 0 }));
  const kept = [];
  let progressed = true;
  while (kept.length < max && progressed) {
    progressed = false;
    for (const q of queues) {
      if (kept.length >= max) break;
      if (q.taken < q.list.length) {
        kept.push(q.list[q.taken]);
        q.taken += 1;
        progressed = true;
      }
    }
  }
  const order = new Map(all.map((r, i) => [r, i]));
  kept.sort((a, b) => order.get(a) - order.get(b));
  const per_metric = {};
  for (const q of queues) per_metric[q.m] = { returned: q.taken, of: q.list.length };
  return { rows: kept, per_metric };
}


/**
 * Register the eight tools on `server`: the five fundamentals tools, and
 * get_company_status, compare_companies and get_group_structure (0.5.0).
 *
 *   z       zod v4 (`import * as z from "zod/v4"`), for the input schemas.
 *   api     (path, params) => the API's JSON body for GET /api/v1<path>;
 *           throws an Error carrying the API's message when it refuses.
 *   search  ({ query, market }) => the JSON of GET /api/search.
 *   around  optional (tool, args, run) => run(): wraps every call, for usage
 *           counting. Whatever it returns is the tool's result.
 *   notice  optional () => a string or null: when a string, it rides in every
 *           reply as `access` (and after an error), e.g. to say that a call
 *           without a licence key covers the latest fiscal year only.
 *   coverageExtra  optional { description, reply }: a sentence added to
 *           get_coverage's description and fields added to its reply, for a
 *           server that registers more tools than these five (the remote
 *           server's emissions tools). The npm package passes none.
 */
export function registerTools(server, { z, api, search, around, notice, coverageExtra }) {
  const isoDay = (what) => z.string().regex(ISO_DAY, "a date written YYYY-MM-DD, e.g. 2022-01-01").optional().describe(what);
  const compactInput = z
    .boolean()
    .optional()
    .describe("true leaves out the long per-market notes (market_notes, schema) to save tokens; default false");
  const tickerInput = z
    .string()
    .trim()
    .min(1, "a ticker such as AAPL, 2330.TW or 54562519.DK")
    .max(40, "a ticker is at most 40 characters")
    .describe("Ticker symbol, e.g. AAPL or 2330.TW");
  const accessNote = () => (typeof notice === "function" ? notice() : null) || null;
  const asText = (value) => {
    const access = accessNote();
    return toText(access ? { access, ...value } : value);
  };
  const asError = (err) => {
    const out = toError(err);
    const access = accessNote();
    if (access) out.content.push({ type: "text", text: access });
    return out;
  };
  /** The tool worked and there is nothing on file: an ordinary answer, as
   *  get_group_structure gives for an id in no record. isError is for a call
   *  that failed; a client that counts those, or a model that reads one, would
   *  take "no such ticker" for a server that does not work. */
  const asNotFound = (message, extra = {}) => asText({ found: false, note: message, ...extra });
  const wrap = (name, fn) => (args, ctx) =>
    typeof around === "function" ? around(name, args ?? {}, () => fn(args, ctx)) : fn(args, ctx);
  const registerTool = (name, config, fn) => server.registerTool(name, config, wrap(name, fn));

  registerTool(
    "get_latest_fundamentals",
    {
      title: "Latest fundamentals for a company",
      annotations: { ...READ_ONLY, title: "Latest fundamentals for a company" },
      description:
        "Use when someone asks for a company's latest reported revenue, profit, assets or equity, listed " +
        "or private, or what it had reported by a given day (as_of). Returns the most recent value of each metric for " +
        "one ticker, with its period (fy, fp), period end, filing date and form. " +
        "Inputs: ticker (AAPL, 2330.TW, 005930.KS; in a register market the registration number and suffix: " +
        "0403091220.BE, 775670417.FR, 47239255.SK, CC21860.NZC; " +
        "96002925948.AU, tax figures); metric " +
        "(comma-separated; a name we do not hold is listed in metrics_not_found); as_of (only filings dated on or " +
        "before that day); compact (true leaves out market_notes and schema). Without a licence key, a company " +
        "outside the full-history sample answers from its most recent reported fiscal year only (history_depth " +
        "says so) and as_of is not available. Each metric is its " +
        "own latest value, so two metrics can come from different periods; a quarterly fp is ONE quarter's " +
        "figure, not a year; check `stale` (true: the company has filed since without this metric, so the " +
        "figure is not current). " +
        DATA_CAVEATS + (KNOWN_ISSUES_TEXT ? ` ${KNOWN_ISSUES_TEXT}` : "") + NOT_FOR,
      inputSchema: z.object({
        ticker: tickerInput,
        metric: z.string().optional().describe("Comma-separated metrics, e.g. revenue,net_income. Omit for all."),
        as_of: isoDay("Filing-date cut-off, YYYY-MM-DD (e.g. 2022-01-01). Defaults to today."),
        compact: compactInput,
      }),
    },
    async ({ ticker, metric, as_of, compact }) => {
      try {
        const out = await api("/fundamentals", { ticker, metric, as_of, view: "latest" });
        const empty = noDataMessage(out, ticker, metric);
        if (empty) return asNotFound(empty);
        const notFound = missingMetrics(metric, out.data);
        return asText({
          ...envelope(out, compact),
          ...(compact ? {} : { schema: out.schema }),
          ...(out.attributes ? { attributes: out.attributes } : {}),
          ...(notFound.length ? { metrics_not_found: notFound } : {}),
          data: out.data,
          ...(limitedReply(out) ? { more_with_licence: MORE_WITH_LICENCE.history } : {}),
        });
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "get_fundamentals_history",
    {
      title: "Reported history for a company",
      annotations: { ...READ_ONLY, title: "Reported history for a company" },
      description:
        "Use when someone asks for several years, a trend, or the figures on file at a past date. Returns the stored " +
        "figures for one ticker, one row per metric and period, each with its period (fy, fp), " +
        "period end, filing date and form. Inputs: " +
        "ticker, metric (comma-separated), from (earliest period end), as_of (only filings dated on or before " +
        `that day), max_rows (1-${MAX_ROWS}, default ${MAX_ROWS}), compact (true leaves out market_notes and ` +
        "schema). Without a licence key, a company outside the full-history sample answers with its most recent " +
        "reported fiscal year only: full_history false and history_depth say so, and older filings exist. Long " +
        "histories are capped at max_rows, keeping the most recent rows of EVERY metric (per_metric says how many " +
        "of each); metric and from select older rows. " +
        DATA_CAVEATS + (KNOWN_ISSUES_TEXT ? ` ${KNOWN_ISSUES_TEXT}` : "") + NOT_FOR,
      inputSchema: z.object({
        ticker: tickerInput,
        metric: z.string().optional().describe("Comma-separated metrics, e.g. revenue,net_income"),
        as_of: isoDay("Filing-date cut-off, YYYY-MM-DD: only filings dated on or before that day"),
        from: isoDay("Earliest period end to include, YYYY-MM-DD"),
        max_rows: z
          .number()
          .int(`a whole number from 1 to ${MAX_ROWS}`)
          .min(1, `a whole number from 1 to ${MAX_ROWS}`)
          .max(MAX_ROWS, `a whole number from 1 to ${MAX_ROWS}`)
          .optional()
          .describe(`Most rows to return, 1-${MAX_ROWS} (default ${MAX_ROWS}); every metric keeps its most recent rows`),
        compact: compactInput,
      }),
    },
    async ({ ticker, metric, as_of, from, max_rows, compact }) => {
      try {
        const out = await api("/fundamentals", { ticker, metric, as_of, from });
        const empty = noDataMessage(out, ticker, metric);
        if (empty) return asNotFound(empty);
        const all = out.data ?? [];
        const cap = max_rows ?? MAX_ROWS;
        const { rows, per_metric } = recentRowsPerMetric(all, cap);
        const truncated = all.length > rows.length;
        const notFound = missingMetrics(metric, all);
        return asText({
          ...envelope(out, compact),
          count: out.count,
          returned: rows.length,
          // `truncated` is this tool's row cap only. Whether the reply is
          // the company's whole record is full_history / history_depth.
          truncated,
          ...(truncated
            ? {
                truncation: `capped at ${cap} of ${all.length} rows: the most recent rows of every metric are kept ` +
                  "(per_metric). metric and from select older rows.",
                per_metric,
              }
            : {}),
          ...(out.attributes ? { attributes: out.attributes } : {}),
          ...(notFound.length ? { metrics_not_found: notFound } : {}),
          ...(compact ? {} : { schema: out.schema }),
          data: rows,
          ...(limitedReply(out) ? { more_with_licence: MORE_WITH_LICENCE.history } : {}),
        });
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "search_companies",
    {
      title: "Find a ticker by company name",
      annotations: { ...READ_ONLY, title: "Find a ticker by company name" },
      description:
        "Use when you have a company's name or part of its symbol and need its ticker: 'Apple', 'TSMC', '2330', " +
        "'samsung', 'LVMH'. Returns up to 8 matches, each with its ticker, name and market; a local subsidiary or a " +
        "namesake in another country can share a name, and the market tells them apart. A registration number needs no " +
        "lookup: with the market's suffix it is the ticker (29800758.DK, 47239255.SK, 775670417.FR). market (" +
        MARKET_CODES.join(", ") +
        ") limits the search to one market. Results with market NZC are New Zealand registered charities, " +
        "not companies. Not for lists of companies by size or industry; a company registered outside these markets " +
        "is not in the data.",
      inputSchema: z.object({
        query: z
          .string()
          .trim()
          .min(1, "a company name or part of a ticker, at least one character")
          .max(120, "at most 120 characters")
          .describe("Company name or partial ticker"),
        market: z
          .string()
          .regex(/^[A-Za-z]{2,3}$/, `a market code: ${MARKET_CODES.join(", ")}`)
          .optional()
          .describe(`Only this market: ${MARKET_CODES.join(", ")}`),
      }),
    },
    async ({ query, market }) => {
      try {
        const code = market ? market.toUpperCase() : undefined;
        if (code && !MARKET_CODES.includes(code)) {
          throw new Error(`"${market}" is not a market this server covers. Market codes: ${MARKET_CODES.join(", ")}.`);
        }
        const out = await search({ query, market: code });
        if (Array.isArray(out?.results) && out.results.length === 0) {
          return asText({
            ...out,
            note:
              `No company matched "${query}"${code ? ` in market ${code}` : ""}. A shorter name, the local-language ` +
              "name or a registration number can match where a brand name does not.",
          });
        }
        return asText(out);
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "get_coverage",
    {
      title: "What data is available",
      annotations: { ...READ_ONLY, title: "What data is available" },
      description:
        "Use when someone asks which countries, companies or metrics are covered, how far back, or under which " +
        "licence. Returns the markets, company counts, history depth per market, the companies that answer with full " +
        "history without a licence key (full_history_sample), the metric vocabulary, the source attributions " +
        "that must travel with the data, and the licence the data is supplied under (for a time-limited key, " +
        "its terms and end date). compact (true) leaves out the per-market notes. Not for one company's figures." +
        (coverageExtra?.description ? ` ${coverageExtra.description}` : ""),
      inputSchema: z.object({ compact: compactInput }),
    },
    async ({ compact } = {}) => {
      try {
        const out = await api("/fundamentals");
        const ft = out.free_tier;
        const coverage = Array.isArray(out.coverage)
          ? out.coverage.map((c) => Object.fromEntries(COVERAGE_FIELDS.filter((k) => c && k in c).map((k) => [k, c[k]])))
          : out.coverage;
        return asText({
          tier: neutralTier(out.tier),
          licence: out.licence,
          evaluation: out.evaluation,
          oem_scope: out.oem_scope,
          markets: out.markets,
          coverage,
          // Australia's tax figures are listed beside coverage, not in it.
          ...(out.also ? { also: out.also } : {}),
          ...(ft
            ? {
                without_licence_key: { covers: ft.covers, depth: ft.depth, note: ft.note },
                full_history_sample: ft.full_history_sample,
              }
            : {}),
          metrics: out.metrics,
          line_items: out.line_items,
          ...(compact ? { compact: COMPACT_NOTE } : { notes: neutralNotes(out.notes), market_notes: MARKET_SEMANTICS }),
          point_in_time: out.point_in_time,
          known_issues: KNOWN_ISSUES,
          ...(coverageExtra?.reply ?? {}),
          attribution: out.attribution,
        });
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "get_data_dictionary",
    {
      title: "What each detailed line item means, per market",
      annotations: { ...READ_ONLY, title: "What each detailed line item means, per market" },
      description:
        "Use when someone asks what a line item means, or whether it can be compared across markets. Returns the data " +
        "dictionary of the detailed line items: for every metric, its definition, per market whether it is " +
        "read and what the local line includes (or why a market has none), and the markets whose data carries it; the " +
        "figures we calculate from them, with their formulas; and the rules that apply to all " +
        "of them (dating, signs, annual-only cash-flow lines, small employers). It also defines company.industry and " +
        "company.status (the register's industry code and legal status, with source and dates), per market. Codes: " +
        LINE_ITEM_CODES + ". Definitions only, no company's figures.",
      inputSchema: z.object({}),
    },
    async () => {
      try {
        const out = await api("/fundamentals/dictionary");
        // Everything the API's dictionary reply holds for this key but its type tag.
        const dictionary = { ...(out ?? {}) };
        delete dictionary.object;
        return asText(dictionary);
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "get_company_status",
    {
      title: "A company's legal status in its register",
      annotations: { ...READ_ONLY, title: "A company's legal status in its register" },
      description:
        "Use when someone asks whether a company is active, in liquidation, bankrupt or dissolved, by name or by " +
        "registration number. Returns the register's legal status of one company: value (active, no_end_recorded, in_restructuring, " +
        "dissolution_recorded, in_liquidation, bankrupt, dissolved, deregistered), the register's own code and label, " +
        "since (the date the source gives for it taking effect; null where it gives none), as_of (the date the source " +
        "stated it) and availability (available, none_stated, not_collected, unavailable, not_in_warehouse). Status is " +
        "collected for some register markets only, among them Slovakia, Estonia and Latvia (get_data_dictionary's " +
        "company_attributes lists them); the others " +
        "answer not_collected. no_end_recorded means the register records no end and no open proceeding; it is not " +
        "a statement that the company is active. Inputs: ticker (47239255.SK); as_of (the status on that day by the " +
        "source's own dates; needs a licence key). Not a credit check.",
      inputSchema: z.object({
        ticker: tickerInput,
        as_of: isoDay("Status on this day, YYYY-MM-DD, by the source's own dates (needs a licence key)"),
      }),
    },
    async ({ ticker, as_of }) => {
      try {
        const out = await api("/fundamentals", { ticker, as_of, view: "latest" });
        const company = out?.company ?? {};
        const status = company.status ?? null;
        if (!company.market || (isEmptyData(out?.data) && (!status || status.availability === "not_in_warehouse"))) {
          return asNotFound(noDataMessage({ ...out, data: {} }, ticker, null));
        }
        const cur = status?.current ?? null;
        const meanings = out?.company_schema?.status?.values ?? {};
        return asText({
          ticker: out.ticker ?? ticker,
          company: { name: company.name ?? null, market: company.market },
          availability: status?.availability ?? "not_collected",
          status: cur
            ? {
                value: cur.value,
                means: meanings[cur.value] ?? null,
                source_value: cur.source_value,
                source_label: cur.source_label ?? null,
                ...(cur.reason ? { reason: cur.reason } : {}),
                since: cur.since ?? null,
                as_of: cur.as_of,
                as_of_basis: cur.as_of_basis,
                source: status.sources?.[cur.source]?.register ?? cur.source,
              }
            : null,
          ...(cur?.value === "no_end_recorded"
            ? {
                not_active: "no_end_recorded is not active: the register records no end and no open proceeding for this " +
                  "company, and does not state that it trades.",
              }
            : {}),
          ...(status?.periods ? { periods: status.periods } : {}),
          ...(status?.at_as_of ? { at_as_of: status.at_as_of } : {}),
          note: status?.note ?? "Company status is not collected for this market yet.",
          attribution: cur?.attribution ? { status: cur.attribution } : {},
          ...(cur ? { licence: out.licence } : {}),
          ...(limitedReply(out) && status?.history_note ? { more_with_licence: MORE_WITH_LICENCE.status } : {}),
        });
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "compare_companies",
    {
      title: "Compare companies side by side",
      annotations: { ...READ_ONLY, title: "Compare companies side by side" },
      description:
        "Use when someone asks how several named companies compare, or which of them is larger. Returns the latest " +
        `filed value of one to ${MAX_COMPARE_METRICS} metrics for up to ${MAX_COMPARE} companies, side by ` +
        "side, each value with its period (fy, fp, end), filing date, basis (consolidated, solo or reported), unit and " +
        "source register. Values are as filed, in each company's own currency and unit, never converted; compare fy, " +
        "fp, end and basis before reading two values together (period_warning says so when a quarter stands beside a full " +
        "year). Inputs: tickers (list), metric (comma-separated, e.g. " +
        "revenue,net_income), as_of (only filings dated on or before that day; needs a licence key), compact (true " +
        "leaves out market_notes). Each company counts as one call against the rate limit and, for a key with a " +
        "company limit, as one company read. " +
        DATA_CAVEATS + " Not for lists of companies by size or industry: it needs the tickers.",
      inputSchema: z.object({
        tickers: z
          .array(tickerInput)
          .min(1, "at least one ticker")
          .max(MAX_COMPARE, `at most ${MAX_COMPARE} tickers`)
          .describe(`1-${MAX_COMPARE} tickers, e.g. ["AAPL", "MSFT"] or ["0403091220.BE", "775670417.FR"]`),
        metric: z
          .string()
          .trim()
          .min(1, "one or more metric names, comma-separated, e.g. revenue,net_income")
          .describe(`1-${MAX_COMPARE_METRICS} comma-separated metrics, e.g. revenue,net_income,assets`),
        as_of: isoDay("Filing-date cut-off, YYYY-MM-DD: only filings dated on or before that day"),
        compact: compactInput,
      }),
    },
    async ({ tickers, metric, as_of, compact }) => {
      try {
        const metrics = [...new Set(String(metric).split(",").map((m) => m.trim()).filter(Boolean))];
        if (!metrics.length || metrics.length > MAX_COMPARE_METRICS) {
          throw new Error(`metric takes 1 to ${MAX_COMPARE_METRICS} comma-separated metric names, e.g. revenue,net_income.`);
        }
        const seen = new Set();
        const list = tickers.map((t) => t.trim()).filter((t) => t && !seen.has(t.toUpperCase()) && seen.add(t.toUpperCase()));
        const results = await Promise.all(
          list.map(async (t) => {
            try {
              const out = await api("/fundamentals", { ticker: t, metric: metrics.join(","), as_of, view: "latest" });
              const empty = noDataMessage(out, t, metrics.join(","));
              if (empty && !out?.company?.market) return { t, error: empty, missing: true };
              return { t, out };
            } catch (e) {
              return { t, error: (e instanceof Error ? e.message : String(e)).trim() || "the data service gave no reason" };
            }
          }),
        );
        const ok = results.filter((r) => r.out);
        if (!ok.length) {
          const why = results.map((r) => `${r.t}: ${r.error}`).join(" ");
          // Every ticker unknown is an answer; one refused or failed call is not.
          if (results.every((r) => r.missing)) return asNotFound(why);
          throw new Error(why);
        }
        const attribution = {};
        let licence;
        const companies = results.map(({ t, out, error }) => {
          if (!out) return { ticker: t, error };
          Object.assign(attribution, out.attribution ?? {});
          licence = licence ?? out.licence;
          const values = {};
          for (const m of metrics) {
            const f = out.data?.[m];
            values[m] = f
              ? { value: f.value, unit: f.unit, fy: f.fy, fp: f.fp, end: f.end, filed: f.filed, basis: f.basis ?? null, form: f.form, ...(f.stale ? { stale: true } : {}) }
              : null;
          }
          const c = out.company ?? {};
          return {
            ticker: out.ticker ?? t,
            name: c.name ?? null,
            market: c.market ?? null,
            source: c.source?.register ?? null,
            ...(c.source?.url ? { source_url: c.source.url } : {}),
            full_history: out.full_history,
            values,
          };
        });
        const limited = ok.some((r) => limitedReply(r.out));
        const warning = periodWarning(companies, metrics);
        return asText({
          metrics,
          as_of: as_of ?? null,
          ...(warning ? { period_warning: warning } : {}),
          companies,
          note:
            "null means the company's filings held here do not state that metric (in the latest fiscal year, where " +
            "full_history is false); a missing figure is not zero. Each value is its own latest one, so two values can " +
            "come from different periods.",
          attribution,
          ...(licence ? { licence } : {}),
          ...(compact ? { compact: COMPACT_NOTE } : { market_notes: MARKET_SEMANTICS }),
          known_issues: KNOWN_ISSUES,
          ...(limited ? { more_with_licence: MORE_WITH_LICENCE.compare } : {}),
        });
      } catch (e) {
        return asError(e);
      }
    },
  );

  registerTool(
    "get_group_structure",
    {
      title: "Group structure summary for a company",
      annotations: { ...READ_ONLY, title: "Group structure summary for a company" },
      description:
        "Use when someone asks whether a company has a parent company or how many subsidiaries it has. Returns a " +
        "summary of one entity's place in the group-structure file (GLEIF relationship records, golden copy): whether " +
        "the file holds a current direct and a current ultimate accounting consolidating parent for it, and how many " +
        "current direct subsidiaries it has there, with the golden-copy date; for a US ticker, also how many subsidiaries " +
        "the issuer lists in Exhibit 21 to its latest 10-K (SEC EDGAR, a count). Summary only, the same for every key: no " +
        "names, LEIs, register numbers, periods or percentages; the reply says how the relationships themselves are " +
        "supplied. The file covers relationships where the child or the parent has its legal address in the United " +
        "States, the United Kingdom, Germany, France, Italy or Spain. Input: id, a ticker (e.g. FOXF, or a register-" +
        "number ticker such as 493455042.FR) or a 20-character LEI. Not for who holds the shares.",
      inputSchema: z.object({
        id: z
          .string()
          .trim()
          .min(1, "a ticker or a 20-character LEI")
          .max(40, "a ticker or a 20-character LEI, at most 40 characters")
          .describe("A ticker (e.g. FOXF, 493455042.FR) or a 20-character LEI"),
      }),
    },
    async ({ id }) => {
      try {
        // No `access` line: the summary is the same for every key, so the
        // keyless notice about fiscal years does not describe it.
        return toText(await api("/fundamentals/group-structure", { id }));
      } catch (e) {
        return toError(e);
      }
    },
  );

  return server;
}
