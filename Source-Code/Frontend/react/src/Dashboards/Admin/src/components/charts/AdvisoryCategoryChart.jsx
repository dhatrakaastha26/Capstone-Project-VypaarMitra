import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './AdvisoryCategoryChart.css';

/**
 * Horizontal bar chart ranking the most frequently used AI advisory categories.
 */
function AdvisoryCategoryChart({ data, height = 280 }) {
  return (
    <div className="adm-adv-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dfe5ee" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="category"
            width={132}
            tick={{ fontSize: 12, fill: '#162948' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#cdaa80',
              borderRadius: '8px',
              fontSize: '0.82rem',
            }}
          />
          <Bar dataKey="requests" name="Requests" fill="#162948" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default AdvisoryCategoryChart;
