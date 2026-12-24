import { isFiniteNumber } from './math.ts'
import type { Assumptions, LaborRole, OperatingExpenseItem, ValidationIssue } from './types.ts'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

function issue(field: string, message: string): ValidationIssue {
  return { field, message }
}

function requireFinite(issues: ValidationIssue[], field: string, value: unknown): value is number {
  if (!isFiniteNumber(value)) {
    issues.push(issue(field, 'Must be a finite number.'))
    return false
  }
  return true
}

function requireMin(
  issues: ValidationIssue[],
  field: string,
  value: unknown,
  min: number,
  label: string,
): void {
  if (!requireFinite(issues, field, value)) {
    return
  }
  if (value < min) {
    issues.push(issue(field, `${label} must be at least ${min}.`))
  }
}

function requireRange(
  issues: ValidationIssue[],
  field: string,
  value: unknown,
  min: number,
  max: number,
  label: string,
): void {
  if (!requireFinite(issues, field, value)) {
    return
  }
  if (value < min || value > max) {
    issues.push(issue(field, `${label} must be between ${min} and ${max}.`))
  }
}

function validateRole(issues: ValidationIssue[], role: LaborRole, index: number): void {
  const prefix = `laborRoles[${index}]`
  if (!role.id.trim() || !role.name.trim()) {
    issues.push(issue(prefix, 'Each labor role needs an id and a name.'))
  }
  if (role.basis !== 'salary' && role.basis !== 'hourly') {
    issues.push(issue(`${prefix}.basis`, 'Labor basis must be salary or hourly.'))
  }
  if (role.costBehavior !== 'fixed' && role.costBehavior !== 'variable') {
    issues.push(issue(`${prefix}.costBehavior`, 'Cost behavior must be fixed or variable.'))
  }
  requireMin(issues, `${prefix}.headcount`, role.headcount, 0, 'Headcount')
  requireMin(issues, `${prefix}.monthlySalary`, role.monthlySalary, 0, 'Monthly salary')
  requireMin(issues, `${prefix}.hourlyWage`, role.hourlyWage, 0, 'Hourly wage')
  requireMin(issues, `${prefix}.hoursPerMonth`, role.hoursPerMonth, 0, 'Hours per month')
}

function validateOpex(issues: ValidationIssue[], item: OperatingExpenseItem, index: number): void {
  const prefix = `operatingExpenses[${index}]`
  if (!item.id.trim() || !item.name.trim()) {
    issues.push(issue(prefix, 'Each operating expense needs an id and a name.'))
  }
  if (item.costBehavior !== 'fixed' && item.costBehavior !== 'variable') {
    issues.push(issue(`${prefix}.costBehavior`, 'Cost behavior must be fixed or variable.'))
  }
  requireMin(issues, `${prefix}.monthlyAmount`, item.monthlyAmount, 0, 'Monthly amount')
}

export function validateAssumptions(assumptions: Assumptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  if (!assumptions.companyName.trim()) {
    issues.push(issue('companyName', 'Company name is required.'))
  }
  if (assumptions.currencyCode !== 'USD') {
    issues.push(issue('currencyCode', 'This model currently supports USD only.'))
  }
  if (!MONTH_PATTERN.test(assumptions.startMonth)) {
    issues.push(issue('startMonth', 'Start month must use YYYY-MM.'))
  }
  if (!Number.isInteger(assumptions.horizonMonths) || assumptions.horizonMonths < 1 || assumptions.horizonMonths > 36) {
    issues.push(issue('horizonMonths', 'Horizon must be a whole number of months from 1 to 36.'))
  }

  requireMin(issues, 'unitPrice', assumptions.unitPrice, 0.01, 'Unit price')
  requireMin(issues, 'monthlyVolume', assumptions.monthlyVolume, 0, 'Monthly volume')
  requireMin(issues, 'otherRevenueMonthly', assumptions.otherRevenueMonthly, 0, 'Other revenue')
  requireRange(issues, 'priceGrowthRate', assumptions.priceGrowthRate, -0.5, 0.5, 'Price growth rate')
  requireRange(issues, 'volumeGrowthRate', assumptions.volumeGrowthRate, -0.5, 0.5, 'Volume growth rate')

  requireMin(issues, 'unitMaterialCost', assumptions.unitMaterialCost, 0, 'Unit material cost')
  requireRange(issues, 'materialInflationRate', assumptions.materialInflationRate, -0.5, 0.5, 'Material inflation rate')
  requireMin(issues, 'openingInventoryUnits', assumptions.openingInventoryUnits, 0, 'Opening inventory units')
  requireMin(issues, 'openingInventoryUnitCost', assumptions.openingInventoryUnitCost, 0, 'Opening inventory unit cost')
  requireRange(issues, 'inventoryDays', assumptions.inventoryDays, 0, 180, 'Inventory days')

  if (!Array.isArray(assumptions.laborRoles) || assumptions.laborRoles.length === 0) {
    issues.push(issue('laborRoles', 'Add at least one labor role.'))
  } else {
    assumptions.laborRoles.forEach((role, index) => validateRole(issues, role, index))
  }
  requireRange(issues, 'payrollTaxRate', assumptions.payrollTaxRate, 0, 0.4, 'Payroll tax rate')
  requireRange(issues, 'benefitsRate', assumptions.benefitsRate, 0, 1, 'Benefits rate')
  requireRange(issues, 'wageInflationRate', assumptions.wageInflationRate, -0.5, 0.5, 'Wage inflation rate')

  if (!Array.isArray(assumptions.operatingExpenses) || assumptions.operatingExpenses.length === 0) {
    issues.push(issue('operatingExpenses', 'Add at least one operating expense.'))
  } else {
    assumptions.operatingExpenses.forEach((item, index) => validateOpex(issues, item, index))
  }
  requireRange(issues, 'opexInflationRate', assumptions.opexInflationRate, -0.5, 0.5, 'Operating expense inflation rate')

  requireRange(issues, 'receivableDays', assumptions.receivableDays, 0, 180, 'Receivable days')
  requireRange(issues, 'payableDays', assumptions.payableDays, 0, 180, 'Payable days')
  requireFinite(issues, 'openingCash', assumptions.openingCash)
  requireMin(issues, 'openingReceivables', assumptions.openingReceivables, 0, 'Opening receivables')
  requireMin(issues, 'openingPayables', assumptions.openingPayables, 0, 'Opening payables')

  requireRange(issues, 'taxRate', assumptions.taxRate, 0, 1, 'Tax rate')
  requireMin(issues, 'openingNetPpe', assumptions.openingNetPpe, 0, 'Opening net plant and equipment')
  requireMin(issues, 'depreciationMonthly', assumptions.depreciationMonthly, 0, 'Monthly depreciation')
  requireMin(issues, 'capexMonthly', assumptions.capexMonthly, 0, 'Monthly capital expenditure')

  requireMin(issues, 'loanPrincipal', assumptions.loanPrincipal, 0, 'Loan principal')
  requireRange(issues, 'loanAnnualRate', assumptions.loanAnnualRate, 0, 1, 'Loan annual rate')
  if (!Number.isInteger(assumptions.loanRemainingMonths) || assumptions.loanRemainingMonths < 0) {
    issues.push(issue('loanRemainingMonths', 'Remaining loan term must be a whole number of months, zero or greater.'))
  }
  if (assumptions.loanPrincipal > 0 && assumptions.loanRemainingMonths < 1) {
    issues.push(issue('loanRemainingMonths', 'A loan with principal needs at least one remaining month.'))
  }

  return issues
}
