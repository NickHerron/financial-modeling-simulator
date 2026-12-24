import { DAYS_PER_MONTH } from './defaults.ts'
import { inventoryForMonth } from './inventory.ts'
import { laborForMonth } from './labor.ts'
import { addMonths, grow, monthlyLoanPayment, ratio, sum } from './math.ts'
import { opexForMonth } from './opex.ts'
import { buildBreakEven } from './breakeven.ts'
import type {
  Assumptions,
  BalanceSheetCheck,
  Evaluation,
  ModelResult,
  ModelTotals,
  MonthResult,
  ProfitabilityResult,
} from './types.ts'
import { validateAssumptions } from './validate.ts'

function receivablesTarget(revenue: number, receivableDays: number): number {
  return revenue * (receivableDays / DAYS_PER_MONTH)
}

function payablesTarget(purchasesCost: number, payableDays: number): number {
  return purchasesCost * (payableDays / DAYS_PER_MONTH)
}

function openingInventoryValue(assumptions: Assumptions): number {
  return assumptions.openingInventoryUnits * assumptions.openingInventoryUnitCost
}

function openingEquity(assumptions: Assumptions): number {
  return (
    assumptions.openingCash +
    assumptions.openingReceivables +
    openingInventoryValue(assumptions) +
    assumptions.openingNetPpe -
    assumptions.openingPayables -
    assumptions.loanPrincipal
  )
}

export function runModel(assumptions: Assumptions): ModelResult {
  const warnings: string[] = []
  const months: MonthResult[] = []
  const scheduledPayment = monthlyLoanPayment(
    assumptions.loanPrincipal,
    assumptions.loanAnnualRate,
    assumptions.loanRemainingMonths,
  )

  let beginningCash = assumptions.openingCash
  let beginningReceivables = assumptions.openingReceivables
  let beginningPayables = assumptions.openingPayables
  let beginningInventoryUnits = assumptions.openingInventoryUnits
  let beginningInventoryValue = openingInventoryValue(assumptions)
  let loanBalance = assumptions.loanPrincipal
  let remainingLoanMonths = assumptions.loanRemainingMonths
  let netPpe = assumptions.openingNetPpe
  let equity = openingEquity(assumptions)
  const balanceMonths: BalanceSheetCheck['months'] = []

  for (let monthIndex = 1; monthIndex <= assumptions.horizonMonths; monthIndex += 1) {
    const volume = grow(assumptions.monthlyVolume, assumptions.volumeGrowthRate, monthIndex)
    const unitPrice = grow(assumptions.unitPrice, assumptions.priceGrowthRate, monthIndex)
    const productRevenue = volume * unitPrice
    const otherRevenue = assumptions.otherRevenueMonthly
    const revenue = productRevenue + otherRevenue

    const inventory = inventoryForMonth({
      monthIndex,
      volume,
      unitMaterialCost: assumptions.unitMaterialCost,
      materialInflationRate: assumptions.materialInflationRate,
      inventoryDays: assumptions.inventoryDays,
      beginningUnits: beginningInventoryUnits,
      beginningValue: beginningInventoryValue,
    })
    if (beginningInventoryUnits + inventory.purchasesUnits + 1e-9 < volume) {
      warnings.push(
        `${addMonths(assumptions.startMonth, monthIndex - 1)}: available units could not cover planned sales.`,
      )
    }

    const labor = laborForMonth(assumptions, monthIndex, volume)
    const opex = opexForMonth(assumptions, monthIndex, volume)
    const depreciation = assumptions.depreciationMonthly
    netPpe = netPpe + assumptions.capexMonthly - depreciation
    if (netPpe < 0) {
      warnings.push(
        `${addMonths(assumptions.startMonth, monthIndex - 1)}: depreciation exceeded remaining net plant and equipment. The model allows a negative book value rather than stopping depreciation.`,
      )
    }
    const grossProfit = revenue - inventory.cogs
    const ebit = grossProfit - labor.total - opex.total - depreciation

    let interest = 0
    let principalRepayment = 0
    let loanPayment = 0
    if (loanBalance > 0 && remainingLoanMonths > 0) {
      interest = loanBalance * (assumptions.loanAnnualRate / 12)
      loanPayment = Math.min(scheduledPayment, loanBalance + interest)
      principalRepayment = Math.min(loanBalance, Math.max(0, loanPayment - interest))
      loanBalance = Math.max(0, loanBalance - principalRepayment)
      remainingLoanMonths -= 1
    }

    const taxableIncome = ebit - interest
    const tax = taxableIncome > 0 ? taxableIncome * assumptions.taxRate : 0
    if (taxableIncome < 0) {
      warnings.push(
        `${addMonths(assumptions.startMonth, monthIndex - 1)}: taxable income is negative. The model records zero tax and does not create a loss carryforward.`,
      )
    }
    const netIncome = taxableIncome - tax

    const endingReceivables = receivablesTarget(revenue, assumptions.receivableDays)
    const collections = beginningReceivables + revenue - endingReceivables
    const endingPayables = payablesTarget(inventory.purchasesCost, assumptions.payableDays)
    const supplierPayments = beginningPayables + inventory.purchasesCost - endingPayables

    const operatingCashFlow =
      collections - supplierPayments - labor.total - opex.total - tax - interest
    const investingCashFlow = -assumptions.capexMonthly
    const financingCashFlow = -principalRepayment
    const netCashFlow = operatingCashFlow + investingCashFlow + financingCashFlow
    const endingCash = beginningCash + netCashFlow

    const deltaReceivables = endingReceivables - beginningReceivables
    const deltaInventory = inventory.endingValue - beginningInventoryValue
    const deltaPayables = endingPayables - beginningPayables
    const indirectOperatingCashFlow =
      netIncome + depreciation - deltaReceivables - deltaInventory + deltaPayables

    const assets = endingCash + endingReceivables + inventory.endingValue + netPpe
    const liabilities = endingPayables + loanBalance
    equity += netIncome
    const imbalance = assets - liabilities - equity

    const month: MonthResult = {
      monthIndex,
      label: addMonths(assumptions.startMonth, monthIndex - 1),
      volume,
      unitPrice,
      unitMaterialCost: inventory.unitMaterialCost,
      productRevenue,
      otherRevenue,
      revenue,
      purchasesUnits: inventory.purchasesUnits,
      purchasesCost: inventory.purchasesCost,
      cogs: inventory.cogs,
      averageInventoryUnitCost: inventory.averageUnitCost,
      beginningInventoryUnits,
      beginningInventoryValue,
      endingInventoryUnits: inventory.endingUnits,
      endingInventoryValue: inventory.endingValue,
      endingNetPpe: netPpe,
      laborWages: labor.wages,
      laborBurden: labor.burden,
      laborCost: labor.total,
      fixedLaborCost: labor.fixed,
      variableLaborCost: labor.variable,
      laborByRole: labor.roles,
      opexByItem: opex.lines,
      opexTotal: opex.total,
      fixedOpex: opex.fixed,
      variableOpex: opex.variable,
      grossProfit,
      depreciation,
      ebit,
      interest,
      principalRepayment,
      loanPayment,
      loanBalance,
      taxableIncome,
      tax,
      netIncome,
      beginningReceivables,
      endingReceivables,
      collections,
      beginningPayables,
      endingPayables,
      supplierPayments,
      beginningCash,
      operatingCashFlow,
      investingCashFlow,
      financingCashFlow,
      netCashFlow,
      endingCash,
      indirectOperatingCashFlow,
      grossMargin: ratio(grossProfit, revenue),
      operatingMargin: ratio(ebit, revenue),
      netMargin: ratio(netIncome, revenue),
    }
    months.push(month)
    balanceMonths.push({
      label: month.label,
      assets,
      liabilities,
      equity,
      imbalance,
    })

    beginningCash = endingCash
    beginningReceivables = endingReceivables
    beginningPayables = endingPayables
    beginningInventoryUnits = inventory.endingUnits
    beginningInventoryValue = inventory.endingValue
  }

  const totals = summarize(months)
  const firstMonth = months[0]
  const breakEven = buildBreakEven(assumptions, firstMonth, firstMonth.loanPayment)
  const profitability = summarizeProfitability(months, totals, breakEven.contributionMarginRatio)
  const maxAbsImbalance = Math.max(...balanceMonths.map((row) => Math.abs(row.imbalance)), 0)

  if (totals.endingCash < 0) {
    warnings.push('Projected ending cash is negative. The forecast does not add automatic financing.')
  }
  if (breakEven.contributionPerUnit <= 0) {
    warnings.push('Month-1 contribution margin is not positive, so the business cannot cover variable costs.')
  }

  return {
    assumptions,
    months,
    totals,
    breakEven,
    profitability,
    balanceSheet: {
      ok: maxAbsImbalance < 1e-6,
      maxAbsImbalance,
      months: balanceMonths,
    },
    warnings: unique(warnings),
  }
}

function summarize(months: MonthResult[]): ModelTotals {
  const last = months[months.length - 1]
  return {
    revenue: sum(months.map((month) => month.revenue)),
    cogs: sum(months.map((month) => month.cogs)),
    grossProfit: sum(months.map((month) => month.grossProfit)),
    laborCost: sum(months.map((month) => month.laborCost)),
    opexTotal: sum(months.map((month) => month.opexTotal)),
    depreciation: sum(months.map((month) => month.depreciation)),
    ebit: sum(months.map((month) => month.ebit)),
    interest: sum(months.map((month) => month.interest)),
    tax: sum(months.map((month) => month.tax)),
    netIncome: sum(months.map((month) => month.netIncome)),
    operatingCashFlow: sum(months.map((month) => month.operatingCashFlow)),
    investingCashFlow: sum(months.map((month) => month.investingCashFlow)),
    financingCashFlow: sum(months.map((month) => month.financingCashFlow)),
    netCashFlow: sum(months.map((month) => month.netCashFlow)),
    endingCash: last.endingCash,
    collections: sum(months.map((month) => month.collections)),
    supplierPayments: sum(months.map((month) => month.supplierPayments)),
  }
}

function summarizeProfitability(
  months: MonthResult[],
  totals: ModelTotals,
  contributionMarginRatio: number | null,
): ProfitabilityResult {
  return {
    revenue: totals.revenue,
    grossProfit: totals.grossProfit,
    ebit: totals.ebit,
    netIncome: totals.netIncome,
    grossMargin: ratio(totals.grossProfit, totals.revenue),
    operatingMargin: ratio(totals.ebit, totals.revenue),
    netMargin: ratio(totals.netIncome, totals.revenue),
    contributionMarginRatio,
    endingCash: totals.endingCash,
    cumulativeOperatingCashFlow: totals.operatingCashFlow,
    cashMinusAccountingProfit: totals.endingCash - months[0].beginningCash - totals.netIncome,
  }
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

export function evaluateModel(assumptions: Assumptions): Evaluation {
  const issues = validateAssumptions(assumptions)
  if (issues.length > 0) {
    return { ok: false, issues }
  }
  return { ok: true, result: runModel(assumptions) }
}
