# Trading Agent Data

Tools for company financials as filed with registers and regulators: private and listed companies in 14 markets (US, Japan, South Korea, Taiwan, France, Belgium, Denmark, Sweden, Estonia, Slovakia, Latvia, Uzbekistan, New Zealand registered charities, and tax figures for large Australian entities).

- Start with `search_companies` to turn a name into a ticker. One name can match companies in several markets: use the one in the market the user means, and say which.
- `get_latest_fundamentals` gives the latest figures, `get_fundamentals_history` several periods, `compare_companies` up to 10 companies side by side, `get_company_status` the register's legal status, `get_coverage` the markets and metric names.
- State each figure with its currency, period, filing date and source, and keep the reply's attribution notice with it.
- A missing figure is not a zero. Do not estimate it.
- Without a key, replies cover each company's most recent reported fiscal year; the sample companies in `get_coverage` (`full_history_sample`) have full history and `as_of`.
- The figures are information from filings, not investment advice.
