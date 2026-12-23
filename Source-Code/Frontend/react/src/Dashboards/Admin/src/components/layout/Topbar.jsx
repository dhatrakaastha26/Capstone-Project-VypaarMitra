import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminData } from '../../context/AdminDataContext';
import './Topbar.css';

const QUICK_PAGES = [
  { label: 'Dashboard Overview', path: '/' },
  { label: 'User Management', path: '/users' },
  { label: 'Business Management', path: '/businesses' },
  { label: 'Business Categories', path: '/categories' },
  { label: 'AI Advisory Monitoring', path: '/ai-monitoring' },
  { label: 'Reports & Analytics', path: '/reports' },
  { label: 'Notifications', path: '/notifications' },
  { label: 'Feedback', path: '/feedback' },
  { label: 'Admin Profile', path: '/settings' },
];

/**
 * Sticky top navigation bar with sidebar toggle, quick search, notifications button, and admin profile avatar.
 */
function Topbar({ collapsed, onToggleDesktop, onToggleMobile }) {
  const navigate = useNavigate();
  const {
    adminProfile,
    users,
    businesses,
    summary,
  } = useAdminData();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const blurTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    };
  }, []);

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
        <button
          type="button"
          className="adm-topbar__icon-btn"
          onClick={() => navigate('/notifications')}
          aria-label={summary.unreadNotifications > 0 ? `Notifications (${summary.unreadNotifications} unread)` : 'Notifications'}
          title="Notifications"
        >
          <i className="bi bi-bell" />
          {summary.unreadNotifications > 0 && (
            <span className="adm-topbar__unread-dot" aria-hidden="true" />
          )}
        </button>

        {/* Admin Avatar — Opens Admin Profile */}
        <button
          type="button"
          className="adm-topbar__profile-btn"
          onClick={() => navigate('/settings', { state: { tab: 'profile' } })}
          aria-label="Admin Profile"
          title="Admin Profile"
        >
          <span className="adm-avatar adm-avatar-gold">{initials}</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
