---
name: compare-companies
description: Compare companies or competitors side by side on filed figures such as revenue, profit, margins, assets and equity. Use for competitor and peer analysis, benchmarking, market maps, company research and collecting candidates for transfer pricing comparables, or when the user asks which company is bigger, growing faster or more profitable. For private and listed companies in 14 markets. Checks period, currency and accounting basis before ranking anything.
---

# Compare companies on filed figures

Use the tools of the Trading Agent Data connector.

## 1. Fix the set

- Get a ticker for each company with `search_companies` (or from its register number). Japanese tickers use the EDINET code, not the stock code: Toyota Motor is EDINET code E02144 in market JP. Take the ticker as the search returns it.
- A name such as Toyota matches subsidiaries in several markets. If the user does not say which one, take the group's parent, and say so: parent and subsidiary can have very different figures.
- `compare_companies` takes up to 10 tickers and one to five metrics per call. Make a second call for more.
- The connector finds companies by name or number, not by industry or size. For a peer set, ask the user for names, or propose names and have the user confirm them.

## 2. Check before you compare

For every value, look at `fy`, `fp`, `end`, `basis` and `unit`:

- **Quarter or year**: `compare_companies` gives each company's latest filed value, which can be a quarter (`fp` Q1 to Q4) for one and a full year (`fp` FY) for another. Do not compare the two (the reply then carries `period_warning`): get the full-year row from `get_fundamentals_history` and use that.
- **Period**: fiscal years end in different months. Say so when two companies' years differ by more than a quarter.
- **Basis**: group (consolidated) and own (solo) accounts do not compare. Belgian figures are always the company's own accounts.
- **Currency**: values stay in each company's own currency. Do not convert unless the user asks; then name the rate, its date and its source.
- **Definition**: gross profit is not revenue. Use `get_data_dictionary` before comparing a detailed line item across markets.

## 3. Work out ratios

Ratios such as net margin (net income ÷ revenue) and equity ÷ assets need no currency conversion, so they suit a mixed set. Calculate them from figures of the same company, period and basis.

## 4. Present

- One row per company: value, currency, period end, filing date, basis, source.
- Leave a cell empty where a company filed no figure, and say why if the reply does. Never fill it in.
- Rank only the companies that are comparable, and list the others separately with the reason. Rank on ratios; do not rank amounts in different currencies unless they were converted.
- Keep the attribution notices with the table.

For transfer pricing, call the result a list of candidates with their filed figures. Choosing comparables needs a functional analysis that filings do not contain.

The figures are information from filings, not investment advice. Do not give buy or sell recommendations.
