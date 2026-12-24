import { describe, expect, it } from 'vitest'
import { DEFAULT_ASSUMPTIONS, FIXTURE_ASSUMPTIONS } from './engine/index.ts'
import { buildScenario, scenarioCsv } from './scenarios.ts'

describe('scenario summaries', () => {
  it('stores calculated totals from the engine', () => {
    const scenario = buildScenario('Fixture', FIXTURE_ASSUMPTIONS)
    expect(scenario).not.toBeNull()
    expect(scenario?.summary.netIncome).toBeCloseTo(900, 8)
    expect(scenario?.summary.endingCash).toBeCloseTo(1400, 8)
    expect(scenario?.summary.operatingBreakEvenUnits).toBeCloseTo(50, 8)
  })

  it('refuses to save invalid assumptions', () => {
    const invalid = { ...DEFAULT_ASSUMPTIONS, taxRate: 1.5 }
    expect(buildScenario('Bad', invalid)).toBeNull()
  })

  it('refuses blank or duplicate scenario names', () => {
    expect(buildScenario('   ', FIXTURE_ASSUMPTIONS)).toBeNull()
    expect(buildScenario('Fixture', FIXTURE_ASSUMPTIONS, ['fixture'])).toBeNull()
  })

  it('exports a comparison row for each scenario', () => {
    const first = buildScenario('Base', FIXTURE_ASSUMPTIONS)
    const secondAssumptions = { ...FIXTURE_ASSUMPTIONS, unitPrice: 12 }
    const second = buildScenario('Higher price', secondAssumptions)
    expect(first && second).toBeTruthy()
    if (!first || !second) {
      return
    }
    const csv = scenarioCsv([first, second])
    expect(csv.split('\n')).toHaveLength(3)
    expect(csv).toContain('Higher price')
  })
})
