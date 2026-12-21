import './PageHeader.css';

/**
 * Consistent header block displayed at the top of every Customer Dashboard page
 * with a clear, uniformly styled Bootstrap Icon badge.
 */
function PageHeader({ title, subtitle, icon, actions }) {
  return (
    <div className="usr-page-header">
      <div className="usr-page-header__left">
        {icon && (
          <span className="usr-page-header__icon" aria-hidden="true">
            <i className={`bi ${icon}`} />
          </span>
        )}
        <div>
          <h1 className="usr-page-header__title">{title}</h1>
          {subtitle && <p className="usr-page-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="usr-page-header__actions">{actions}</div>}
    </div>
  );
}

export default PageHeader;
