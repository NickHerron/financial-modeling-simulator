import { cloneAssumptions } from './math.ts'
import { evaluateModel } from './model.ts'
import type {
  Assumptions,
  ModelResult,
  SensitivityDriverResult,
  SensitivityMetric,
  SensitivityResult,
} from './types.ts'

interface DriverSpec {
  id: string
  label: string
  unit: string
  read: (assumptions: Assumptions) => number
  write: (assumptions: Assumptions, value: number) => void
  shockMode: 'relative' | 'days'
}

const DRIVERS: DriverSpec[] = [
  {
    id: 'unitPrice',
    label: 'Unit price',
    unit: 'USD / unit',
    read: (assumptions) => assumptions.unitPrice,
    write: (assumptions, value) => {
      assumptions.unitPrice = value
    },
    shockMode: 'relative',
  },
  {
    id: 'monthlyVolume',
    label: 'Monthly volume',
    unit: 'units / month',
    read: (assumptions) => assumptions.monthlyVolume,
    write: (assumptions, value) => {
      assumptions.monthlyVolume = Math.max(0, value)
    },
    shockMode: 'relative',
  },
  {
    id: 'unitMaterialCost',
    label: 'Unit material cost',
    unit: 'USD / unit',
    read: (assumptions) => assumptions.unitMaterialCost,
    write: (assumptions, value) => {
      assumptions.unitMaterialCost = Math.max(0, value)
    },
    shockMode: 'relative',
  },
  {
    id: 'wageRates',
    label: 'Wage rates',
    unit: 'index',
    read: () => 1,
    write: (assumptions, value) => {
      assumptions.laborRoles = assumptions.laborRoles.map((role) => ({
        ...role,
        monthlySalary: role.monthlySalary * value,
        hourlyWage: role.hourlyWage * value,
      }))
    },
    shockMode: 'relative',
  },
  {
    id: 'headcount',
    label: 'Largest role headcount',
    unit: 'FTE',
    read: (assumptions) =>
      assumptions.laborRoles.reduce(
        (largest, role) => (role.headcount > largest ? role.headcount : largest),
        0,
      ),
    write: (assumptions, value) => {
      const largest = assumptions.laborRoles.reduce((best, role) =>
        role.headcount > best.headcount ? role : best,
      )
      assumptions.laborRoles = assumptions.laborRoles.map((role) =>
        role.id === largest.id ? { ...role, headcount: Math.max(0, value) } : role,
      )
    },
    shockMode: 'relative',
  },
  {
    id: 'rent',
    label: 'Rent',
    unit: 'USD / month',
    read: (assumptions) =>
      assumptions.operatingExpenses.find((item) => item.id === 'rent')?.monthlyAmount ?? 0,
    write: (assumptions, value) => {
      assumptions.operatingExpenses = assumptions.operatingExpenses.map((item) =>
        item.id === 'rent' ? { ...item, monthlyAmount: Math.max(0, value) } : item,
      )
    },
    shockMode: 'relative',
  },
  {
    id: 'receivableDays',
    label: 'Receivable days',
    unit: 'days',
    read: (assumptions) => assumptions.receivableDays,
    write: (assumptions, value) => {
      assumptions.receivableDays = Math.min(180, Math.max(0, value))
    },
    shockMode: 'days',
  },
]

function metricValue(result: ModelResult, metric: SensitivityMetric): number | null {
  if (metric === 'netIncome') {
    return result.totals.netIncome
  }
  if (metric === 'endingCash') {
    return result.totals.endingCash
  }
  if (metric === 'operatingCashFlow') {
    return result.totals.operatingCashFlow
  }
  return result.breakEven.operatingBreakEvenUnits
}

function evaluateMetric(assumptions: Assumptions, metric: SensitivityMetric): number | null {
  const evaluation = evaluateModel(assumptions)
  if (!evaluation.ok) {
    return null
  }
  return metricValue(evaluation.result, metric)
}

function shockedValue(base: number, shock: number, direction: -1 | 1, mode: DriverSpec['shockMode']): number {
  if (mode === 'days') {
    return base + direction * Math.max(1, Math.round(shock * 50))
  }
  return base * (1 + direction * shock)
}

export function runSensitivity(
  assumptions: Assumptions,
  metric: SensitivityMetric = 'netIncome',
  shock = 0.1,
): SensitivityResult {
  const baseline = cloneAssumptions(assumptions)
  const baseMetric = evaluateMetric(baseline, metric)
  const drivers: SensitivityDriverResult[] = DRIVERS.map((driver) => {
    const baseValue = driver.read(baseline)
    const lowValue = shockedValue(baseValue, shock, -1, driver.shockMode)
    const highValue = shockedValue(baseValue, shock, 1, driver.shockMode)

    const lowCase = cloneAssumptions(baseline)
    driver.write(lowCase, lowValue)
    const highCase = cloneAssumptions(baseline)
    driver.write(highCase, highValue)

    const lowMetric = evaluateMetric(lowCase, metric)
    const highMetric = evaluateMetric(highCase, metric)
    const lowDelta = lowMetric === null || baseMetric === null ? null : lowMetric - baseMetric
    const highDelta = highMetric === null || baseMetric === null ? null : highMetric - baseMetric
    const swing =
      lowMetric === null || highMetric === null ? null : Math.abs(highMetric - lowMetric)

    return {
      id: driver.id,
      label: driver.label,
      unit: driver.unit,
      baseValue,
      lowValue: driver.id === 'wageRates' ? lowValue : driver.read(lowCase),
      highValue: driver.id === 'wageRates' ? highValue : driver.read(highCase),
      lowMetric,
      highMetric,
      baseMetric,
      lowDelta,
      highDelta,
      swing,
    }
  }).sort((left, right) => (right.swing ?? -1) - (left.swing ?? -1))

  const restoredBaseMetric = evaluateMetric(baseline, metric)
  return {
    metric,
    shock,
    baseMetric,
    drivers,
    restoredBaseMetric,
    baseUnchanged:
      baseMetric === restoredBaseMetric &&
      JSON.stringify(baseline) === JSON.stringify(assumptions),
  }
}

export const SENSITIVITY_DRIVER_IDS = DRIVERS.map((driver) => driver.id)
