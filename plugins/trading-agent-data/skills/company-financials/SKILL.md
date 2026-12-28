---
name: company-financials
description: Look up a company's filed financial statements and annual accounts. Use when the user asks for a company's revenue or turnover, profit, assets, equity, cash flow, balance sheet, income statement or annual report, how they changed over the years, or how to get the accounts of a private company or a foreign company from its registration number or VAT number. Covers private and listed companies in the 14 markets of Trading Agent Data (US, Japan, South Korea, Taiwan, France, Belgium, Denmark, Sweden, Estonia, Slovakia, Latvia, Uzbekistan, New Zealand charities, large Australian entities). Picks the right legal entity and gives each figure with its period, filing date and source.
---

# Company financials from filings

Use the tools of the Trading Agent Data connector. They return figures as companies filed them with registers and regulators.

## 1. Find the right company

- Call `search_companies` with the name. Add `market` (for example `DK`, `JP`, `TW`) when the user names a country.
- One name can match companies in several markets, such as LEGO A/S in Denmark and a US company whose ticker is LEGO. Use the entity in the market the user means, and say which one it was (name, ticker, market).
- If it is not clear which one the user means, list the matches with their markets and ask.
- With a register number, skip the search. The ticker is the number, a full stop and the market code, with no spaces. The market codes are DK (with the CVR number), BE (KBO/BCE number), FR (SIREN), SE (organisation number, no hyphen), EE, SK (IČO) and LV (registration number).

## 2. Read the figures

- Current figures: `get_latest_fundamentals` with the ticker. Name the metrics if the user asked for a few, such as `revenue,net_income`.
- The latest value can be a quarter for a company that files quarterly. If the user asks about a year, use the row whose `fp` is FY.
- Several years or quarters: `get_fundamentals_history`, with `metric` and with `from` set to the earliest period end asked about. If the reply says `full_history: false`, it holds the most recent fiscal year only.
- Metric names are listed by `get_coverage` (for example `revenue`, `net_income`, `assets`, `equity`, `cash_flow_operating`). If one comes back in `metrics_not_found`, take the matching name from that list, or leave `metric` out to get them all.
- `get_data_dictionary` defines each detailed line item per market.
- `found: false` means nothing is on file for that ticker. Read its `note`, then search by name.

## 3. Give the answer

- State each figure with its currency, period (fiscal year or quarter, and period end), filing date and source register.
- Say whether the accounts are the group's (consolidated) or the company's own (solo) when the reply states the basis.
- Keep the reply's attribution notice with the figures.
- If the reply covers one fiscal year, say which. Do not estimate other years or fill a gap: a missing figure is not a zero.

## 4. Read the data correctly

- Taiwan quarterly values are single-quarter amounts. Do not subtract neighbouring quarters. A full-year row stands in for the fourth quarter.
- Taiwan gives no filing date per report, so `filed` there is the report's statutory deadline. For Sweden, Slovakia, Latvia and New Zealand charities, `filed` stands in for the filing date; `get_coverage` says how each is set.
- For quarterly rows in the US and Taiwan, `fy` and `fp` name the calendar quarter that holds the period end.
- `stale: true` means the company has filed since without that metric, so the figure is not current.
- Many small Danish and Belgian companies file gross profit in place of revenue. Report it as gross profit.

## 5. Scope

The data holds no share prices, forecasts or ratings, and no information about individuals. Do not turn it into buy or sell recommendations or price targets.
