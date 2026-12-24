# Architecture

The application is a local React and Vite client. There is no backend, no paid API, and no market-data feed.

```text
Assumption editor
        |
        v
validateAssumptions -> runModel
        |                 |
        |                 +--> monthly statements
        |                 +--> break-even curve
        |                 +--> profitability totals
        |                 +--> balance-sheet check
        |
        +--> scenario store (localStorage)
        +--> sensitivity runner (cloned assumptions)
        +--> formula registry used by the drawer
```

## Modules

- `src/engine/` holds the TypeScript calculation engine. It has no React imports.
- `src/engine/validate.ts` rejects out-of-bound assumptions before any statement is produced.
- `src/engine/model.ts` builds the monthly forecast, cash timing, loan schedule, and totals.
- `src/engine/sensitivity.ts` evaluates one-at-a-time shocks and restores the base case.
- `src/ui/` renders statements, cost detail, scenarios, sensitivity, and the formula drawer.
- `src/storage.ts` persists the live assumptions and saved scenarios in the browser.

## Runtime

```bash
npm install
npm test
npm run dev
```

The development server is the documented start path. Saved scenarios remain on the local machine.
