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
import './BusinessRegistrationChart.css';

/**
 * Reusable Business Registration bar chart showing registered vs approved listings per month.
 */
function BusinessRegistrationChart({ data, height = 270, showRejected = false }) {
  return (
    <div className="adm-biz-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }} barGap={4}>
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
          <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: '6px' }} />
          <Bar dataKey="registered" name="Registered" fill="#162948" radius={[4, 4, 0, 0]} maxBarSize={26} />
          <Bar dataKey="approved" name="Approved" fill="#cdaa80" radius={[4, 4, 0, 0]} maxBarSize={26} />
          {showRejected && (
            <Bar dataKey="rejected" name="Rejected" fill="#9c7a50" radius={[4, 4, 0, 0]} maxBarSize={26} />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default BusinessRegistrationChart;
