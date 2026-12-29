import { NavLink } from 'react-router-dom';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './Sidebar.css';

/* Sidebar navigation items prefixed under /dashboard */
const NAV_ITEMS = [
  { to: '/dashboard', labelKey: 'dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/dashboard/my-business', labelKey: 'myBusiness', icon: 'bi-shop' },
  { to: '/dashboard/growth-recommendations', labelKey: 'growthRecommendations', icon: 'bi-lightbulb-fill' },
  { to: '/dashboard/ai-advisor', labelKey: 'aiAdvisor', icon: 'bi-robot' },
  { to: '/dashboard/financial-management', labelKey: 'financialManagement', icon: 'bi-wallet2' },
  { to: '/dashboard/government-schemes', labelKey: 'governmentSchemes', icon: 'bi-bank2' },
  { to: '/dashboard/local-market-insights', labelKey: 'localMarketInsights', icon: 'bi-geo-alt-fill' },
  { to: '/dashboard/business-resources', labelKey: 'businessResources', icon: 'bi-journal-bookmark-fill' },
  { to: '/dashboard/feedback', labelKey: 'feedback', icon: 'bi-chat-left-text-fill' },
  { to: '/dashboard/profile', labelKey: 'myProfile', icon: 'bi-person-fill' },
  { to: '/dashboard/settings', labelKey: 'settings', icon: 'bi-gear-fill' },
];

function Sidebar({ collapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { hasActiveBusiness, t } = useCustomerData();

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
        <div className="usr-sidebar__brand">
          <NavLink to="/dashboard" className="usr-sidebar__brand-link" onClick={onCloseMobile}>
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

        <nav className="usr-sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const label = t.nav[item.labelKey];
            const isBizRestricted = item.to === '/dashboard/my-business' && !hasActiveBusiness;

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
                <span className="usr-sidebar__label">
                  {label}
                  {isBizRestricted && !collapsed && (
                    <span className="ms-2 badge bg-secondary bg-opacity-50 fw-normal" style={{ fontSize: '0.62rem' }}>
                      + Add
                    </span>
                  )}
                </span>
              </NavLink>
            );
          })}
        </nav>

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
