import { DEFAULT_ASSUMPTIONS, evaluateModel, FIXTURE_ASSUMPTIONS, type Assumptions } from './engine/index.ts'
import { buildScenario, type SavedScenario } from './scenarios.ts'

export type { SavedScenario }

const ASSUMPTIONS_KEY = 'fms.assumptions.v1'
const SCENARIOS_KEY = 'fms.scenarios.v1'

export function loadAssumptions(): Assumptions {
  try {
    const raw = localStorage.getItem(ASSUMPTIONS_KEY)
    if (!raw) {
      return structuredClone(DEFAULT_ASSUMPTIONS)
    }
    const parsed = JSON.parse(raw) as Assumptions
    return evaluateModel(parsed).ok ? parsed : structuredClone(DEFAULT_ASSUMPTIONS)
  } catch {
    return structuredClone(DEFAULT_ASSUMPTIONS)
  }
}

export function saveAssumptions(assumptions: Assumptions): void {
  localStorage.setItem(ASSUMPTIONS_KEY, JSON.stringify(assumptions))
}

export function loadScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(SCENARIOS_KEY)
    if (!raw) {
      return seedScenarios()
    }
    const parsed = JSON.parse(raw) as SavedScenario[]
    return Array.isArray(parsed) ? parsed : seedScenarios()
  } catch {
    return seedScenarios()
  }
}

function seedScenarios(): SavedScenario[] {
  const base = buildScenario('Workshop base', DEFAULT_ASSUMPTIONS)
  const higherPrice = buildScenario('Price +10%', {
    ...structuredClone(DEFAULT_ASSUMPTIONS),
    unitPrice: DEFAULT_ASSUMPTIONS.unitPrice * 1.1,
  })
  const fixture = buildScenario('Roundworks fixture', FIXTURE_ASSUMPTIONS)
  return [base, higherPrice, fixture].filter((scenario): scenario is SavedScenario => scenario !== null)
}

export function saveScenarios(scenarios: SavedScenario[]): void {
  localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios))
}
