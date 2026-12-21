import { NavLink } from 'react-router-dom';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './Sidebar.css';

/* Exact 11 routed sidebar items (followed by Logout in footer) using consistent Bootstrap Icons */
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/my-business', label: 'My Business', icon: 'bi-shop' },
  { to: '/ai-advisor', label: 'AI Business Advisor', icon: 'bi-robot' },
  { to: '/financial-management', label: 'Financial Management', icon: 'bi-wallet2' },
  { to: '/growth-recommendations', label: 'Growth Recommendations', icon: 'bi-graph-up-arrow' },
  { to: '/government-schemes', label: 'Government Schemes', icon: 'bi-bank2' },
  { to: '/local-market-insights', label: 'Local Market Insights', icon: 'bi-geo-alt-fill' },
  { to: '/business-resources', label: 'Business Resources', icon: 'bi-journal-bookmark-fill' },
  { to: '/notifications', label: 'Notifications', icon: 'bi-bell-fill', badgeKey: 'unreadNotifications' },
  { to: '/profile', label: 'My Profile', icon: 'bi-person-fill' },
  { to: '/settings', label: 'Settings', icon: 'bi-gear-fill' },
];

/**
 * Collapsible left-hand sidebar navigation with all 12 Customer Dashboard items.
 */
function Sidebar({ collapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { summary } = useCustomerData();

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
              <span className="usr-sidebar__brand-name">Entrepreneur</span>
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

        {/* Navigation Links (1–11) */}
        <nav className="usr-sidebar__nav">
          {NAV_ITEMS.map((item) => {
            const badgeCount = item.badgeKey ? summary[item.badgeKey] : 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `usr-sidebar__link ${isActive ? 'usr-sidebar__link--active' : ''}`
                }
              >
                <span className="usr-sidebar__icon" aria-hidden="true">
                  <i className={`bi ${item.icon}`} />
                </span>
                <span className="usr-sidebar__label">{item.label}</span>
                {badgeCount > 0 && <span className="usr-sidebar__badge">{badgeCount}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Item (12) */}
        <div className="usr-sidebar__footer">
          <button
            type="button"
            className="usr-sidebar__link usr-sidebar__logout"
            title={collapsed ? 'Logout' : undefined}
            onClick={() => {
              onCloseMobile();
              onRequestLogout();
            }}
          >
            <span className="usr-sidebar__icon" aria-hidden="true">
              <i className="bi bi-box-arrow-left" />
            </span>
            <span className="usr-sidebar__label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
