import { useEffect, useRef, useState } from 'react'
import { parseNumericInput } from '../format.ts'

interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
  suffix?: string
  hint?: string
}

function displayNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return ''
  }
  return String(Number(value.toFixed(6)))
}

export function NumberField({ label, value, onChange, step = 1, suffix, hint }: NumberFieldProps) {
  const [draft, setDraft] = useState(() => displayNumber(value))
  const focused = useRef(false)

  useEffect(() => {
    if (!focused.current) {
      setDraft(displayNumber(value))
    }
  }, [value])

  return (
    <label className="field">
      <span>{label}</span>
      <span className="field-control">
        <input
          type="number"
          value={draft}
          step={step}
          onFocus={() => {
            focused.current = true
          }}
          onBlur={() => {
            focused.current = false
            setDraft(displayNumber(value))
          }}
          onChange={(event) => {
            const raw = event.target.value
            setDraft(raw)
            const next = parseNumericInput(raw)
            onChange(next === null ? Number.NaN : next)
          }}
        />
        {suffix ? <em>{suffix}</em> : null}
      </span>
      {hint ? <small>{hint}</small> : null}
    </label>
  )
}

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export function TextField({ label, value, onChange }: TextFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="text" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}
