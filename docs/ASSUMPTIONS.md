# Assumption schema

The default company is Northline Workshop, a fictional assembly business used only as a worked example.

| Field | Meaning | Bounds |
| --- | --- | --- |
| `companyName` | Display name | Non-empty |
| `startMonth` | First forecast month | `YYYY-MM` |
| `horizonMonths` | Forecast length | Integer 1 to 36 |
| `unitPrice` | Selling price per unit | At least 0.01 |
| `monthlyVolume` | Base units sold per month | 0 or greater |
| `otherRevenueMonthly` | Non-unit revenue | 0 or greater |
| `priceGrowthRate`, `volumeGrowthRate` | Monthly compound growth | −50% to 50% |
| `unitMaterialCost` | Current purchase cost per unit | 0 or greater |
| `openingInventoryUnits` | Units on hand at the start | 0 or greater |
| `openingInventoryUnitCost` | Opening carrying cost | 0 or greater |
| `inventoryDays` | Target days of inventory | 0 to 180 |
| `laborRoles` | Roles with headcount and pay | At least one role; headcount ≥ 0 |
| `payrollTaxRate` | Employer payroll tax | 0 to 40% |
| `benefitsRate` | Benefits burden | 0 to 100% |
| `operatingExpenses` | Named monthly expense lines | At least one line |
| `receivableDays`, `payableDays` | Working-capital timing | 0 to 180 |
| `openingCash` | Starting cash | Any finite number |
| `taxRate` | Tax on positive taxable income | 0 to 100% |
| `openingNetPpe` | Opening net plant and equipment | 0 or greater |
| `depreciationMonthly`, `capexMonthly` | Non-cash depreciation and cash capex | 0 or greater |
| `loanPrincipal` | Opening loan balance | 0 or greater |
| `loanAnnualRate` | Nominal annual interest rate | 0 to 100% |
| `loanRemainingMonths` | Remaining amortizing term | Integer; at least 1 if principal > 0 |

Labor roles are either salaried or hourly, and either fixed or variable with volume. Headcount is stored as FTE and may be fractional.

Invalid assumptions are rejected. The interface keeps the last valid result visible and lists the validation issues.
