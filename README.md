# Financial Modeling and Business Simulator

An interactive planning model for one business. Change price, volume, labor, inventory, expenses, or cash-timing assumptions and the statements recalculate immediately. Every reported figure can be opened to the formula that produced it.

This project is an educational planning model. It is not accounting, tax, or investment advice.

## Why this exists

A useful business model has to keep three things honest at once:

1. Accounting profit and cash are different numbers.
2. Break-even and sensitivity only mean something if the formulas are visible.
3. A forecast is a projection from stated assumptions, not a prediction.

This repository implements that model as a tested TypeScript engine and a local React interface. All figures come from user assumptions and documented defaults. There is no paid market-data API and no hosted backend.

## Features

- Revenue, labor, inventory, and operating-expense modeling
- Monthly income statement, cash flow, and a documented forecast
- Operating and cash break-even, with a volume chart
- Profitability margins and an explicit cash-versus-profit gap
- Immediate recalculation when a valid assumption changes
- Labor role editor and operating-expense line editor
- Scenario save, load, compare, and JSON/CSV export
- One-at-a-time sensitivity table and tornado chart
- Formula drawer and formula catalog
- Local persistence in the browser

## Install and run

Requirements: Node.js 22 or later and npm.

```bash
npm install
npm test
npm run dev
```

Then open the local URL printed by Vite. The default workshop case loads automatically.

Other commands:

```bash
npm run lint
npm run build
npm run preview
```

No environment variables, API keys, or paid services are required.

## How to use the model

1. Edit drivers in the left panel. Valid changes recalculate the open view.
2. Use **Statements** for income, cash flow, break-even, profitability, and the monthly forecast.
3. Use **Labor, inventory, expenses** to inspect role cost, purchases, weighted-average COGS, and expense lines.
4. Save named cases on **Scenarios**, select at least two, and compare them.
5. Use **Sensitivity** to shock one driver at a time. The live model is restored after each evaluation.
6. Open a KPI or a formula card to read the expression, inputs, and limits.

Reset defaults restores the Northline Workshop example. That company is fictional.

## Architecture

The calculation engine lives in `src/engine` and does not import React. The interface subscribes to engine output. Saved scenarios stay in `localStorage`.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/ASSUMPTIONS.md](docs/ASSUMPTIONS.md), and [docs/FORMULAS.md](docs/FORMULAS.md).

```text
Assumption editor -> validation -> model engine -> statements and KPIs
                                      |
                                      +--> scenario store
                                      +--> sensitivity runner
                                      +--> formula registry
```

## Default example

Northline Workshop sells a single product. The opening case uses a 12-month horizon, a unit price of 56, monthly price and volume growth, hourly assembly labor, salaried supervision, 30 inventory days, receivable and payable days, depreciation, capital expenditure, and an amortizing loan. Those defaults exist so the charts and statements have a complete worked example. They are not market data.

A smaller Roundworks fixture is used in the unit tests. Month 1 of that fixture is hand-checkable:

- Price 10, volume 100, material cost 4
- Revenue 1,000, COGS 400, labor 200, operating expenses 100
- Net income 300, ending cash 800 from opening cash 500
- Operating break-even 50 units

## Tests

```bash
npm test
```

The suite checks:

- Fixture revenue, cost, profit, cash, and break-even
- Statement updates after price, volume, wage, and headcount changes
- Cash-flow reconciliation with receivable, payable, and inventory timing
- Direct cash flow against the indirect working-capital check
- Break-even against the documented contribution-margin formula
- Rejection of negative headcount, impossible tax rates, and similar bounds
- Sensitivity restoration of the base case
- Scenario summary and export helpers

## Screenshots

Screenshots below are from the running application.

![Statements view with cash and profit reported separately](screenshots/statements.png)

![Labor, inventory, and operating expense detail](screenshots/costs.png)

![Saved scenario comparison](screenshots/scenarios.png)

![Sensitivity tornado chart](screenshots/sensitivity.png)

![Formula catalog](screenshots/formulas.png)

## Limitations

- One company, one primary product, monthly periods only
- Weighted-average inventory, not FIFO or specific identification
- Tax is computed monthly on positive taxable income, with no loss carryforward, credits, or deferred tax
- Depreciation is an independent monthly assumption; it is not a full fixed-asset register
- The loan is already outstanding at the start; the model does not simulate a new draw
- No balance-sheet financing plug, dividends, or multi-currency support
- Scenario storage is local to one browser
- The forecast is only as good as the assumptions entered

## License

MIT. See [LICENSE](LICENSE).
