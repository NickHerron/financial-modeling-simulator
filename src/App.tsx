import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_ASSUMPTIONS, evaluateModel, type Assumptions, type ModelResult } from './engine/index.ts'
import type { SavedScenario } from './scenarios.ts'
import { loadAssumptions, loadScenarios, saveAssumptions, saveScenarios } from './storage.ts'
import { AssumptionPanel } from './ui/AssumptionPanel.tsx'
import { CostsView } from './ui/CostsView.tsx'
import { FormulaDrawer } from './ui/FormulaDrawer.tsx'
import { ScenariosView } from './ui/ScenariosView.tsx'
import { FormulasView } from './ui/FormulasView.tsx'
import { SensitivityView } from './ui/SensitivityView.tsx'
import { StatementsView } from './ui/StatementsView.tsx'

type ViewId = 'statements' | 'costs' | 'scenarios' | 'sensitivity' | 'formulas'
import './index.css'

function initialState(): { assumptions: Assumptions; lastGood: ModelResult | null } {
  const assumptions = loadAssumptions()
  const evaluation = evaluateModel(assumptions)
  return {
    assumptions,
    lastGood: evaluation.ok ? evaluation.result : null,
  }
}

function App() {
  const boot = useMemo(() => initialState(), [])
  const [assumptions, setAssumptions] = useState<Assumptions>(boot.assumptions)
  const [lastGood, setLastGood] = useState<ModelResult | null>(boot.lastGood)
  const [formulaId, setFormulaId] = useState<string | null>(null)
  const [reportedValue, setReportedValue] = useState<string | null>(null)
  const [view, setView] = useState<ViewId>('statements')
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => loadScenarios())

  const persistScenarios = (next: SavedScenario[]) => {
    setScenarios(next)
    saveScenarios(next)
  }
  const evaluation = useMemo(() => evaluateModel(assumptions), [assumptions])

  useEffect(() => {
    if (evaluation.ok) {
      saveAssumptions(assumptions)
    }
  }, [assumptions, evaluation])

  const applyAssumptions = (next: Assumptions) => {
    setAssumptions(next)
    const nextEvaluation = evaluateModel(next)
    if (nextEvaluation.ok) {
      setLastGood(nextEvaluation.result)
    }
  }

  const result = evaluation.ok ? evaluation.result : lastGood

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Project 8 · Educational planning model</p>
          <h1>Financial Modeling and Business Simulator</h1>
          <p className="lede">
            Change an assumption and the income statement, cash flow, break-even, and profitability
            figures recalculate immediately. Every reported figure can be opened to its formula.
          </p>
        </div>
        <p className="disclaimer">
          This application is an educational planning model. It is not accounting, tax, or investment
          advice.
        </p>
      </header>

      {!evaluation.ok ? (
        <div className="issue-banner" role="alert">
          <strong>Some assumptions are outside the model bounds.</strong>
          <ul>
            {evaluation.issues.map((issue) => (
              <li key={`${issue.field}-${issue.message}`}>
                {issue.field}: {issue.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {result?.warnings.length ? (
        <div className="warning-banner">
          <strong>Model notes ({result.warnings.length})</strong>
          <ul>
            {result.warnings.slice(0, 3).map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="tab-bar" role="tablist" aria-label="Model views">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'statements'}
          className={view === 'statements' ? 'active' : ''}
          onClick={() => {
            setView('statements')
            setFormulaId(null)
          }}
        >
          Statements
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'costs'}
          className={view === 'costs' ? 'active' : ''}
          onClick={() => {
            setView('costs')
            setFormulaId(null)
          }}
        >
          Labor, inventory, expenses
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'scenarios'}
          className={view === 'scenarios' ? 'active' : ''}
          onClick={() => {
            setView('scenarios')
            setFormulaId(null)
          }}
        >
          Scenarios
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'sensitivity'}
          className={view === 'sensitivity' ? 'active' : ''}
          onClick={() => {
            setView('sensitivity')
            setFormulaId(null)
          }}
        >
          Sensitivity
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'formulas'}
          className={view === 'formulas' ? 'active' : ''}
          onClick={() => {
            setView('formulas')
            setFormulaId(null)
          }}
        >
          Formulas
        </button>
      </div>

      <div className="workspace">
        <AssumptionPanel
          assumptions={assumptions}
          onChange={applyAssumptions}
          onReset={() => applyAssumptions(structuredClone(DEFAULT_ASSUMPTIONS))}
        />
        <main>
          {result && view === 'statements' ? (
            <StatementsView
              result={result}
              onInspect={(id, value) => {
                setFormulaId(id)
                setReportedValue(value)
              }}
            />
          ) : null}
          {result && view === 'costs' ? <CostsView result={result} /> : null}
          {view === 'sensitivity' ? <SensitivityView assumptions={assumptions} /> : null}
          {view === 'formulas' ? (
            <FormulasView
              onInspect={(id) => {
                setFormulaId(id)
                setReportedValue(null)
              }}
            />
          ) : null}
          {view === 'scenarios' ? (
            <ScenariosView
              assumptions={assumptions}
              scenarios={scenarios}
              onSave={(scenario) => persistScenarios([...scenarios, scenario])}
              onLoad={(next) => {
                applyAssumptions(structuredClone(next))
                setView('statements')
              }}
              onDelete={(id) => persistScenarios(scenarios.filter((scenario) => scenario.id !== id))}
            />
          ) : null}
          {!result ? <p>Enter valid assumptions to calculate the model.</p> : null}
        </main>
      </div>

      <FormulaDrawer
        formulaId={formulaId}
        reportedValue={reportedValue}
        onClose={() => {
          setFormulaId(null)
          setReportedValue(null)
        }}
      />
    </div>
  )
}

export default App
