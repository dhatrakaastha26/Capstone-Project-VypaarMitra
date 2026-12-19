import './StatCard.css';

/**
 * Reusable KPI Statistic Card used across Overview, AI Monitoring, and Reports pages.
 */
function StatCard({ label, value, icon, materialIcon, tone = 'navy', trend, trendType = 'up', helper }) {
  return (
    <div className="adm-stat-card">
      <div className="adm-stat-card__top">
        <p className="adm-stat-card__label">{label}</p>
        <span className={`adm-stat-card__icon adm-stat-card__icon--${tone}`} aria-hidden="true">
          {materialIcon ? (
            <span className="material-symbols-rounded">{materialIcon}</span>
          ) : (
            <i className={`bi ${icon}`} />
          )}
        </span>
      </div>

      <h3 className="adm-stat-card__value">{value}</h3>

      {(trend || helper) && (
        <p className="adm-stat-card__meta">
          {trend && <span className={`adm-stat-card__trend--${trendType}`}>{trend}</span>}
          {helper && <span>{helper}</span>}
        </p>
      )}
    </div>
  );
}

export default StatCard;
