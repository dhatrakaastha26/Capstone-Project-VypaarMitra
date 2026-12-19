import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './UserGrowthChart.css';

/**
 * Reusable User Registration Growth chart using Recharts AreaChart.
 */
function UserGrowthChart({ data, height = 270 }) {
  return (
    <div className="adm-chart-box" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="admUserGrowthFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#162948" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#cdaa80" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#dfe5ee" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#cdaa80',
              borderRadius: '8px',
              fontSize: '0.82rem',
            }}
          />
          <Area
            type="monotone"
            dataKey="users"
            name="Registered Users"
            stroke="#162948"
            strokeWidth={2.2}
            activeDot={{ r: 5, fill: '#cdaa80', stroke: '#162948', strokeWidth: 2 }}
            fill="url(#admUserGrowthFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default UserGrowthChart;
