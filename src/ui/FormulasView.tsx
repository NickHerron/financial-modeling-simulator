import { FORMULAS } from '../engine/index.ts'

export function FormulasView({ onInspect }: { onInspect: (formulaId: string) => void }) {
  return (
    <div className="statements">
      <section>
        <p className="eyebrow">Documentation</p>
        <h2>Every reported figure has a written formula</h2>
        <p className="panel-note">
          The calculation engine is independent of this interface. These formulas are the same rules
          used by the statements, cash flow, break-even, and sensitivity views. Open a formula to read
          the inputs and the limits of the simplification.
        </p>
      </section>
      <div className="formula-grid">
        {FORMULAS.map((formula) => (
          <button
            key={formula.id}
            type="button"
            className="formula-card"
            onClick={() => onInspect(formula.id)}
          >
            <span className="eyebrow">{formula.id}</span>
            <strong>{formula.title}</strong>
            <code>{formula.expression}</code>
            <p>{formula.notes}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
