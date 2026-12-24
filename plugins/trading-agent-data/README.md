# Trading Agent Data

Company financials from the filings themselves. With this plugin, Claude reads the balance sheet, income statement and cash flow figures that companies file with registers and regulators, for about 4.3 million private and listed companies and other entities in 14 markets. Each figure comes with its source and its filing date.

## What you can ask

- "What were LEGO A/S's revenue and net income for 2025, and when were the accounts filed?"
- "We are about to sign with Kia Sales Slovakia. What does the register say, and what do its last accounts show?"
- "Compare the latest revenue and net income of Toyota, TSMC and Samsung Electronics."
- "What annual revenue had Apple reported by 1 January 2022?"

## Install

In Claude Code:

```
/plugin install trading-agent-data --marketplace Wei-LienWU/pit-fundamentals-mcp
```

## What is in it

| Skill | Use it for |
| --- | --- |
| `company-financials` | a company's filed figures: revenue, profit, assets, equity, cash flow and detailed line items |
| `supplier-check` | KYB, vendor onboarding and supplier due diligence from filed accounts and register status |
| `compare-companies` | competitors or peers side by side, and candidates for transfer pricing comparables |
| `point-in-time` | what had been filed by a past date, for backtests and reviews |

The skills use one connector, the Trading Agent Data MCP server at `https://www.tradingagentapp.com/api/mcp`. Its eight tools are read-only.

## Coverage

United States (SEC EDGAR), Japan (EDINET), South Korea (OpenDART), Taiwan (Taiwan Stock Exchange), France (INPI), Belgium (National Bank of Belgium), Denmark (Danish Business Authority), Sweden (Bolagsverket), Estonia (e-Business Register), Slovakia (Register of Financial Statements), Latvia (Register of Enterprises), Uzbekistan (openinfo.uz), New Zealand registered charities, and income-tax figures for large Australian entities (Australian Taxation Office). How each market dates a filing is on the [methodology page](https://www.tradingagentapp.com/fundamentals/methodology); in Taiwan it is the report's statutory deadline.

## Access

The plugin works without an account or a key: every company's most recent reported fiscal year, and full history for about 60 sample companies such as Apple, TSMC and Samsung Electronics. Full history and past-date queries for every company need a licence key; see the [developer page](https://www.tradingagentapp.com/developers#mcp).

## What it sends

The plugin has no hooks, scripts or local programs. When Claude calls a tool, the request (company name or ticker, metric names, dates) goes to the MCP server named above and nowhere else. Your conversation is not sent. Section 5e of the [privacy policy](https://www.tradingagentapp.com/privacy#ai-assistants) says what the server keeps and for how long.

## The data and its licence

Figures are given as filed, as information, not investment advice; the data has no forecasts or ratings. The files of this plugin are MIT licensed. The data is not: without a key it is supplied under the [Trading Agent Data Free Licence](https://www.tradingagentapp.com/licences/free) and each source's terms. Keep the attribution notices with the figures. Danish data must not be used for direct marketing.

## Support

contact@tradingagentapp.com, or the [contact page](https://www.tradingagentapp.com/contact). Operated by WU Capital Limited.
