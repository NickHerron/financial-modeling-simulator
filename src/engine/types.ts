export type LaborBasis = 'salary' | 'hourly'
export type CostBehavior = 'fixed' | 'variable'

export interface LaborRole {
  id: string
  name: string
  basis: LaborBasis
  headcount: number
  monthlySalary: number
  hourlyWage: number
  hoursPerMonth: number
  costBehavior: CostBehavior
}

export interface OperatingExpenseItem {
  id: string
  name: string
  monthlyAmount: number
  costBehavior: CostBehavior
}

export interface Assumptions {
  companyName: string
  currencyCode: 'USD'
  startMonth: string
  horizonMonths: number

  unitPrice: number
  monthlyVolume: number
  otherRevenueMonthly: number
  priceGrowthRate: number
  volumeGrowthRate: number

  unitMaterialCost: number
  materialInflationRate: number
  openingInventoryUnits: number
  openingInventoryUnitCost: number
  inventoryDays: number

  laborRoles: LaborRole[]
  payrollTaxRate: number
  benefitsRate: number
  wageInflationRate: number

  operatingExpenses: OperatingExpenseItem[]
  opexInflationRate: number

  receivableDays: number
  payableDays: number
  openingCash: number
  openingReceivables: number
  openingPayables: number

  taxRate: number
  openingNetPpe: number
  depreciationMonthly: number
  capexMonthly: number

  loanPrincipal: number
  loanAnnualRate: number
  loanRemainingMonths: number
}

export interface ValidationIssue {
  field: string
  message: string
}

export interface RoleCost {
  id: string
  name: string
  wages: number
  burden: number
  total: number
  costBehavior: CostBehavior
}

export interface OpexLine {
  id: string
  name: string
  amount: number
  costBehavior: CostBehavior
}

export interface MonthResult {
  monthIndex: number
  label: string
  volume: number
  unitPrice: number
  unitMaterialCost: number
  productRevenue: number
  otherRevenue: number
  revenue: number
  purchasesUnits: number
  purchasesCost: number
  cogs: number
  averageInventoryUnitCost: number
  beginningInventoryUnits: number
  beginningInventoryValue: number
  endingInventoryUnits: number
  endingInventoryValue: number
  endingNetPpe: number
  laborWages: number
  laborBurden: number
  laborCost: number
  fixedLaborCost: number
  variableLaborCost: number
  laborByRole: RoleCost[]
  opexByItem: OpexLine[]
  opexTotal: number
  fixedOpex: number
  variableOpex: number
  grossProfit: number
  depreciation: number
  ebit: number
  interest: number
  principalRepayment: number
  loanPayment: number
  loanBalance: number
  taxableIncome: number
  tax: number
  netIncome: number
  beginningReceivables: number
  endingReceivables: number
  collections: number
  beginningPayables: number
  endingPayables: number
  supplierPayments: number
  beginningCash: number
  operatingCashFlow: number
  investingCashFlow: number
  financingCashFlow: number
  netCashFlow: number
  endingCash: number
  indirectOperatingCashFlow: number
  grossMargin: number | null
  operatingMargin: number | null
  netMargin: number | null
}

export interface BreakEvenPoint {
  volume: number
  revenue: number
  totalCost: number
  operatingProfit: number
  cashOutflow: number
  cashSurplus: number
}

export interface BreakEvenResult {
  unitPrice: number
  otherRevenue: number
  variableCostPerUnit: number
  contributionPerUnit: number
  contributionMarginRatio: number | null
  fixedOperatingCosts: number
  operatingBreakEvenUnits: number | null
  operatingBreakEvenRevenue: number | null
  financedFixedCosts: number
  financedBreakEvenUnits: number | null
  cashVariableCostPerUnit: number
  cashContributionPerUnit: number
  cashFixedCosts: number
  cashBreakEvenUnits: number | null
  cashBreakEvenRevenue: number | null
  curve: BreakEvenPoint[]
  notes: string[]
}

export interface ProfitabilityResult {
  revenue: number
  grossProfit: number
  ebit: number
  netIncome: number
  grossMargin: number | null
  operatingMargin: number | null
  netMargin: number | null
  contributionMarginRatio: number | null
  endingCash: number
  cumulativeOperatingCashFlow: number
  cashMinusAccountingProfit: number
}

export interface BalanceSheetCheck {
  ok: boolean
  maxAbsImbalance: number
  months: Array<{
    label: string
    assets: number
    liabilities: number
    equity: number
    imbalance: number
  }>
}

export interface ModelTotals {
  revenue: number
  cogs: number
  grossProfit: number
  laborCost: number
  opexTotal: number
  depreciation: number
  ebit: number
  interest: number
  tax: number
  netIncome: number
  operatingCashFlow: number
  investingCashFlow: number
  financingCashFlow: number
  netCashFlow: number
  endingCash: number
  collections: number
  supplierPayments: number
}

export interface ModelResult {
  assumptions: Assumptions
  months: MonthResult[]
  totals: ModelTotals
  breakEven: BreakEvenResult
  profitability: ProfitabilityResult
  balanceSheet: BalanceSheetCheck
  warnings: string[]
}

export type Evaluation =
  | { ok: true; result: ModelResult }
  | { ok: false; issues: ValidationIssue[] }

export type SensitivityMetric =
  | 'netIncome'
  | 'endingCash'
  | 'operatingBreakEvenUnits'
  | 'operatingCashFlow'

export interface SensitivityDriverResult {
  id: string
  label: string
  unit: string
  baseValue: number
  lowValue: number
  highValue: number
  lowMetric: number | null
  highMetric: number | null
  baseMetric: number | null
  lowDelta: number | null
  highDelta: number | null
  swing: number | null
}

export interface SensitivityResult {
  metric: SensitivityMetric
  shock: number
  baseMetric: number | null
  drivers: SensitivityDriverResult[]
  restoredBaseMetric: number | null
  baseUnchanged: boolean
}
