import { useEffect, useMemo, useRef, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAdminData } from '../../context/AdminDataContext';
import './Topbar.css';

const QUICK_PAGES = [
  { label: 'Dashboard Overview', path: '/' },
  { label: 'User Management', path: '/users' },
  { label: 'Business Management', path: '/businesses' },
  { label: 'Business Verification', path: '/verification' },
  { label: 'Business Categories', path: '/categories' },
  { label: 'AI Advisory Monitoring', path: '/ai-monitoring' },
  { label: 'Reports & Analytics', path: '/reports' },
  { label: 'Announcements & Notifications', path: '/announcements' },
  { label: 'Feedback & Complaints', path: '/feedback' },
  { label: 'Admin Settings', path: '/settings' },
];

/**
 * Sticky top navigation bar with sidebar toggle, quick search, notifications, and admin profile menu.
 */
function Topbar({ collapsed, onToggleDesktop, onToggleMobile, onRequestLogout }) {
  const navigate = useNavigate();
  const {
    adminProfile,
    users,
    businesses,
    notifications,
    summary,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAdminData();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const blurTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    };
  }, []);

  const displayName = adminProfile.name?.trim() || 'Administrator';
  const initials = adminProfile.name?.trim()
    ? adminProfile.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { pages: [], bizMatches: [], userMatches: [] };
    return {
      pages: QUICK_PAGES.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 3),
      bizMatches: businesses
        .filter(
          (b) =>
            (b.name || '').toLowerCase().includes(q) ||
            (b.district || '').toLowerCase().includes(q) ||
            (b.category || '').toLowerCase().includes(q)
        )
        .slice(0, 3),
      userMatches: users
        .filter(
          (u) =>
            (u.name || '').toLowerCase().includes(q) ||
            (u.email || '').toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [query, businesses, users]);

  const hasResults =
    searchResults.pages.length > 0 ||
    searchResults.bizMatches.length > 0 ||
    searchResults.userMatches.length > 0;

  const jumpTo = (path) => {
    setQuery('');
    setSearchFocused(false);
    navigate(path);
  };

  return (
    <header className="adm-topbar adm-no-print">
      <div className="adm-topbar__left">
        {/* Desktop collapse button */}
        <button
          type="button"
          className="adm-topbar__toggle d-none d-lg-inline-flex"
          onClick={onToggleDesktop}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <i className={`bi ${collapsed ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
        </button>

        {/* Mobile menu button */}
        <button
          type="button"
          className="adm-topbar__toggle d-lg-none"
          onClick={onToggleMobile}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>

        {/* Global Search */}
        <div className="adm-topbar__search">
          <i className="bi bi-search adm-topbar__search-icon" aria-hidden="true" />
          <input
            type="search"
            className="adm-topbar__search-input"
            placeholder="Search businesses, users, districts, pages..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
              blurTimerRef.current = setTimeout(() => setSearchFocused(false), 180);
            }}
            aria-label="Global admin search"
          />

          {searchFocused && query.trim().length > 0 && (
            <div className="adm-topbar__search-results">
              {!hasResults ? (
                <div className="p-3 small text-muted text-center">No matches for "{query}"</div>
              ) : (
                <>
                  {searchResults.pages.length > 0 && (
                    <>
                      <div className="adm-topbar__search-group">Pages</div>
                      {searchResults.pages.map((page) => (
                        <button
                          key={page.path}
                          type="button"
                          className="adm-topbar__search-item"
                          onMouseDown={() => jumpTo(page.path)}
                        >
                          <span>{page.label}</span>
                          <i className="bi bi-arrow-right-short text-muted" />
                        </button>
                      ))}
                    </>
                  )}
                  {searchResults.bizMatches.length > 0 && (
                    <>
                      <div className="adm-topbar__search-group">Businesses</div>
                      {searchResults.bizMatches.map((biz) => (
                        <button
                          key={biz.id}
                          type="button"
                          className="adm-topbar__search-item"
                          onMouseDown={() => jumpTo('/businesses')}
                        >
                          <span>{biz.name}</span>
                          <span className="small text-muted">{biz.district}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {searchResults.userMatches.length > 0 && (
                    <>
                      <div className="adm-topbar__search-group">Users</div>
                      {searchResults.userMatches.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          className="adm-topbar__search-item"
                          onMouseDown={() => jumpTo('/users')}
                        >
                          <span>{user.name}</span>
                          <span className="small text-muted">{user.district}</span>
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Notifications + Profile */}
      <div className="adm-topbar__right">
        <Dropdown align="end">
          <Dropdown.Toggle as="button" type="button" className="adm-topbar__icon-btn" aria-label="Notifications">
            <i className="bi bi-bell" />
            {summary.unreadNotifications > 0 && (
              <span className="adm-topbar__dot-badge">{summary.unreadNotifications}</span>
            )}
          </Dropdown.Toggle>

          <Dropdown.Menu className="adm-topbar__notif-menu">
            <div className="adm-topbar__notif-header">
              <span className="fw-semibold small text-dark">Notifications</span>
              {summary.unreadNotifications > 0 && (
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none"
                  onClick={markAllNotificationsRead}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div className="p-3 text-center small text-muted">No notifications yet.</div>
              ) : (
                notifications.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`adm-topbar__notif-item ${!item.read ? 'adm-topbar__notif-item--unread' : ''}`}
                    onClick={() => {
                      markNotificationRead(item.id);
                      navigate(item.link || '/');
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <span className="small fw-semibold text-dark">{item.title}</span>
                      <span className="text-muted" style={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                        {item.time}
                      </span>
                    </div>
                    <div className="small text-muted mt-1">{item.subtitle}</div>
                  </button>
                ))
              )}
            </div>

            <div className="p-2 border-top text-center bg-light">
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none fw-medium"
                onClick={() => navigate('/announcements')}
              >
                View all announcements
              </button>
            </div>
          </Dropdown.Menu>
        </Dropdown>

        {/* Admin Profile Dropdown */}
        <Dropdown align="end">
          <Dropdown.Toggle as="button" type="button" className="adm-topbar__profile-btn">
            <span className="adm-avatar adm-avatar-gold">{initials}</span>
            <span className="adm-topbar__profile-meta">
              <span className="adm-topbar__profile-name">{displayName}</span>
              <span className="adm-topbar__profile-role">{adminProfile.role}</span>
            </span>
            <i className="bi bi-chevron-down small text-muted d-none d-sm-inline" />
          </Dropdown.Toggle>

          <Dropdown.Menu align="end" className="shadow-sm border mt-1">
            <Dropdown.Header className="small">
              <div className="fw-semibold text-dark">{displayName}</div>
              {adminProfile.email && <div className="text-muted">{adminProfile.email}</div>}
            </Dropdown.Header>
            <Dropdown.Item onClick={() => navigate('/settings')}>
              <i className="bi bi-person me-2" />
              Admin Profile
            </Dropdown.Item>
            <Dropdown.Item onClick={() => navigate('/settings')}>
              <i className="bi bi-gear me-2" />
              Account Settings
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item className="text-danger" onClick={onRequestLogout}>
              <i className="bi bi-box-arrow-left me-2" />
              Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </header>
  );
}

export default Topbar;
