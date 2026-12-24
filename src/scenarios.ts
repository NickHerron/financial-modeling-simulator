import { evaluateModel, type Assumptions } from './engine/index.ts'

export interface SavedScenario {
  id: string
  name: string
  savedAt: string
  assumptions: Assumptions
  summary: {
    revenue: number
    netIncome: number
    endingCash: number
    operatingBreakEvenUnits: number | null
    cashMinusAccountingProfit: number
  }
}

export function buildScenario(
  name: string,
  assumptions: Assumptions,
  existingNames: string[] = [],
): SavedScenario | null {
  const trimmed = name.trim()
  if (!trimmed) {
    return null
  }
  if (existingNames.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())) {
    return null
  }
  const evaluation = evaluateModel(assumptions)
  if (!evaluation.ok) {
    return null
  }
  const { result } = evaluation
  return {
    id: `scenario-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed,
    savedAt: new Date().toISOString(),
    assumptions: structuredClone(assumptions),
    summary: {
      revenue: result.totals.revenue,
      netIncome: result.totals.netIncome,
      endingCash: result.totals.endingCash,
      operatingBreakEvenUnits: result.breakEven.operatingBreakEvenUnits,
      cashMinusAccountingProfit: result.profitability.cashMinusAccountingProfit,
    },
  }
}

export function scenarioCsv(scenarios: SavedScenario[]): string {
  const header = [
    'name',
    'unitPrice',
    'monthlyVolume',
    'revenue',
    'netIncome',
    'endingCash',
    'operatingBreakEvenUnits',
    'cashMinusAccountingProfit',
  ]
  const rows = scenarios.map((scenario) =>
    [
      scenario.name,
      scenario.assumptions.unitPrice,
      scenario.assumptions.monthlyVolume,
      scenario.summary.revenue,
      scenario.summary.netIncome,
      scenario.summary.endingCash,
      scenario.summary.operatingBreakEvenUnits ?? '',
      scenario.summary.cashMinusAccountingProfit,
    ].join(','),
  )
  return [header.join(','), ...rows].join('\n')
}
