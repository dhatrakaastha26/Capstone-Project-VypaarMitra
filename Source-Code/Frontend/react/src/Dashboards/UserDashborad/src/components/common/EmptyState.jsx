import './EmptyState.css';

/**
 * Clean empty state placeholder displayed when search/filter queries return no items.
 */
function EmptyState({
  icon = 'bi-inbox',
  title = 'No records found',
  message = 'Try adjusting your search or filter criteria.',
  action,
}) {
  return (
    <div className="usr-empty-state">
      <span className="usr-empty-state__icon" aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
      <h4 className="usr-empty-state__title">{title}</h4>
      <p className="usr-empty-state__text">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export default EmptyState;
