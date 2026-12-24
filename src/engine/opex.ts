import { grow } from './math.ts'
import { volumeScale } from './labor.ts'
import type { Assumptions, OpexLine } from './types.ts'

export function opexForMonth(
  assumptions: Assumptions,
  monthIndex: number,
  volume: number,
): { lines: OpexLine[]; total: number; fixed: number; variable: number } {
  const inflation = grow(1, assumptions.opexInflationRate, monthIndex)
  const lines = assumptions.operatingExpenses.map((item) => {
    const scale = volumeScale(volume, assumptions.monthlyVolume, item.costBehavior)
    return {
      id: item.id,
      name: item.name,
      amount: item.monthlyAmount * inflation * scale,
      costBehavior: item.costBehavior,
    }
  })
  const total = lines.reduce((sum, line) => sum + line.amount, 0)
  const fixed = lines
    .filter((line) => line.costBehavior === 'fixed')
    .reduce((sum, line) => sum + line.amount, 0)
  const variable = lines
    .filter((line) => line.costBehavior === 'variable')
    .reduce((sum, line) => sum + line.amount, 0)
  return { lines, total, fixed, variable }
}
