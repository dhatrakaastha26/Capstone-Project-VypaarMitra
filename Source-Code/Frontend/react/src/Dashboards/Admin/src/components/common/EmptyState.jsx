import './EmptyState.css';

/**
 * Clean empty state placeholder displayed when search/filter queries return no rows.
 */
function EmptyState({ icon = 'bi-inbox', title = 'No records found', message = 'Try adjusting your search or filter criteria.' }) {
  return (
    <div className="adm-empty-state">
      <span className="adm-empty-state__icon" aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
      <h4 className="adm-empty-state__title">{title}</h4>
      <p className="adm-empty-state__text">{message}</p>
    </div>
  );
}

export default EmptyState;
