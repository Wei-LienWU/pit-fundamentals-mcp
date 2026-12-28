---
name: point-in-time
description: Find what a company had reported by a past date, without look-ahead bias. Use for backtests, event studies, research datasets and reviews of what was on file when a decision was made, or when the user asks when a company filed its accounts, when a figure became public, or what an earlier filing said before it was restated. Uses the filing date of each figure, not the period end.
---

# What had been filed by a past date

A figure for December is not known in December: it becomes known when the accounts are filed, often months later. Use the tools of the Trading Agent Data connector to answer as of a date.

## Steps

1. Find the ticker with `search_companies`.
2. Call `get_latest_fundamentals` or `get_fundamentals_history` with `as_of` set to the day (YYYY-MM-DD). The reply holds only figures dated on or before that day.
3. Give each figure with its period end and its filing date. Example: on 2022-01-01 the latest annual revenue on file for Apple was USD 365.8 billion, for the year to September 2021, filed on 2021-10-29.
4. To show what changed, run the same call for two dates and compare.

## What works without a key

- `as_of` and full history work for the sample companies that `get_coverage` lists under `full_history_sample`, such as Apple, TSMC and Samsung Electronics.
- For any other company the reply says that `as_of` needs a licence key. Tell the user so, and offer the most recent fiscal year with its filing date instead. Do not present the latest figures as if they were on file at the earlier date.

## How each market dates a filing

`get_coverage` gives the rule per market. Most use the register's or regulator's own filing or publication date. Taiwan gives none per report, so the date there is the report's statutory deadline. For Sweden, Slovakia, Latvia and New Zealand charities, a date close to it stands in for the filing date; the methodology page has each rule: https://www.tradingagentapp.com/fundamentals/methodology

## In a backtest

- Join on the filing date, never on the period end.
- If a filing date falls on the trading day itself, use the figure from the next trading day, since the time of day is not given.
- Keep `null` for a figure not yet filed. Do not carry back a later one.
- Report the data and the dates. Do not state or imply a return.
