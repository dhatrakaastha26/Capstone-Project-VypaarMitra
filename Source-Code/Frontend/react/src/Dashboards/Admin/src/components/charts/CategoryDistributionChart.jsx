import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import './CategoryDistributionChart.css';

const CHART_COLORS = [
  '#162948',
  '#cdaa80',
  '#223d66',
  '#be9768',
  '#355687',
  '#dfc5a4',
  '#4d6f9e',
  '#9c7a50',
];

/**
 * Donut chart displaying live business distribution across categories.
 */
function CategoryDistributionChart({ data }) {
  return (
    <div className="adm-cat-dist">
      <div className="adm-cat-dist__chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={2}
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#cdaa80',
                borderRadius: '8px',
                fontSize: '0.82rem',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="adm-cat-dist__legend">
        {data.map((entry, idx) => (
          <li key={entry.name} className="adm-cat-dist__item">
            <span className="adm-cat-dist__name" title={entry.name}>
              <span
                className="adm-cat-dist__swatch"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              {entry.name}
            </span>
            <span className="adm-cat-dist__count">{entry.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CategoryDistributionChart;
