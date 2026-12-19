import './PageHeader.css';

/**
 * Consistent header block displayed at the top of every admin dashboard page.
 */
function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="adm-page-header">
      <div>
        <h1 className="adm-page-header__title">{title}</h1>
        {subtitle && <p className="adm-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="adm-page-header__actions adm-no-print">{actions}</div>}
    </div>
  );
}

export default PageHeader;
