import { formulaById } from '../engine/index.ts'

interface FormulaDrawerProps {
  formulaId: string | null
  reportedValue: string | null
  onClose: () => void
}

export function FormulaDrawer({ formulaId, reportedValue, onClose }: FormulaDrawerProps) {
  if (!formulaId) {
    return null
  }
  const formula = formulaById(formulaId)
  if (!formula) {
    return null
  }

  return (
    <aside className="formula-drawer" aria-label="Formula drawer">
      <div className="formula-drawer-head">
        <p className="eyebrow">Formula</p>
        <button type="button" className="text-button" onClick={onClose}>
          Close
        </button>
      </div>
      <h2>{formula.title}</h2>
      {reportedValue ? <p className="formula-value">{reportedValue}</p> : null}
      <p className="formula-expression">{formula.expression}</p>
      <p>{formula.notes}</p>
      <p className="eyebrow">Inputs</p>
      <ul>
        {formula.inputs.map((input) => (
          <li key={input}>{input}</li>
        ))}
      </ul>
    </aside>
  )
}
