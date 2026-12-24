import type { ModelResult } from '../engine/index.ts'
import { formatMoney, formatUnits } from '../format.ts'

export function CostsView({ result }: { result: ModelResult }) {
  const first = result.months[0]

  return (
    <div className="statements">
      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Labor</p>
            <h2>Month-1 role cost, including employer burden</h2>
          </div>
        </div>
        <p className="panel-note">
          Wages grow with the wage inflation assumption. Variable roles scale with volume relative to the
          base monthly volume. Burden equals wages times payroll tax plus benefits.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Behavior</th>
                <th>Wages</th>
                <th>Burden</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {first.laborByRole.map((role) => (
                <tr key={role.id}>
                  <td>{role.name}</td>
                  <td>{role.costBehavior}</td>
                  <td>{formatMoney(role.wages, 2)}</td>
                  <td>{formatMoney(role.burden, 2)}</td>
                  <td>{formatMoney(role.total, 2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total labor</td>
                <td></td>
                <td>{formatMoney(first.laborWages, 2)}</td>
                <td>{formatMoney(first.laborBurden, 2)}</td>
                <td>{formatMoney(first.laborCost, 2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Inventory</p>
            <h2>Purchases, weighted-average COGS, and ending stock</h2>
          </div>
        </div>
        <p className="panel-note">
          Purchases restore the target inventory days after covering sales. Cash leaves when suppliers are
          paid, which can lag purchases by the payable-days assumption. COGS uses weighted-average cost.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Sold</th>
                <th>Purchased</th>
                <th>Purchase cost</th>
                <th>COGS</th>
                <th>Ending units</th>
                <th>Ending value</th>
              </tr>
            </thead>
            <tbody>
              {result.months.map((month) => (
                <tr key={month.label}>
                  <td>{month.label}</td>
                  <td>{formatUnits(month.volume)}</td>
                  <td>{formatUnits(month.purchasesUnits)}</td>
                  <td>{formatMoney(month.purchasesCost)}</td>
                  <td>{formatMoney(month.cogs)}</td>
                  <td>{formatUnits(month.endingInventoryUnits)}</td>
                  <td>{formatMoney(month.endingInventoryValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Operating expenses</p>
            <h2>Month-1 expense lines</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Expense</th>
                <th>Behavior</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {first.opexByItem.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.costBehavior}</td>
                  <td>{formatMoney(item.amount, 2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total operating expenses</td>
                <td></td>
                <td>{formatMoney(first.opexTotal, 2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Cost trend</p>
            <h2>Labor, inventory, and operating expenses across the forecast</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Labor</th>
                <th>Fixed labor</th>
                <th>Variable labor</th>
                <th>Operating expenses</th>
                <th>Supplier payments</th>
              </tr>
            </thead>
            <tbody>
              {result.months.map((month) => (
                <tr key={month.label}>
                  <td>{month.label}</td>
                  <td>{formatMoney(month.laborCost)}</td>
                  <td>{formatMoney(month.fixedLaborCost)}</td>
                  <td>{formatMoney(month.variableLaborCost)}</td>
                  <td>{formatMoney(month.opexTotal)}</td>
                  <td>{formatMoney(month.supplierPayments)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
