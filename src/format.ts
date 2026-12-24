export function formatMoney(value: number, digits = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value)
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value)
}

export function formatPercent(value: number | null, digits = 1): string {
  if (value === null) {
    return 'n/a'
  }
  return `${(value * 100).toFixed(digits)}%`
}

export function formatUnits(value: number | null, digits = 1): string {
  if (value === null) {
    return 'undefined'
  }
  return formatNumber(value, digits)
}

export function parseNumericInput(raw: string): number | null {
  if (raw.trim() === '' || raw.trim() === '-' || raw.trim() === '.') {
    return null
  }
  const value = Number(raw)
  return Number.isFinite(value) ? value : null
}
