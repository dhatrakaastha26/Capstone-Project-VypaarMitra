import './StatCard.css';

/**
 * Reusable KPI Statistic Card with semantic tone support:
 * income (green), expense (red), profit (green),
 * success (green), warning (amber), danger (red), navy, gold.
 */
function StatCard({ label, value, icon, tone = 'navy', helper, badge }) {
  return (
    <div className={`usr-stat-card usr-stat-card--${tone}`}>
      <div className="usr-stat-card__top">
        <p className="usr-stat-card__label">{label}</p>
        <span className={`usr-stat-card__icon usr-stat-card__icon--${tone}`} aria-hidden="true">
          <i className={`bi ${icon}`} />
        </span>
      </div>

      <div className="usr-stat-card__body">
        {badge ? (
          <div className="usr-stat-card__badge-wrap">{badge}</div>
        ) : (
          <h3 className={`usr-stat-card__value usr-stat-card__value--${tone}`}>{value}</h3>
        )}
      </div>

      {helper && <p className="usr-stat-card__meta">{helper}</p>}
    </div>
  );
}

export default StatCard;
