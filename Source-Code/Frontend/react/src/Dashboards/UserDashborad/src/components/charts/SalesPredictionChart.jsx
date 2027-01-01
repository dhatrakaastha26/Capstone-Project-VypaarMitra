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
import './SalesPredictionChart.css';

/**
 * Displays recent historical daily Sales totals alongside the 7-day ML sales prediction.
 */
function SalesPredictionChart({ historicalDailySales = [], predictions = [], height = 280 }) {
  const recentHistory = historicalDailySales.slice(-14).map((item) => ({
    label: item.date?.slice(5) || item.date,
    fullDate: item.date,
    actualSales: Number(item.totalSales || 0),
    predictedSales: null,
  }));

  const forecastPoints = predictions.map((item) => ({
    label: item.date?.slice(5) || item.date,
    fullDate: `${item.date} (${item.dayOfWeek})`,
    actualSales: null,
    predictedSales: Number(item.predictedSales || 0),
  }));

  const chartData = [...recentHistory, ...forecastPoints];

  return (
    <div className="usr-sales-pred-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dfe5ee" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : `₹${v}`)}
          />
          <Tooltip
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate || ''}
            formatter={(value, name) =>
              value === null || value === undefined
                ? ['—', name]
                : [`₹${Number(value).toLocaleString('en-IN')}`, name]
            }
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#cdaa80',
              borderRadius: '8px',
              fontSize: '0.84rem',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '0.82rem', paddingTop: '8px' }} />
          <Bar
            dataKey="actualSales"
            name="Actual Daily Sales"
            fill="#15803d"
            radius={[5, 5, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="predictedSales"
            name="Predicted Sales (ML)"
            fill="#0284c7"
            radius={[5, 5, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SalesPredictionChart;
