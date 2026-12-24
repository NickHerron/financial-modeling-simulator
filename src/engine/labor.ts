import { grow } from './math.ts'
import type { Assumptions, CostBehavior, LaborRole, RoleCost } from './types.ts'

export function roleWageCost(role: LaborRole, wageFactor: number): number {
  if (role.basis === 'hourly') {
    return role.headcount * role.hoursPerMonth * role.hourlyWage * wageFactor
  }
  return role.headcount * role.monthlySalary * wageFactor
}

export function volumeScale(actualVolume: number, baseVolume: number, behavior: CostBehavior): number {
  if (behavior === 'fixed') {
    return 1
  }
  if (baseVolume === 0) {
    return 0
  }
  return actualVolume / baseVolume
}

export function laborForMonth(
  assumptions: Assumptions,
  monthIndex: number,
  volume: number,
): {
  roles: RoleCost[]
  wages: number
  burden: number
  total: number
  fixed: number
  variable: number
} {
  const wageFactor = grow(1, assumptions.wageInflationRate, monthIndex)
  const burdenRate = assumptions.payrollTaxRate + assumptions.benefitsRate
  const roles = assumptions.laborRoles.map((role) => {
    const scale = volumeScale(volume, assumptions.monthlyVolume, role.costBehavior)
    const wages = roleWageCost(role, wageFactor) * scale
    const burden = wages * burdenRate
    return {
      id: role.id,
      name: role.name,
      wages,
      burden,
      total: wages + burden,
      costBehavior: role.costBehavior,
    }
  })

  const wages = roles.reduce((total, role) => total + role.wages, 0)
  const burden = roles.reduce((total, role) => total + role.burden, 0)
  const fixed = roles
    .filter((role) => role.costBehavior === 'fixed')
    .reduce((total, role) => total + role.total, 0)
  const variable = roles
    .filter((role) => role.costBehavior === 'variable')
    .reduce((total, role) => total + role.total, 0)

  return {
    roles,
    wages,
    burden,
    total: wages + burden,
    fixed,
    variable,
  }
}
