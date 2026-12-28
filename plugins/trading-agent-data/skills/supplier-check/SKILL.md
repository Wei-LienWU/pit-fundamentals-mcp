---
name: supplier-check
description: Check a supplier, customer, tenant or other counterparty from its filed accounts. Use for KYB, vendor onboarding, supplier due diligence, or when the user asks whether a foreign company is real, exists in a register, is in liquidation, makes a profit, has positive equity, or what its accounts show before working with it. Covers private and listed companies in 14 markets. Gives register status where the register publishes one, the latest filed accounts and what they show, each line with its date and source.
---

# Check a counterparty from its filed accounts

Aim for one short sheet the user can file, where every line has a date and a source. Use the tools of the Trading Agent Data connector.

## 1. Identify the legal entity

- Ask for the registered name, the country and the register number if the user has them. The number on an invoice or contract is a better key than a trading name.
- With the number, build the ticker: the number, a full stop and the market code, with no spaces. The market codes are DK (with the CVR number), BE (KBO/BCE number), FR (SIREN), SE (organisation number, no hyphen), EE, SK (IČO) and LV (registration number). Otherwise call `search_companies` with the name and `market`.
- Compare the name, market and number returned with what the user gave. If more than one entity fits, list them and ask. Do not guess.

## 2. Register status

- Call `get_company_status`. Report the value, the register's own label, `since` and `as_of`.
- The status is held for Estonia, Latvia, Slovakia and New Zealand charities. For another market the reply says `not_collected`: write "status: check the register" with the register's name, and go on.
- `no_end_recorded` means the register records no end for the company. It is not a statement that the company is active.

## 3. Latest accounts

- Call `get_latest_fundamentals`. Take revenue (or gross profit where the filing gives that instead), operating income, net income, assets, equity, liabilities, current assets, current liabilities, cash and employees, where filed.
- Note the period end, filing date, currency and basis (group accounts or the company's own).
- For a trend, call `get_fundamentals_history` with a few metrics (`revenue,net_income,equity`) and `from` set five years back; without them the row limit can cut the older years. If the reply says `full_history: false`, it holds the most recent fiscal year only: show that year, and say that earlier years need a licence key.

## 4. What the accounts show

Work these out from the filed figures and show the arithmetic:

- equity: positive or negative, and as a share of assets;
- result for the year, and net income as a share of revenue;
- current assets divided by current liabilities, if both are filed;
- age of the accounts: period end against today. If the period ended more than 18 months ago, say so and suggest looking in the register for a newer filing.

## 5. Group

Call `get_group_structure`. It says whether the company has a parent on record and how many direct subsidiaries, as a summary without names. The file behind it covers only some countries (the reply's `scope` says which), so `found: false` does not show that a company has no parent. Write "not covered by this source" if the company's country is outside that scope, otherwise "no group record found", and suggest asking the company.

## 6. Write the sheet

A table with the columns item, figure, period, filed, source. Under it, two short lists:

- **Points to follow up**: facts only, such as negative equity, old accounts, a status other than active, or a name that differs from the one given.
- **Not part of this check**: identity of the people behind the company, beneficial owners, sanctions, adverse media and payment behaviour. These need other sources.

## Limits

- Give facts, not a score, a credit rating or a pass or fail. The decision is the user's.
- A missing filing can mean a merger, a new company or an exemption. It does not show a problem by itself.
- Do not use Swedish figures to assess creditworthiness, French data to screen individuals, or Danish data for direct marketing.
- Keep the attribution notices with the figures.
