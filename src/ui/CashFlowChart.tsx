import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthResult } from '../engine/index.ts'
import { formatMoney } from '../format.ts'

export function CashFlowChart({ months }: { months: MonthResult[] }) {
  const data = months.map((month) => ({
    label: month.label,
    endingCash: month.endingCash,
    operatingCashFlow: month.operatingCashFlow,
    netIncome: month.netIncome,
  }))

  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#d9d0c1" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#4d5560', fontSize: 12 }} />
          <YAxis
            tick={{ fill: '#4d5560', fontSize: 12 }}
            tickFormatter={(value: number) => formatMoney(value, 0)}
          />
          <Tooltip formatter={(value) => formatMoney(Number(value), 0)} />
          <Legend />
          <Bar dataKey="operatingCashFlow" name="Operating cash flow" fill="#0f6e6b" />
          <Bar dataKey="netIncome" name="Net income" fill="#8a3b2a" />
          <Line
            type="monotone"
            dataKey="endingCash"
            name="Ending cash"
            stroke="#1f4e79"
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
