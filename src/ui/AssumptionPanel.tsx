import type { Assumptions } from '../engine/index.ts'
import { CostEditors } from './CostEditors.tsx'
import { NumberField, TextField } from './fields.tsx'

interface AssumptionPanelProps {
  assumptions: Assumptions
  onChange: (next: Assumptions) => void
  onReset: () => void
}

export function AssumptionPanel({ assumptions, onChange, onReset }: AssumptionPanelProps) {
  const patch = (partial: Partial<Assumptions>) => onChange({ ...assumptions, ...partial })

  return (
    <aside className="assumption-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Assumptions</p>
          <h2>Drivers</h2>
        </div>
        <button type="button" className="text-button" onClick={onReset}>
          Reset defaults
        </button>
      </div>
      <p className="panel-note">
        Every valid change recalculates the statements immediately. Figures are projections from these
        assumptions, not predictions.
      </p>

      <section>
        <h3>Business</h3>
        <TextField
          label="Company"
          value={assumptions.companyName}
          onChange={(companyName) => patch({ companyName })}
        />
        <TextField
          label="Start month"
          value={assumptions.startMonth}
          onChange={(startMonth) => patch({ startMonth })}
        />
        <NumberField
          label="Horizon"
          value={assumptions.horizonMonths}
          suffix="months"
          onChange={(horizonMonths) => patch({ horizonMonths })}
        />
      </section>

      <section>
        <h3>Revenue</h3>
        <NumberField
          label="Unit price"
          value={assumptions.unitPrice}
          step={0.5}
          suffix="USD"
          onChange={(unitPrice) => patch({ unitPrice })}
        />
        <NumberField
          label="Monthly volume"
          value={assumptions.monthlyVolume}
          suffix="units"
          onChange={(monthlyVolume) => patch({ monthlyVolume })}
        />
        <NumberField
          label="Other revenue"
          value={assumptions.otherRevenueMonthly}
          suffix="USD / month"
          onChange={(otherRevenueMonthly) => patch({ otherRevenueMonthly })}
        />
        <NumberField
          label="Price growth"
          value={assumptions.priceGrowthRate}
          step={0.001}
          suffix="per month"
          onChange={(priceGrowthRate) => patch({ priceGrowthRate })}
        />
        <NumberField
          label="Volume growth"
          value={assumptions.volumeGrowthRate}
          step={0.001}
          suffix="per month"
          onChange={(volumeGrowthRate) => patch({ volumeGrowthRate })}
        />
      </section>

      <CostEditors assumptions={assumptions} onChange={onChange} />

      <section>
        <h3>Materials and inventory</h3>
        <NumberField
          label="Unit material cost"
          value={assumptions.unitMaterialCost}
          step={0.1}
          suffix="USD"
          onChange={(unitMaterialCost) => patch({ unitMaterialCost })}
        />
        <NumberField
          label="Material inflation"
          value={assumptions.materialInflationRate}
          step={0.001}
          suffix="per month"
          onChange={(materialInflationRate) => patch({ materialInflationRate })}
        />
        <NumberField
          label="Inventory days"
          value={assumptions.inventoryDays}
          suffix="days"
          onChange={(inventoryDays) => patch({ inventoryDays })}
        />
      </section>

      <section>
        <h3>Working capital and cash</h3>
        <NumberField
          label="Receivable days"
          value={assumptions.receivableDays}
          suffix="days"
          onChange={(receivableDays) => patch({ receivableDays })}
        />
        <NumberField
          label="Payable days"
          value={assumptions.payableDays}
          suffix="days"
          onChange={(payableDays) => patch({ payableDays })}
        />
        <NumberField
          label="Opening cash"
          value={assumptions.openingCash}
          suffix="USD"
          onChange={(openingCash) => patch({ openingCash })}
        />
      </section>

      <section>
        <h3>Tax, assets, and debt</h3>
        <NumberField
          label="Tax rate"
          value={assumptions.taxRate}
          step={0.01}
          suffix="of taxable income"
          onChange={(taxRate) => patch({ taxRate })}
        />
        <NumberField
          label="Depreciation"
          value={assumptions.depreciationMonthly}
          suffix="USD / month"
          onChange={(depreciationMonthly) => patch({ depreciationMonthly })}
        />
        <NumberField
          label="Capital expenditure"
          value={assumptions.capexMonthly}
          suffix="USD / month"
          onChange={(capexMonthly) => patch({ capexMonthly })}
        />
        <NumberField
          label="Loan principal"
          value={assumptions.loanPrincipal}
          suffix="USD"
          onChange={(loanPrincipal) => patch({ loanPrincipal })}
        />
        <NumberField
          label="Loan rate"
          value={assumptions.loanAnnualRate}
          step={0.001}
          suffix="annual"
          onChange={(loanAnnualRate) => patch({ loanAnnualRate })}
        />
        <NumberField
          label="Loan term remaining"
          value={assumptions.loanRemainingMonths}
          suffix="months"
          onChange={(loanRemainingMonths) => patch({ loanRemainingMonths })}
        />
        <NumberField
          label="Opening net plant"
          value={assumptions.openingNetPpe}
          suffix="USD"
          onChange={(openingNetPpe) => patch({ openingNetPpe })}
        />
      </section>
    </aside>
  )
}
