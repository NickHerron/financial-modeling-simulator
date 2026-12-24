import { useMemo, useState } from 'react'
import type { Assumptions } from '../engine/index.ts'
import { formatMoney, formatUnits } from '../format.ts'
import { buildScenario, scenarioCsv } from '../scenarios.ts'
import type { SavedScenario } from '../scenarios.ts'

interface ScenariosViewProps {
  assumptions: Assumptions
  scenarios: SavedScenario[]
  onSave: (scenario: SavedScenario) => void
  onLoad: (assumptions: Assumptions) => void
  onDelete: (id: string) => void
}

export function ScenariosView({
  assumptions,
  scenarios,
  onSave,
  onLoad,
  onDelete,
}: ScenariosViewProps) {
  const [name, setName] = useState('Base case')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const compared = useMemo(
    () => scenarios.filter((scenario) => selected.includes(scenario.id)),
    [scenarios, selected],
  )

  const toggle = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const download = (filename: string, contents: string, type: string) => {
    const blob = new Blob([contents], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="statements">
      <section className="split-callout">
        <div>
          <p className="eyebrow">Save</p>
          <h2>Store the current assumption set</h2>
          <p className="panel-note">
            Scenarios stay in this browser. Saving records the assumptions and the calculated summary.
            Loading a scenario replaces the live model.
          </p>
        </div>
        <form
          className="save-form"
          onSubmit={(event) => {
            event.preventDefault()
            const scenario = buildScenario(
              name,
              assumptions,
              scenarios.map((item) => item.name),
            )
            if (!scenario) {
              setSaveError('Enter a unique scenario name and keep the current assumptions valid.')
              return
            }
            setSaveError(null)
            onSave(scenario)
            setSelected((current) => [...current, scenario.id])
          }}
        >
          <label className="field">
            <span>Scenario name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <button type="submit" className="solid-button">
            Save scenario
          </button>
          {saveError ? <p className="panel-note">{saveError}</p> : null}
        </form>
      </section>

      {scenarios.length === 0 ? (
        <p className="empty-state">No saved scenarios yet. Save the current model to start a comparison.</p>
      ) : (
        <section>
          <div className="section-head">
            <div>
              <p className="eyebrow">Library</p>
              <h2>Saved scenarios</h2>
            </div>
            <div className="button-row">
              <button
                type="button"
                className="text-button"
                onClick={() => download('scenario-comparison.json', JSON.stringify(compared.length ? compared : scenarios, null, 2), 'application/json')}
              >
                Export JSON
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => download('scenario-comparison.csv', scenarioCsv(compared.length ? compared : scenarios), 'text/csv')}
              >
                Export CSV
              </button>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Compare</th>
                  <th>Name</th>
                  <th>Revenue</th>
                  <th>Net income</th>
                  <th>Ending cash</th>
                  <th>Break-even</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((scenario) => (
                  <tr key={scenario.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(scenario.id)}
                        onChange={() => toggle(scenario.id)}
                        aria-label={`Compare ${scenario.name}`}
                      />
                    </td>
                    <td>{scenario.name}</td>
                    <td>{formatMoney(scenario.summary.revenue)}</td>
                    <td>{formatMoney(scenario.summary.netIncome)}</td>
                    <td>{formatMoney(scenario.summary.endingCash)}</td>
                    <td>{formatUnits(scenario.summary.operatingBreakEvenUnits, 0)}</td>
                    <td>
                      <button type="button" className="text-button" onClick={() => onLoad(scenario.assumptions)}>
                        Load
                      </button>
                      {' '}
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          if (window.confirm(`Delete scenario "${scenario.name}"?`)) {
                            onDelete(scenario.id)
                            setSelected((current) => current.filter((id) => id !== scenario.id))
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <div>
            <p className="eyebrow">Comparison</p>
            <h2>Side-by-side results</h2>
          </div>
        </div>
        {compared.length < 2 ? (
          <p className="empty-state">Select at least two saved scenarios to compare them.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  {compared.map((scenario) => (
                    <th key={scenario.id}>{scenario.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Unit price</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatMoney(scenario.assumptions.unitPrice, 2)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Monthly volume</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatUnits(scenario.assumptions.monthlyVolume, 0)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Horizon revenue</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatMoney(scenario.summary.revenue)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Accounting profit</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatMoney(scenario.summary.netIncome)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Ending cash</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatMoney(scenario.summary.endingCash)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Cash minus profit</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatMoney(scenario.summary.cashMinusAccountingProfit)}</td>
                  ))}
                </tr>
                <tr>
                  <td>Operating break-even</td>
                  {compared.map((scenario) => (
                    <td key={scenario.id}>{formatUnits(scenario.summary.operatingBreakEvenUnits)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
