const MONTH_PATTERN = /^(\d{4})-(\d{2})$/

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function grow(base: number, rate: number, monthIndex: number): number {
  return base * (1 + rate) ** (monthIndex - 1)
}

export function addMonths(startMonth: string, offset: number): string {
  const match = MONTH_PATTERN.exec(startMonth)
  if (!match) {
    throw new Error(`Start month must use YYYY-MM, received ${startMonth}`)
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const absolute = year * 12 + (month - 1) + offset
  const nextYear = Math.floor(absolute / 12)
  const nextMonth = (absolute % 12) + 1
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}`
}

export function ratio(numerator: number, denominator: number): number | null {
  if (denominator === 0) {
    return null
  }
  return numerator / denominator
}

export function nearlyEqual(left: number, right: number, tolerance = 1e-6): boolean {
  return Math.abs(left - right) <= tolerance
}

export function monthlyLoanPayment(
  principal: number,
  annualRate: number,
  termMonths: number,
): number {
  if (principal <= 0 || termMonths <= 0) {
    return 0
  }
  const monthlyRate = annualRate / 12
  if (monthlyRate === 0) {
    return principal / termMonths
  }
  const factor = (1 + monthlyRate) ** termMonths
  return (principal * monthlyRate * factor) / (factor - 1)
}

export function cloneAssumptions<T>(value: T): T {
  return structuredClone(value)
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}
