import { useMemo, useState } from 'react'
import {
  runSensitivity,
  type Assumptions,
  type SensitivityMetric,
} from '../engine/index.ts'
import { formatMoney, formatNumber } from '../format.ts'
import { TornadoChart } from './TornadoChart.tsx'

function formatMetric(metric: SensitivityMetric, value: number | null): string {
  if (value === null) {
    return 'n/a'
  }
  if (metric === 'operatingBreakEvenUnits') {
    return `${formatNumber(value, 1)} units`
  }
  return formatMoney(value)
}

export function SensitivityView({ assumptions }: { assumptions: Assumptions }) {
  const [metric, setMetric] = useState<SensitivityMetric>('netIncome')
  const [shock, setShock] = useState(0.1)
  const sensitivity = useMemo(
    () => runSensitivity(assumptions, metric, shock),
    [assumptions, metric, shock],
  )

  return (
    <div className="statements">
      <section className="split-callout">
        <div>
          <p className="eyebrow">Sensitivity</p>
          <h2>One driver at a time, then restore the base case</h2>
          <p className="panel-note">
            Each row changes one assumption, recalculates the horizon result, and leaves the live model
            unchanged. Relative shocks move price, volume, material cost, wages, headcount, and rent by
            the selected percentage. Receivable days move by about half that percentage in days, with a
            minimum of one day.
          </p>
        </div>
        <div className="save-form">
          <label className="field">
            <span>Result measured</span>
            <select
              value={metric}
              onChange={(event) => setMetric(event.target.value as SensitivityMetric)}
            >
              <option value="netIncome">Horizon net income</option>
              <option value="endingCash">Ending cash</option>
              <option value="operatingCashFlow">Operating cash flow</option>
              <option value="operatingBreakEvenUnits">Operating break-even units</option>
            </select>
          </label>
          <label className="field">
            <span>Shock size</span>
            <span className="field-control">
              <input
                type="number"
                min={1}
                max={50}
                step={1}
                value={Math.round(shock * 100)}
                onChange={(event) => setShock(Number(event.target.value) / 100)}
              />
              <em>%</em>
            </span>
          </label>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Tornado</p>
            <h2>Change from the base {metric === 'operatingBreakEvenUnits' ? 'break-even' : 'result'}</h2>
          </div>
          <p>
            Base: {formatMetric(metric, sensitivity.baseMetric)}
            {sensitivity.baseUnchanged ? ' · base case restored' : ''}
          </p>
        </div>
        <TornadoChart sensitivity={sensitivity} />
      </section>

      <section>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Driver</th>
                <th>Low case</th>
                <th>High case</th>
                <th>Low result</th>
                <th>High result</th>
                <th>Low delta</th>
                <th>High delta</th>
                <th>Swing</th>
              </tr>
            </thead>
            <tbody>
              {sensitivity.drivers.map((driver) => (
                <tr key={driver.id}>
                  <td>{driver.label}</td>
                  <td>{formatNumber(driver.lowValue, 2)}</td>
                  <td>{formatNumber(driver.highValue, 2)}</td>
                  <td>{formatMetric(metric, driver.lowMetric)}</td>
                  <td>{formatMetric(metric, driver.highMetric)}</td>
                  <td>{formatMetric(metric, driver.lowDelta)}</td>
                  <td>{formatMetric(metric, driver.highDelta)}</td>
                  <td>{formatMetric(metric, driver.swing)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
