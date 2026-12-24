import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { BreakEvenResult } from '../engine/index.ts'
import { formatMoney, formatNumber } from '../format.ts'

export function BreakEvenChart({ breakEven }: { breakEven: BreakEvenResult }) {
  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={breakEven.curve} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#d9d0c1" vertical={false} />
          <XAxis
            dataKey="volume"
            tick={{ fill: '#4d5560', fontSize: 12 }}
            tickFormatter={(value: number) => formatNumber(value, 0)}
          />
          <YAxis
            tick={{ fill: '#4d5560', fontSize: 12 }}
            tickFormatter={(value: number) => formatMoney(value, 0)}
          />
          <Tooltip
            formatter={(value) => formatMoney(Number(value), 0)}
            labelFormatter={(value) => `${formatNumber(Number(value), 0)} units`}
          />
          <Legend />
          <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#1f4e79" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="totalCost" name="Operating cost" stroke="#8a3b2a" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="cashOutflow" name="Cash outflow" stroke="#0f6e6b" strokeWidth={2} dot={false} />
          {breakEven.operatingBreakEvenUnits !== null ? (
            <ReferenceLine
              x={breakEven.operatingBreakEvenUnits}
              stroke="#8a3b2a"
              strokeDasharray="4 4"
              label={{ value: 'Operating BE', fill: '#8a3b2a', fontSize: 11 }}
            />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
