import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './LocalDemandChart.css';

/**
 * Horizontal/vertical demand index chart for Local Market Insights.
 */
function LocalDemandChart({ data, height = 260 }) {
  return (
    <div className="usr-demand-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dfe5ee" vertical={false} />
          <XAxis dataKey="product" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value) => [`${value} / 100`, 'Demand Score']}
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#cdaa80',
              borderRadius: '8px',
              fontSize: '0.84rem',
            }}
          />
          <Bar dataKey="demandScore" name="Local Demand Index" fill="#162948" radius={[5, 5, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default LocalDemandChart;
