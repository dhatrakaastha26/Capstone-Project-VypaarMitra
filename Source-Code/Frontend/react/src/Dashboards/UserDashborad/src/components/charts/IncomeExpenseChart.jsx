import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './IncomeExpenseChart.css';

/**
 * Simple, clear Income vs Expenses comparison bar chart.
 * Semantic colors: Income = Green (#15803d), Expenses = Red (#b91c1c).
 */
function IncomeExpenseChart({ data, height = 280 }) {
  return (
    <div className="usr-income-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dfe5ee" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
          />
          <Tooltip
            formatter={(value, name) => [`₹${Number(value).toLocaleString('en-IN')}`, name]}
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#cdaa80',
              borderRadius: '8px',
              fontSize: '0.84rem',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '0.82rem', paddingTop: '8px' }} />
          <Bar dataKey="income" name="Income" fill="#15803d" radius={[5, 5, 0, 0]} maxBarSize={30} />
          <Bar dataKey="expenses" name="Expenses" fill="#b91c1c" radius={[5, 5, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default IncomeExpenseChart;
