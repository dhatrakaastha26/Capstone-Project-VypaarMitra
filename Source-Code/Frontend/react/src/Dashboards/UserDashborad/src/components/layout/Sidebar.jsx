import { NavLink } from 'react-router-dom';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './Sidebar.css';

/* Sidebar navigation items (Notifications removed from sidebar; accessible via Topbar bell) */
const NAV_ITEMS = [
  { to: '/', labelKey: 'dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/my-business', labelKey: 'myBusiness', icon: 'bi-shop' },
  { to: '/ai-advisor', labelKey: 'aiAdvisor', icon: 'bi-robot' },
  { to: '/financial-management', labelKey: 'financialManagement', icon: 'bi-wallet2' },
  { to: '/growth-recommendations', labelKey: 'growthRecommendations', icon: 'bi-graph-up-arrow' },
  { to: '/government-schemes', labelKey: 'governmentSchemes', icon: 'bi-bank2' },
  { to: '/local-market-insights', labelKey: 'localMarketInsights', icon: 'bi-geo-alt-fill' },
  { to: '/business-resources', labelKey: 'businessResources', icon: 'bi-journal-bookmark-fill' },
  { to: '/feedback', labelKey: 'feedback', icon: 'bi-chat-left-text-fill' },
  { to: '/profile', labelKey: 'myProfile', icon: 'bi-person-fill' },
  { to: '/settings', labelKey: 'settings', icon: 'bi-gear-fill' },
];

/**
 * Collapsible left-hand sidebar navigation with Entrepreneur brand header.
 */
function Sidebar({ collapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { t } = useCustomerData();

  return (
    <>
      <div
        className={`usr-sidebar-backdrop ${mobileOpen ? 'usr-sidebar-backdrop--visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`usr-sidebar ${collapsed ? 'usr-sidebar--collapsed' : ''} ${
          mobileOpen ? 'usr-sidebar--mobile-open' : ''
        }`}
        aria-label="Entrepreneur Navigation"
      >
        {/* Brand Header */}
        <div className="usr-sidebar__brand">
          <NavLink to="/" className="usr-sidebar__brand-link" onClick={onCloseMobile}>
            <span className="usr-sidebar__logo-mark">
              <img src={customerLogo} alt="Entrepreneur Dashboard Logo" className="usr-sidebar__logo-img" />
            </span>
            <span className="usr-sidebar__brand-text">
              <span className="usr-sidebar__brand-name">{t.brand.entrepreneur}</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="usr-sidebar__mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="usr-sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const label = t.nav[item.labelKey];

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `usr-sidebar__link ${isActive ? 'usr-sidebar__link--active' : ''}`
                }
              >
                <span className="usr-sidebar__icon" aria-hidden="true">
                  <i className={`bi ${item.icon}`} />
                </span>
                <span className="usr-sidebar__label">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Item */}
        <div className="usr-sidebar__footer">
          <button
            type="button"
            className="usr-sidebar__link usr-sidebar__logout"
            title={collapsed ? t.nav.logout : undefined}
            onClick={() => {
              onCloseMobile();
              onRequestLogout();
            }}
          >
            <span className="usr-sidebar__icon" aria-hidden="true">
              <i className="bi bi-box-arrow-left" />
            </span>
            <span className="usr-sidebar__label">{t.nav.logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
