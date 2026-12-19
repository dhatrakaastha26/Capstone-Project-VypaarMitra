import { NavLink } from 'react-router-dom';
import adminLogo from '../../assets/admin-logo.jpg';
import { useAdminData } from '../../context/AdminDataContext';
import './Sidebar.css';

const NAV_GROUPS = [
  {
    heading: 'Overview',
    items: [
      { to: '/', label: 'Dashboard Overview', icon: 'bi-grid-1x2-fill', end: true },
    ],
  },
  {
    heading: 'Directory & Operations',
    items: [
      { to: '/users', label: 'User Management', icon: 'bi-people-fill' },
      { to: '/businesses', label: 'Business Management', icon: 'bi-shop' },
      { to: '/verification', label: 'Business Verification', icon: 'bi-patch-check-fill', badgeKey: 'pendingBusinesses' },
      { to: '/categories', label: 'Business Categories', icon: 'bi-tags-fill' },
    ],
  },
  {
    heading: 'Intelligence & Reports',
    items: [
      { to: '/ai-monitoring', label: 'AI Advisory Monitoring', materialIcon: 'smart_toy' },
      { to: '/reports', label: 'Reports & Analytics', icon: 'bi-bar-chart-line-fill' },
    ],
  },
  {
    heading: 'Communication & Admin',
    items: [
      { to: '/announcements', label: 'Announcements & Notifications', icon: 'bi-megaphone-fill' },
      { to: '/feedback', label: 'Feedback & Complaints', icon: 'bi-chat-left-text-fill', badgeKey: 'openComplaints' },
      { to: '/settings', label: 'Admin Settings', icon: 'bi-gear-fill' },
    ],
  },
];

/**
 * Collapsible left-hand sidebar navigation with all 11 required Admin sections.
 */
function Sidebar({ collapsed, mobileOpen, onCloseMobile, onRequestLogout }) {
  const { summary } = useAdminData();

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
        {/* Brand Header */}
        <div className="adm-sidebar__brand">
          <NavLink to="/" className="adm-sidebar__brand-link" onClick={onCloseMobile}>
            <span className="adm-sidebar__logo-mark">
              <img src={adminLogo} alt="Admin Panel Logo" className="adm-sidebar__logo-img" />
            </span>
            <span className="adm-sidebar__brand-text">
              <span className="adm-sidebar__brand-name">Admin Panel</span>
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

        {/* Navigation Links */}
        <nav className="adm-sidebar__nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              <p className="adm-sidebar__section-label">{group.heading}</p>
              {group.items.map((item) => {
                const badgeCount = item.badgeKey ? summary[item.badgeKey] : 0;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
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
                    <span className="adm-sidebar__label">{item.label}</span>
                    {badgeCount > 0 && <span className="adm-sidebar__badge">{badgeCount}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Logout Item */}
        <div className="adm-sidebar__footer">
          <button
            type="button"
            className="adm-sidebar__link adm-sidebar__logout"
            title={collapsed ? 'Logout' : undefined}
            onClick={() => {
              onCloseMobile();
              onRequestLogout();
            }}
          >
            <span className="adm-sidebar__icon" aria-hidden="true">
              <i className="bi bi-box-arrow-left" />
            </span>
            <span className="adm-sidebar__label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
