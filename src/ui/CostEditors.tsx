import type { Assumptions, CostBehavior, LaborBasis, LaborRole, OperatingExpenseItem } from '../engine/index.ts'
import { NumberField, TextField } from './fields.tsx'

function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

interface CostEditorsProps {
  assumptions: Assumptions
  onChange: (next: Assumptions) => void
}

export function CostEditors({ assumptions, onChange }: CostEditorsProps) {
  const updateRole = (id: string, partial: Partial<LaborRole>) => {
    onChange({
      ...assumptions,
      laborRoles: assumptions.laborRoles.map((role) => (role.id === id ? { ...role, ...partial } : role)),
    })
  }

  const updateExpense = (id: string, partial: Partial<OperatingExpenseItem>) => {
    onChange({
      ...assumptions,
      operatingExpenses: assumptions.operatingExpenses.map((item) =>
        item.id === id ? { ...item, ...partial } : item,
      ),
    })
  }

  return (
    <div className="cost-editors">
      <section>
        <div className="panel-head">
          <h3>Labor roles</h3>
          <button
            type="button"
            className="text-button"
            onClick={() =>
              onChange({
                ...assumptions,
                laborRoles: [
                  ...assumptions.laborRoles,
                  {
                    id: newId('role'),
                    name: 'New role',
                    basis: 'salary',
                    headcount: 1,
                    monthlySalary: 3000,
                    hourlyWage: 0,
                    hoursPerMonth: 0,
                    costBehavior: 'fixed',
                  },
                ],
              })
            }
          >
            Add role
          </button>
        </div>
        {assumptions.laborRoles.map((role) => (
          <fieldset key={role.id} className="editor-card">
            <TextField label="Role" value={role.name} onChange={(name) => updateRole(role.id, { name })} />
            <label className="field">
              <span>Pay basis</span>
              <select
                value={role.basis}
                onChange={(event) => updateRole(role.id, { basis: event.target.value as LaborBasis })}
              >
                <option value="salary">Salary</option>
                <option value="hourly">Hourly</option>
              </select>
            </label>
            <label className="field">
              <span>Cost behavior</span>
              <select
                value={role.costBehavior}
                onChange={(event) =>
                  updateRole(role.id, { costBehavior: event.target.value as CostBehavior })
                }
              >
                <option value="fixed">Fixed</option>
                <option value="variable">Variable with volume</option>
              </select>
            </label>
            <NumberField
              label="Headcount"
              value={role.headcount}
              step={0.1}
              suffix="FTE"
              onChange={(headcount) => updateRole(role.id, { headcount })}
            />
            {role.basis === 'salary' ? (
              <NumberField
                label="Monthly salary"
                value={role.monthlySalary}
                suffix="USD"
                onChange={(monthlySalary) => updateRole(role.id, { monthlySalary })}
              />
            ) : (
              <>
                <NumberField
                  label="Hourly wage"
                  value={role.hourlyWage}
                  step={0.25}
                  suffix="USD"
                  onChange={(hourlyWage) => updateRole(role.id, { hourlyWage })}
                />
                <NumberField
                  label="Hours per month"
                  value={role.hoursPerMonth}
                  suffix="hours"
                  onChange={(hoursPerMonth) => updateRole(role.id, { hoursPerMonth })}
                />
              </>
            )}
            {assumptions.laborRoles.length > 1 ? (
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  onChange({
                    ...assumptions,
                    laborRoles: assumptions.laborRoles.filter((item) => item.id !== role.id),
                  })
                }
              >
                Remove role
              </button>
            ) : null}
          </fieldset>
        ))}
        <NumberField
          label="Payroll tax rate"
          value={assumptions.payrollTaxRate}
          step={0.001}
          onChange={(payrollTaxRate) => onChange({ ...assumptions, payrollTaxRate })}
        />
        <NumberField
          label="Benefits rate"
          value={assumptions.benefitsRate}
          step={0.001}
          onChange={(benefitsRate) => onChange({ ...assumptions, benefitsRate })}
        />
        <NumberField
          label="Wage inflation"
          value={assumptions.wageInflationRate}
          step={0.001}
          suffix="per month"
          onChange={(wageInflationRate) => onChange({ ...assumptions, wageInflationRate })}
        />
      </section>

      <section>
        <h3>Inventory position</h3>
        <NumberField
          label="Opening inventory"
          value={assumptions.openingInventoryUnits}
          suffix="units"
          onChange={(openingInventoryUnits) => onChange({ ...assumptions, openingInventoryUnits })}
        />
        <NumberField
          label="Opening unit cost"
          value={assumptions.openingInventoryUnitCost}
          step={0.1}
          suffix="USD"
          onChange={(openingInventoryUnitCost) => onChange({ ...assumptions, openingInventoryUnitCost })}
        />
        <NumberField
          label="Opening receivables"
          value={assumptions.openingReceivables}
          suffix="USD"
          onChange={(openingReceivables) => onChange({ ...assumptions, openingReceivables })}
        />
        <NumberField
          label="Opening payables"
          value={assumptions.openingPayables}
          suffix="USD"
          onChange={(openingPayables) => onChange({ ...assumptions, openingPayables })}
        />
      </section>

      <section>
        <div className="panel-head">
          <h3>Operating expenses</h3>
          <button
            type="button"
            className="text-button"
            onClick={() =>
              onChange({
                ...assumptions,
                operatingExpenses: [
                  ...assumptions.operatingExpenses,
                  {
                    id: newId('opex'),
                    name: 'New expense',
                    monthlyAmount: 100,
                    costBehavior: 'fixed',
                  },
                ],
              })
            }
          >
            Add expense
          </button>
        </div>
        {assumptions.operatingExpenses.map((item) => (
          <fieldset key={item.id} className="editor-card">
            <TextField label="Expense" value={item.name} onChange={(name) => updateExpense(item.id, { name })} />
            <NumberField
              label="Monthly amount"
              value={item.monthlyAmount}
              suffix="USD"
              onChange={(monthlyAmount) => updateExpense(item.id, { monthlyAmount })}
            />
            <label className="field">
              <span>Cost behavior</span>
              <select
                value={item.costBehavior}
                onChange={(event) =>
                  updateExpense(item.id, { costBehavior: event.target.value as CostBehavior })
                }
              >
                <option value="fixed">Fixed</option>
                <option value="variable">Variable with volume</option>
              </select>
            </label>
            {assumptions.operatingExpenses.length > 1 ? (
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  onChange({
                    ...assumptions,
                    operatingExpenses: assumptions.operatingExpenses.filter((expense) => expense.id !== item.id),
                  })
                }
              >
                Remove expense
              </button>
            ) : null}
          </fieldset>
        ))}
        <NumberField
          label="Operating expense inflation"
          value={assumptions.opexInflationRate}
          step={0.001}
          suffix="per month"
          onChange={(opexInflationRate) => onChange({ ...assumptions, opexInflationRate })}
        />
      </section>
    </div>
  )
}
