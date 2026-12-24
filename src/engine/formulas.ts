export interface FormulaDefinition {
  id: string
  title: string
  expression: string
  inputs: string[]
  notes: string
}

export const FORMULAS: FormulaDefinition[] = [
  {
    id: 'productRevenue',
    title: 'Product revenue',
    expression: 'volume_t × unitPrice_t',
    inputs: ['monthlyVolume', 'volumeGrowthRate', 'unitPrice', 'priceGrowthRate'],
    notes: 'Month t uses base × (1 + growth)^(t − 1). Other revenue is added separately and does not grow.',
  },
  {
    id: 'revenue',
    title: 'Total revenue',
    expression: 'productRevenue_t + otherRevenueMonthly',
    inputs: ['productRevenue', 'otherRevenueMonthly'],
    notes: 'Recognized when sold. Cash collection can lag through receivable days.',
  },
  {
    id: 'purchasesUnits',
    title: 'Inventory purchases',
    expression: 'max(0, volume_t + volume_t × inventoryDays / 30 − beginningUnits_t)',
    inputs: ['volume', 'inventoryDays', 'beginningInventoryUnits'],
    notes: 'The model buys enough to cover sales and restore the target days-on-hand. It does not sell units it does not have.',
  },
  {
    id: 'cogs',
    title: 'Cost of goods sold',
    expression: 'unitsSold_t × weightedAverageUnitCost_t',
    inputs: ['beginningInventoryValue', 'purchasesCost', 'availableUnits'],
    notes: 'Inventory is valued at weighted average cost. COGS is an accounting cost, not the cash paid to suppliers.',
  },
  {
    id: 'laborCost',
    title: 'Labor cost',
    expression: 'wages × (1 + payrollTaxRate + benefitsRate)',
    inputs: ['headcount', 'monthlySalary or hourlyWage × hoursPerMonth', 'wageInflationRate'],
    notes: 'Hourly roles use hours × wage. Variable roles scale with volume relative to the base monthly volume. Burden is an employer cost on wages.',
  },
  {
    id: 'grossProfit',
    title: 'Gross profit',
    expression: 'revenue − COGS',
    inputs: ['revenue', 'cogs'],
    notes: 'Labor and operating expenses sit below gross profit in this model.',
  },
  {
    id: 'ebit',
    title: 'Operating profit',
    expression: 'grossProfit − laborCost − operatingExpenses − depreciation',
    inputs: ['grossProfit', 'laborCost', 'opexTotal', 'depreciationMonthly'],
    notes: 'Depreciation is an accounting expense and is not a cash outflow.',
  },
  {
    id: 'interest',
    title: 'Loan interest',
    expression: 'openingLoanBalance_t × annualRate / 12',
    inputs: ['loanPrincipal', 'loanAnnualRate', 'loanRemainingMonths'],
    notes: 'The payment is a standard amortizing installment computed from opening principal, rate, and remaining term.',
  },
  {
    id: 'tax',
    title: 'Income tax',
    expression: 'max(0, EBIT − interest) × taxRate',
    inputs: ['ebit', 'interest', 'taxRate'],
    notes: 'Tax is paid in the same month it is accrued. Losses produce zero tax and no carryforward.',
  },
  {
    id: 'netIncome',
    title: 'Net income',
    expression: 'EBIT − interest − tax',
    inputs: ['ebit', 'interest', 'tax'],
    notes: 'Accounting profit. It is not cash. Inventory builds, receivable timing, capital expenditure, and loan principal all separate cash from profit.',
  },
  {
    id: 'collections',
    title: 'Cash collections',
    expression: 'beginningReceivables + revenue − endingReceivables',
    inputs: ['revenue', 'receivableDays', 'openingReceivables'],
    notes: 'Ending receivables = revenue × receivableDays / 30.',
  },
  {
    id: 'supplierPayments',
    title: 'Supplier payments',
    expression: 'beginningPayables + purchasesCost − endingPayables',
    inputs: ['purchasesCost', 'payableDays', 'openingPayables'],
    notes: 'Ending payables = purchasesCost × payableDays / 30. Purchases, not COGS, drive supplier cash.',
  },
  {
    id: 'operatingCashFlow',
    title: 'Operating cash flow',
    expression: 'collections − supplierPayments − labor − operatingExpenses − tax − interest',
    inputs: ['collections', 'supplierPayments', 'laborCost', 'opexTotal', 'tax', 'interest'],
    notes: 'Direct method. The indirect method adds depreciation back to net income and adjusts for working-capital changes. Both must match.',
  },
  {
    id: 'endingCash',
    title: 'Ending cash',
    expression: 'beginningCash + operatingCashFlow − capex − loanPrincipalRepayment',
    inputs: ['openingCash', 'operatingCashFlow', 'capexMonthly', 'principalRepayment'],
    notes: 'The opening loan is treated as already drawn before the forecast starts. No automatic overdraft facility is added.',
  },
  {
    id: 'operatingBreakEvenUnits',
    title: 'Operating break-even units',
    expression: 'max(0, fixedOperatingCosts − otherRevenue) / contributionPerUnit',
    inputs: ['fixedLaborCost', 'fixedOpex', 'depreciation', 'unitPrice', 'variableCostPerUnit'],
    notes: 'Contribution per unit = price − month-1 variable cost per unit. Undefined when contribution is not positive.',
  },
  {
    id: 'cashBreakEvenUnits',
    title: 'Cash break-even units',
    expression: 'max(0, cashFixedCosts) / cashContributionPerUnit',
    inputs: ['fixedLaborCost', 'fixedOpex', 'loanPayment', 'capexMonthly', 'unitMaterialCost'],
    notes: 'Cash fixed costs exclude depreciation and include the loan installment and capital expenditure. Before tax.',
  },
  {
    id: 'cashMinusAccountingProfit',
    title: 'Cash versus profit gap',
    expression: '(endingCash − openingCash) − cumulativeNetIncome',
    inputs: ['endingCash', 'openingCash', 'netIncome'],
    notes: 'A negative gap means cash rose by less than accounting profit, usually because cash was tied up in receivables, inventory, capex, or loan principal.',
  },
]

export function formulaById(id: string): FormulaDefinition | undefined {
  return FORMULAS.find((formula) => formula.id === id)
}
