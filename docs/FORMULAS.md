# Formula notes

This model is an educational planning tool. It is not accounting, tax, or investment advice.

All money amounts are USD. A month is treated as 30 days for working-capital timing. Growth rates are monthly and compound: `value_t = base × (1 + rate)^(t − 1)`.

## Revenue

- Product revenue in month `t` = `volume_t × unitPrice_t`
- Total revenue = product revenue + other monthly revenue
- Other revenue does not grow

## Inventory and cost of goods sold

- Target ending units = `volume_t × inventoryDays / 30`
- Purchases = `max(0, volume_t + target ending units − beginning units)`
- If opening stock cannot cover sales, purchases are raised to fill the gap
- Available cost = beginning inventory value + purchases × current material cost
- Weighted-average unit cost = available cost / available units
- COGS = units sold × weighted-average unit cost
- Ending inventory value = available cost − COGS

COGS is an accounting cost. Supplier cash depends on purchases and payable days.

## Labor

- Salary role wages = headcount × monthly salary × wage inflation factor
- Hourly role wages = headcount × hours per month × hourly wage × wage inflation factor
- Variable roles scale with `volume_t / base monthly volume`
- Burden = wages × (payroll tax rate + benefits rate)
- Labor cost = wages + burden

## Operating expenses

Each line grows with operating-expense inflation. Variable lines also scale with volume.

## Income statement

- Gross profit = revenue − COGS
- Operating profit (EBIT) = gross profit − labor − operating expenses − depreciation
- Interest = opening loan balance × annual rate / 12
- Tax = `max(0, EBIT − interest) × tax rate`
- Net income = EBIT − interest − tax

Losses produce zero tax. There is no loss carryforward. Depreciation is not a cash outflow.

## Cash flow

- Ending receivables = revenue × receivable days / 30
- Collections = beginning receivables + revenue − ending receivables
- Ending payables = purchases cost × payable days / 30
- Supplier payments = beginning payables + purchases cost − ending payables
- Operating cash flow = collections − supplier payments − labor − operating expenses − tax − interest
- Investing cash flow = − monthly capital expenditure
- Financing cash flow = − loan principal repayment
- Ending cash = beginning cash + operating + investing + financing cash flow

The indirect check is:

`net income + depreciation − Δ receivables − Δ inventory + Δ payables`

Direct and indirect operating cash flow must match.

The opening loan is treated as already drawn before the forecast starts. The model does not add automatic financing if cash goes negative.

## Plant and equipment

Ending net plant = beginning net plant + capital expenditure − depreciation. Opening net plant is an assumption. Depreciation is not automatically derived from new capital expenditure beyond that monthly depreciation figure.

## Break-even

Month-1 run rate, before tax:

- Variable cost per unit = (COGS + variable labor + variable operating expenses) / volume
- Contribution per unit = price − variable cost per unit
- Operating fixed costs = fixed labor + fixed operating expenses + depreciation − other revenue
- Operating break-even units = operating fixed costs / contribution per unit

Cash break-even excludes depreciation and includes the loan installment and monthly capital expenditure. It assumes working-capital balances are stable. If contribution is not positive, break-even is undefined.

## Cash versus profit

Cash-minus-profit gap = `(ending cash − opening cash) − cumulative net income`

A non-zero gap is expected when cash is tied up in receivables or inventory, or when capital expenditure, depreciation, or loan principal move cash without moving profit by the same amount.

## Sensitivity

Each driver is shocked on a cloned assumption set. The live model is not mutated. After the run, the base case is evaluated again and must match the original result.
