import { describe, expect, it } from 'vitest'
import { DEFAULT_ASSUMPTIONS, FIXTURE_ASSUMPTIONS } from './defaults.ts'
import { cloneAssumptions } from './math.ts'
import { evaluateModel, runModel } from './model.ts'
import { runSensitivity } from './sensitivity.ts'
import { validateAssumptions } from './validate.ts'
import type { Assumptions } from './types.ts'

function fixture(): Assumptions {
  return cloneAssumptions(FIXTURE_ASSUMPTIONS)
}

describe('fixture business', () => {
  it('matches hand-checked revenue, cost, profit, cash, and break-even', () => {
    const result = runModel(fixture())
    const month = result.months[0]

    expect(month.revenue).toBeCloseTo(1000, 8)
    expect(month.cogs).toBeCloseTo(400, 8)
    expect(month.grossProfit).toBeCloseTo(600, 8)
    expect(month.laborCost).toBeCloseTo(200, 8)
    expect(month.opexTotal).toBeCloseTo(100, 8)
    expect(month.netIncome).toBeCloseTo(300, 8)
    expect(month.collections).toBeCloseTo(1000, 8)
    expect(month.supplierPayments).toBeCloseTo(400, 8)
    expect(month.operatingCashFlow).toBeCloseTo(300, 8)
    expect(month.endingCash).toBeCloseTo(800, 8)
    expect(result.totals.netIncome).toBeCloseTo(900, 8)
    expect(result.totals.endingCash).toBeCloseTo(1400, 8)
    expect(result.breakEven.operatingBreakEvenUnits).toBeCloseTo(50, 8)
    expect(result.breakEven.operatingBreakEvenRevenue).toBeCloseTo(500, 8)
    expect(result.profitability.cashMinusAccountingProfit).toBeCloseTo(0, 8)
    expect(result.balanceSheet.ok).toBe(true)
  })

  it('keeps cash equal to profit when working capital, capex, and debt are idle', () => {
    const result = runModel(fixture())
    for (const month of result.months) {
      expect(month.operatingCashFlow).toBeCloseTo(month.netIncome, 8)
      expect(month.indirectOperatingCashFlow).toBeCloseTo(month.operatingCashFlow, 8)
    }
  })
})

describe('assumption changes', () => {
  it('updates statements when price changes', () => {
    const assumptions = fixture()
    assumptions.unitPrice = 12
    const month = runModel(assumptions).months[0]
    expect(month.revenue).toBeCloseTo(1200, 8)
    expect(month.netIncome).toBeCloseTo(500, 8)
    expect(month.endingCash).toBeCloseTo(1000, 8)
  })

  it('updates statements when volume changes', () => {
    const assumptions = fixture()
    assumptions.monthlyVolume = 80
    assumptions.openingInventoryUnits = 80
    const month = runModel(assumptions).months[0]
    expect(month.revenue).toBeCloseTo(800, 8)
    expect(month.cogs).toBeCloseTo(320, 8)
    expect(month.netIncome).toBeCloseTo(180, 8)
  })

  it('updates statements when wage or headcount changes', () => {
    const wageCase = fixture()
    wageCase.laborRoles[0].monthlySalary = 250
    expect(runModel(wageCase).months[0].netIncome).toBeCloseTo(250, 8)

    const headcountCase = fixture()
    headcountCase.laborRoles[0].headcount = 2
    expect(runModel(headcountCase).months[0].laborCost).toBeCloseTo(400, 8)
    expect(runModel(headcountCase).months[0].netIncome).toBeCloseTo(100, 8)
  })
})

describe('cash timing', () => {
  it('reconciles cash flow with receivable and payable days', () => {
    const assumptions = fixture()
    assumptions.receivableDays = 30
    assumptions.payableDays = 15
    assumptions.openingReceivables = 0
    assumptions.openingPayables = 0
    const result = runModel(assumptions)
    const month = result.months[0]

    expect(month.endingReceivables).toBeCloseTo(1000, 8)
    expect(month.collections).toBeCloseTo(0, 8)
    expect(month.endingPayables).toBeCloseTo(200, 8)
    expect(month.supplierPayments).toBeCloseTo(200, 8)
    expect(month.netIncome).toBeCloseTo(300, 8)
    expect(month.operatingCashFlow).toBeCloseTo(-500, 8)
    expect(month.indirectOperatingCashFlow).toBeCloseTo(month.operatingCashFlow, 8)
    expect(month.endingCash).toBeCloseTo(0, 8)
    expect(result.profitability.cashMinusAccountingProfit).not.toBeCloseTo(0, 8)
    expect(result.balanceSheet.ok).toBe(true)
  })

  it('separates inventory investment from accounting profit', () => {
    const assumptions = fixture()
    assumptions.openingInventoryUnits = 0
    assumptions.inventoryDays = 30
    const month = runModel(assumptions).months[0]

    expect(month.purchasesUnits).toBeCloseTo(200, 8)
    expect(month.cogs).toBeCloseTo(400, 8)
    expect(month.netIncome).toBeCloseTo(300, 8)
    expect(month.endingInventoryValue).toBeCloseTo(400, 8)
    expect(month.operatingCashFlow).toBeCloseTo(-100, 8)
    expect(month.endingCash).toBeCloseTo(400, 8)
  })
})

describe('break-even', () => {
  it('matches the documented contribution-margin formula', () => {
    const result = runModel(fixture())
    const contribution = 10 - 4
    const fixedCosts = 200 + 100
    expect(result.breakEven.contributionPerUnit).toBeCloseTo(contribution, 8)
    expect(result.breakEven.fixedOperatingCosts).toBeCloseTo(fixedCosts, 8)
    expect(result.breakEven.operatingBreakEvenUnits).toBeCloseTo(fixedCosts / contribution, 8)
  })

  it('returns no break-even when contribution margin is not positive', () => {
    const assumptions = fixture()
    assumptions.unitPrice = 3
    const result = runModel(assumptions)
    expect(result.breakEven.operatingBreakEvenUnits).toBeNull()
  })
})

describe('validation', () => {
  it('rejects negative headcount, impossible tax rates, and similar bounds', () => {
    const negativeHeadcount = fixture()
    negativeHeadcount.laborRoles[0].headcount = -1
    expect(validateAssumptions(negativeHeadcount).some((issue) => issue.field.includes('headcount'))).toBe(true)
    expect(evaluateModel(negativeHeadcount).ok).toBe(false)

    const taxCase = fixture()
    taxCase.taxRate = 1.2
    expect(evaluateModel(taxCase).ok).toBe(false)

    const horizonCase = fixture()
    horizonCase.horizonMonths = 0
    expect(evaluateModel(horizonCase).ok).toBe(false)

    const priceCase = fixture()
    priceCase.unitPrice = 0
    expect(evaluateModel(priceCase).ok).toBe(false)
  })
})

describe('sensitivity', () => {
  it('restores the base case after evaluation', () => {
    const assumptions = fixture()
    const before = cloneAssumptions(assumptions)
    const result = runSensitivity(assumptions, 'netIncome', 0.1)

    expect(result.baseUnchanged).toBe(true)
    expect(result.restoredBaseMetric).toBeCloseTo(result.baseMetric ?? Number.NaN, 8)
    expect(assumptions).toEqual(before)
    expect(result.drivers.length).toBeGreaterThan(3)

    const price = result.drivers.find((driver) => driver.id === 'unitPrice')
    expect(price?.highMetric).toBeGreaterThan(price?.lowMetric ?? 0)
  })
})

describe('forecast growth', () => {
  it('compounds volume and keeps later months consistent with the growth assumption', () => {
    const assumptions = fixture()
    assumptions.volumeGrowthRate = 0.1
    assumptions.openingInventoryUnits = 100
    const result = runModel(assumptions)
    expect(result.months[1].volume).toBeCloseTo(110, 8)
    expect(result.months[1].revenue).toBeCloseTo(1100, 8)
    expect(result.months[1].indirectOperatingCashFlow).toBeCloseTo(result.months[1].operatingCashFlow, 8)
  })
})

describe('default workshop model', () => {
  it('balances the simplified balance sheet and keeps direct cash equal to indirect cash', () => {
    const evaluation = evaluateModel(cloneAssumptions(DEFAULT_ASSUMPTIONS))

    expect(evaluation.ok).toBe(true)
    if (!evaluation.ok) {
      return
    }
    expect(evaluation.result.balanceSheet.ok).toBe(true)
    for (const month of evaluation.result.months) {
      expect(month.indirectOperatingCashFlow).toBeCloseTo(month.operatingCashFlow, 6)
    }
  })
})
