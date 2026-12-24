import type { Assumptions } from './types.ts'

export const DAYS_PER_MONTH = 30

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  companyName: 'Northline Workshop',
  currencyCode: 'USD',
  startMonth: '2026-01',
  horizonMonths: 12,

  unitPrice: 56,
  monthlyVolume: 1200,
  otherRevenueMonthly: 600,
  priceGrowthRate: 0.002,
  volumeGrowthRate: 0.015,

  unitMaterialCost: 18.5,
  materialInflationRate: 0.003,
  openingInventoryUnits: 1200,
  openingInventoryUnitCost: 18.5,
  inventoryDays: 30,

  laborRoles: [
    {
      id: 'assemblers',
      name: 'Assemblers',
      basis: 'hourly',
      headcount: 4,
      monthlySalary: 0,
      hourlyWage: 22,
      hoursPerMonth: 160,
      costBehavior: 'variable',
    },
    {
      id: 'shop-lead',
      name: 'Shop lead',
      basis: 'salary',
      headcount: 1,
      monthlySalary: 5200,
      hourlyWage: 0,
      hoursPerMonth: 0,
      costBehavior: 'fixed',
    },
    {
      id: 'operations',
      name: 'Operations manager',
      basis: 'salary',
      headcount: 1,
      monthlySalary: 6500,
      hourlyWage: 0,
      hoursPerMonth: 0,
      costBehavior: 'fixed',
    },
  ],
  payrollTaxRate: 0.0765,
  benefitsRate: 0.08,
  wageInflationRate: 0.002,

  operatingExpenses: [
    { id: 'rent', name: 'Rent', monthlyAmount: 4200, costBehavior: 'fixed' },
    { id: 'utilities', name: 'Utilities', monthlyAmount: 650, costBehavior: 'fixed' },
    { id: 'insurance', name: 'Insurance', monthlyAmount: 380, costBehavior: 'fixed' },
    { id: 'marketing', name: 'Marketing', monthlyAmount: 900, costBehavior: 'variable' },
    { id: 'software', name: 'Software', monthlyAmount: 220, costBehavior: 'fixed' },
    { id: 'maintenance', name: 'Maintenance', monthlyAmount: 300, costBehavior: 'fixed' },
  ],
  opexInflationRate: 0.002,

  receivableDays: 25,
  payableDays: 20,
  openingCash: 85000,
  openingReceivables: 56000,
  openingPayables: 14800,

  taxRate: 0.21,
  openingNetPpe: 28800,
  depreciationMonthly: 1200,
  capexMonthly: 400,

  loanPrincipal: 60000,
  loanAnnualRate: 0.085,
  loanRemainingMonths: 36,
}

export const FIXTURE_ASSUMPTIONS: Assumptions = {
  companyName: 'Roundworks Fixture',
  currencyCode: 'USD',
  startMonth: '2026-01',
  horizonMonths: 3,

  unitPrice: 10,
  monthlyVolume: 100,
  otherRevenueMonthly: 0,
  priceGrowthRate: 0,
  volumeGrowthRate: 0,

  unitMaterialCost: 4,
  materialInflationRate: 0,
  openingInventoryUnits: 100,
  openingInventoryUnitCost: 4,
  inventoryDays: 30,

  laborRoles: [
    {
      id: 'operator',
      name: 'Operator',
      basis: 'salary',
      headcount: 1,
      monthlySalary: 200,
      hourlyWage: 0,
      hoursPerMonth: 0,
      costBehavior: 'fixed',
    },
  ],
  payrollTaxRate: 0,
  benefitsRate: 0,
  wageInflationRate: 0,

  operatingExpenses: [
    { id: 'rent', name: 'Rent', monthlyAmount: 100, costBehavior: 'fixed' },
  ],
  opexInflationRate: 0,

  receivableDays: 0,
  payableDays: 0,
  openingCash: 500,
  openingReceivables: 0,
  openingPayables: 0,

  taxRate: 0,
  openingNetPpe: 0,
  depreciationMonthly: 0,
  capexMonthly: 0,

  loanPrincipal: 0,
  loanAnnualRate: 0,
  loanRemainingMonths: 0,
}
