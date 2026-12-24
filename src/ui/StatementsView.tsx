import type { ModelResult } from '../engine/index.ts'
import { formatMoney, formatPercent, formatUnits } from '../format.ts'
import { BreakEvenChart } from './BreakEvenChart.tsx'
import { CashFlowChart } from './CashFlowChart.tsx'

interface StatementsViewProps {
  result: ModelResult
  onInspect: (formulaId: string, reportedValue: string) => void
}

function Figure({
  label,
  value,
  formulaId,
  onInspect,
  tone,
}: {
  label: string
  value: string
  formulaId: string
  onInspect: (formulaId: string, reportedValue: string) => void
  tone?: 'cash' | 'profit'
}) {
  return (
    <button
      type="button"
      className={`figure ${tone ?? ''}`}
      onClick={() => onInspect(formulaId, value)}
    >
      <span>{label}</span>
      <strong>{value}</strong>
    </button>
  )
}

export function StatementsView({ result, onInspect }: StatementsViewProps) {
  const first = result.months[0]
  const last = result.months[result.months.length - 1]

  return (
    <div className="statements">
      <section className="kpi-strip">
        <Figure
          label="Horizon revenue"
          value={formatMoney(result.totals.revenue)}
          formulaId="revenue"
          onInspect={onInspect}
        />
        <Figure
          label="Accounting profit"
          value={formatMoney(result.totals.netIncome)}
          formulaId="netIncome"
          onInspect={onInspect}
          tone="profit"
        />
        <Figure
          label="Ending cash"
          value={formatMoney(result.totals.endingCash)}
          formulaId="endingCash"
          onInspect={onInspect}
          tone="cash"
        />
        <Figure
          label="Operating break-even"
          value={`${formatUnits(result.breakEven.operatingBreakEvenUnits, 0)} units`}
          formulaId="operatingBreakEvenUnits"
          onInspect={onInspect}
        />
      </section>

      <section className="split-callout">
        <div>
          <p className="eyebrow">Cash is not profit</p>
          <h2>The cash change and the accounting profit are reported separately.</h2>
          <p>
            Over this horizon, cash moves from {formatMoney(first.beginningCash)} to{' '}
            {formatMoney(last.endingCash)}. Cumulative net income is {formatMoney(result.totals.netIncome)}.
            The gap is {formatMoney(result.profitability.cashMinusAccountingProfit)}. Receivable timing,
            inventory investment, capital expenditure, depreciation, and loan principal create that gap.
          </p>
        </div>
        <Figure
          label="Cash minus profit"
          value={formatMoney(result.profitability.cashMinusAccountingProfit)}
          formulaId="cashMinusAccountingProfit"
          onInspect={onInspect}
        />
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Income statement</p>
            <h2>Accounting profit by month</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Revenue</th>
                <th>COGS</th>
                <th>Gross profit</th>
                <th>Labor</th>
                <th>Operating expenses</th>
                <th>EBIT</th>
                <th>Tax</th>
                <th>Net income</th>
              </tr>
            </thead>
            <tbody>
              {result.months.map((month) => (
                <tr key={month.label}>
                  <td>{month.label}</td>
                  <td>{formatMoney(month.revenue)}</td>
                  <td>{formatMoney(month.cogs)}</td>
                  <td>{formatMoney(month.grossProfit)}</td>
                  <td>{formatMoney(month.laborCost)}</td>
                  <td>{formatMoney(month.opexTotal)}</td>
                  <td>{formatMoney(month.ebit)}</td>
                  <td>{formatMoney(month.tax)}</td>
                  <td>{formatMoney(month.netIncome)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Horizon</td>
                <td>{formatMoney(result.totals.revenue)}</td>
                <td>{formatMoney(result.totals.cogs)}</td>
                <td>{formatMoney(result.totals.grossProfit)}</td>
                <td>{formatMoney(result.totals.laborCost)}</td>
                <td>{formatMoney(result.totals.opexTotal)}</td>
                <td>{formatMoney(result.totals.ebit)}</td>
                <td>{formatMoney(result.totals.tax)}</td>
                <td>{formatMoney(result.totals.netIncome)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Cash flow</p>
            <h2>Collections, payments, and ending cash</h2>
          </div>
        </div>
        <CashFlowChart months={result.months} />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Collections</th>
                <th>Supplier payments</th>
                <th>Operating cash</th>
                <th>Capex</th>
                <th>Principal</th>
                <th>Ending cash</th>
                <th>Net income</th>
              </tr>
            </thead>
            <tbody>
              {result.months.map((month) => (
                <tr key={month.label}>
                  <td>{month.label}</td>
                  <td>{formatMoney(month.collections)}</td>
                  <td>{formatMoney(month.supplierPayments)}</td>
                  <td>{formatMoney(month.operatingCashFlow)}</td>
                  <td>{formatMoney(month.investingCashFlow)}</td>
                  <td>{formatMoney(month.financingCashFlow)}</td>
                  <td>{formatMoney(month.endingCash)}</td>
                  <td>{formatMoney(month.netIncome)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="two-col">
        <div>
          <div className="section-head">
            <div>
              <p className="eyebrow">Break-even</p>
              <h2>Month-1 run rate</h2>
            </div>
          </div>
          <dl className="metric-list">
            <div>
              <dt>Contribution / unit</dt>
              <dd>{formatMoney(result.breakEven.contributionPerUnit, 2)}</dd>
            </div>
            <div>
              <dt>Operating break-even</dt>
              <dd>{formatUnits(result.breakEven.operatingBreakEvenUnits)} units</dd>
            </div>
            <div>
              <dt>Cash break-even</dt>
              <dd>{formatUnits(result.breakEven.cashBreakEvenUnits)} units</dd>
            </div>
            <div>
              <dt>Month-1 volume</dt>
              <dd>{formatUnits(first.volume)} units</dd>
            </div>
          </dl>
          <ul className="note-list">
            {result.breakEven.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
        <BreakEvenChart breakEven={result.breakEven} />
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Profitability</p>
            <h2>Margins on the forecast horizon</h2>
          </div>
        </div>
        <dl className="metric-list wide">
          <div>
            <dt>Gross margin</dt>
            <dd>{formatPercent(result.profitability.grossMargin)}</dd>
          </div>
          <div>
            <dt>Operating margin</dt>
            <dd>{formatPercent(result.profitability.operatingMargin)}</dd>
          </div>
          <div>
            <dt>Net margin</dt>
            <dd>{formatPercent(result.profitability.netMargin)}</dd>
          </div>
          <div>
            <dt>Contribution margin</dt>
            <dd>{formatPercent(result.profitability.contributionMarginRatio)}</dd>
          </div>
        </dl>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Forecast</p>
            <h2>Documented monthly projection</h2>
          </div>
        </div>
        <p className="panel-note">
          This forecast applies the stated growth rates to price, volume, wages, materials, and operating
          expenses. It is a projection from the current assumptions. It is not a prediction of future results.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Volume</th>
                <th>Price</th>
                <th>Revenue</th>
                <th>Net income</th>
                <th>Ending cash</th>
              </tr>
            </thead>
            <tbody>
              {result.months.map((month) => (
                <tr key={month.label}>
                  <td>{month.label}</td>
                  <td>{formatUnits(month.volume)}</td>
                  <td>{formatMoney(month.unitPrice, 2)}</td>
                  <td>{formatMoney(month.revenue)}</td>
                  <td>{formatMoney(month.netIncome)}</td>
                  <td>{formatMoney(month.endingCash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
