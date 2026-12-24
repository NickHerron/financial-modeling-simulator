import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SensitivityResult } from '../engine/index.ts'
import { formatMoney, formatNumber } from '../format.ts'

function formatMetric(metric: SensitivityResult['metric'], value: number): string {
  if (metric === 'operatingBreakEvenUnits') {
    return `${formatNumber(value, 1)} units`
  }
  return formatMoney(value, 0)
}

export function TornadoChart({ sensitivity }: { sensitivity: SensitivityResult }) {
  const data = sensitivity.drivers.map((driver) => ({
    label: driver.label,
    low: driver.lowDelta ?? 0,
    high: driver.highDelta ?? 0,
  }))

  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 24, bottom: 0 }}>
          <CartesianGrid stroke="#d9d0c1" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#4d5560', fontSize: 12 }}
            tickFormatter={(value: number) =>
              sensitivity.metric === 'operatingBreakEvenUnits'
                ? formatNumber(value, 0)
                : formatMoney(value, 0)
            }
          />
          <YAxis type="category" dataKey="label" width={120} tick={{ fill: '#4d5560', fontSize: 12 }} />
          <Tooltip formatter={(value) => formatMetric(sensitivity.metric, Number(value))} />
          <Legend />
          <ReferenceLine x={0} stroke="#1c2430" />
          <Bar dataKey="low" name="Downside shock" fill="#8a3b2a" />
          <Bar dataKey="high" name="Upside shock" fill="#0f6e6b" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
