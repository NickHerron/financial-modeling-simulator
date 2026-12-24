import { ratio } from './math.ts'
import type { Assumptions, BreakEvenPoint, BreakEvenResult, MonthResult } from './types.ts'

function unitsFromFixed(fixedCosts: number, contributionPerUnit: number): number | null {
  if (contributionPerUnit <= 0) {
    return null
  }
  return Math.max(0, fixedCosts / contributionPerUnit)
}

export function buildBreakEven(
  assumptions: Assumptions,
  firstMonth: MonthResult,
  loanPayment: number,
): BreakEvenResult {
  const notes: string[] = [
    'Break-even uses month-1 prices, costs, and volume mix. It is a run-rate calculation, not a forecast of the month when cash turns positive.',
    'Operating break-even is before interest and tax. Depreciation is treated as a fixed operating cost.',
    'Cash break-even excludes depreciation, includes the scheduled loan payment and monthly capital expenditure, and assumes working-capital balances are stable.',
    'Other revenue reduces the unit volume needed to cover fixed costs.',
  ]

  const volume = firstMonth.volume
  const unitPrice = firstMonth.unitPrice
  const otherRevenue = firstMonth.otherRevenue
  const variableCosts =
    firstMonth.cogs + firstMonth.variableLaborCost + firstMonth.variableOpex
  const variableCostPerUnit = volume === 0 ? firstMonth.unitMaterialCost : variableCosts / volume
  const contributionPerUnit = unitPrice - variableCostPerUnit
  const contributionMarginRatio = ratio(contributionPerUnit, unitPrice)
  const fixedOperatingCosts =
    firstMonth.fixedLaborCost + firstMonth.fixedOpex + firstMonth.depreciation - otherRevenue
  const financedFixedCosts = fixedOperatingCosts + firstMonth.interest
  const cashVariableCostPerUnit =
    volume === 0
      ? firstMonth.unitMaterialCost
      : (firstMonth.purchasesCost + firstMonth.variableLaborCost + firstMonth.variableOpex) / volume
  const cashContributionPerUnit = unitPrice - cashVariableCostPerUnit
  const cashFixedCosts =
    firstMonth.fixedLaborCost +
    firstMonth.fixedOpex +
    loanPayment +
    assumptions.capexMonthly -
    otherRevenue

  const operatingBreakEvenUnits = unitsFromFixed(fixedOperatingCosts, contributionPerUnit)
  const financedBreakEvenUnits = unitsFromFixed(financedFixedCosts, contributionPerUnit)
  const cashBreakEvenUnits = unitsFromFixed(cashFixedCosts, cashContributionPerUnit)

  if (contributionPerUnit <= 0) {
    notes.push('Contribution margin per unit is not positive, so operating break-even is undefined.')
  }
  if (cashContributionPerUnit <= 0) {
    notes.push('Cash contribution per unit is not positive, so cash break-even is undefined.')
  }
  if (volume === 0) {
    notes.push('Month-1 volume is zero, so unit costs use the material purchase price and variable labor or marketing per unit cannot be observed.')
  }

  const maxVolume = Math.max(
    assumptions.monthlyVolume * 2,
    (operatingBreakEvenUnits ?? 0) * 1.6,
    (cashBreakEvenUnits ?? 0) * 1.6,
    10,
  )
  const steps = 24
  const curve: BreakEvenPoint[] = []
  for (let index = 0; index <= steps; index += 1) {
    const pointVolume = (maxVolume * index) / steps
    const revenue = pointVolume * unitPrice + otherRevenue
    const totalCost =
      fixedOperatingCosts + otherRevenue + firstMonth.interest + pointVolume * variableCostPerUnit
    const cashOutflow =
      cashFixedCosts + otherRevenue + pointVolume * cashVariableCostPerUnit
    curve.push({
      volume: pointVolume,
      revenue,
      totalCost,
      operatingProfit: revenue - totalCost,
      cashOutflow,
      cashSurplus: revenue - cashOutflow,
    })
  }

  return {
    unitPrice,
    otherRevenue,
    variableCostPerUnit,
    contributionPerUnit,
    contributionMarginRatio,
    fixedOperatingCosts,
    operatingBreakEvenUnits,
    operatingBreakEvenRevenue:
      operatingBreakEvenUnits === null ? null : operatingBreakEvenUnits * unitPrice + otherRevenue,
    financedFixedCosts,
    financedBreakEvenUnits,
    cashVariableCostPerUnit,
    cashContributionPerUnit,
    cashFixedCosts,
    cashBreakEvenUnits,
    cashBreakEvenRevenue:
      cashBreakEvenUnits === null ? null : cashBreakEvenUnits * unitPrice + otherRevenue,
    curve,
    notes,
  }
}
