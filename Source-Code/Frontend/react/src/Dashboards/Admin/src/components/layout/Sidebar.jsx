import { NavLink } from 'react-router-dom';
import { getAdminLabels } from '../../../../../data/adminUiTranslations';
import adminLogo from '../../assets/admin-logo.jpg';
import { useAdminData } from '../../context/AdminDataContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/admin', labelKey: 'overview', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/admin/users', labelKey: 'users', icon: 'bi-people-fill' },
  { to: '/admin/businesses', labelKey: 'businesses', icon: 'bi-shop' },
  { to: '/admin/categories', labelKey: 'schemes', icon: 'bi-bank2' },
  { to: '/admin/knowledge-base', labelKey: 'knowledgeBase', icon: 'bi-journal-richtext' },
  { to: '/admin/ai-monitoring', labelKey: 'aiMonitoring', materialIcon: 'smart_toy' },
  { to: '/admin/reports', labelKey: 'reports', icon: 'bi-bar-chart-line-fill' },
  { to: '/admin/notifications', labelKey: 'notifications', icon: 'bi-bell-fill', badgeKey: 'unreadNotifications' },
  { to: '/admin/feedback', labelKey: 'feedback', icon: 'bi-chat-left-text-fill' },
  { to: '/admin/settings', labelKey: 'settings', icon: 'bi-person-circle' },
];

function Sidebar({ collapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { summary, language } = useAdminData();
  const labels = getAdminLabels(language);

  return (
    <>
      <div
        className={`adm-sidebar-backdrop ${mobileOpen ? 'adm-sidebar-backdrop--visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`adm-sidebar ${collapsed ? 'adm-sidebar--collapsed' : ''} ${
          mobileOpen ? 'adm-sidebar--mobile-open' : ''
        }`}
        aria-label="Admin Navigation"
      >
        <div className="adm-sidebar__brand">
          <NavLink to="/admin" className="adm-sidebar__brand-link" onClick={onCloseMobile}>
            <span className="adm-sidebar__logo-mark">
              <img src={adminLogo} alt={labels.brandTitle} className="adm-sidebar__logo-img" />
            </span>
            <span className="adm-sidebar__brand-text">
              <span className="adm-sidebar__brand-name">{labels.brandTitle}</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="adm-sidebar__mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="adm-sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const label = labels.nav[item.labelKey] || item.labelKey;
            const badgeCount = item.badgeKey ? summary[item.badgeKey] : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `adm-sidebar__link ${isActive ? 'adm-sidebar__link--active' : ''}`
                }
              >
                <span className="adm-sidebar__icon" aria-hidden="true">
                  {item.materialIcon ? (
                    <span className="material-symbols-rounded" style={{ fontSize: '19px' }}>
                      {item.materialIcon}
                    </span>
                  ) : (
                    <i className={`bi ${item.icon}`} />
                  )}
                </span>
                <span className="adm-sidebar__label">{label}</span>
                {badgeCount > 0 && <span className="adm-sidebar__badge">{badgeCount}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar__footer">
          <button
            type="button"
            className="adm-sidebar__link adm-sidebar__logout"
            title={collapsed ? labels.logout : undefined}
            onClick={() => {
              onCloseMobile();
              onRequestLogout();
            }}
          >
            <span className="adm-sidebar__icon" aria-hidden="true">
              <i className="bi bi-box-arrow-left" />
            </span>
            <span className="adm-sidebar__label">{labels.logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
