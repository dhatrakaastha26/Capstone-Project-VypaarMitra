import { useMemo, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useCustomerData } from '../../context/CustomerDataContext';
import './Topbar.css';

const QUICK_PAGES = [
  { labelKey: 'dashboard', path: '/', icon: 'bi-grid-1x2-fill' },
  { labelKey: 'myBusiness', path: '/my-business', icon: 'bi-shop' },
  { labelKey: 'aiAdvisor', path: '/ai-advisor', icon: 'bi-robot' },
  { labelKey: 'financialManagement', path: '/financial-management', icon: 'bi-wallet2' },
  { labelKey: 'growthRecommendations', path: '/growth-recommendations', icon: 'bi-graph-up-arrow' },
  { labelKey: 'governmentSchemes', path: '/government-schemes', icon: 'bi-bank2' },
  { labelKey: 'localMarketInsights', path: '/local-market-insights', icon: 'bi-geo-alt-fill' },
  { labelKey: 'businessResources', path: '/business-resources', icon: 'bi-journal-bookmark-fill' },
  { labelKey: 'feedback', path: '/feedback', icon: 'bi-chat-left-text-fill' },
  { labelKey: 'notifications', path: '/notifications', icon: 'bi-bell-fill' },
  { labelKey: 'myProfile', path: '/profile', icon: 'bi-person-fill' },
  { labelKey: 'settings', path: '/settings', icon: 'bi-gear-fill' },
];

/**
 * Sticky top navigation bar with sidebar toggle, quick search, notifications dropdown, and profile menu.
 */
function Topbar({ collapsed, onToggleDesktop, onToggleMobile, onRequestLogout }) {
  const navigate = useNavigate();
  const {
    profile,
    business,
    schemes,
    notifications,
    summary,
    t,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCustomerData();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const displayName = profile.fullName?.trim() || t.brand.entrepreneur;
  const displayBusiness = business.name?.trim() || t.topbar.businessProfileFallback;
  const displayLocation =
    profile.village || profile.district
      ? [profile.village, profile.district].filter(Boolean).join(', ')
      : t.topbar.completeLocation;

  const initials = useMemo(() => {
    const name = profile.fullName?.trim();
    if (!name) return 'EN';
    return name
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [profile.fullName]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { pages: [], schemeMatches: [] };
    return {
      pages: QUICK_PAGES.filter((p) => t.nav[p.labelKey].toLowerCase().includes(q)).slice(0, 4),
      schemeMatches: schemes
        .filter((s) => s.name?.toLowerCase().includes(q) || s.category?.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, schemes, t]);

  const hasResults = searchResults.pages.length > 0 || searchResults.schemeMatches.length > 0;

  const jumpTo = (path) => {
    setQuery('');
    setSearchFocused(false);
    navigate(path);
  };

  return (
    <header className="usr-topbar">
      <div className="usr-topbar__left">
        <button
          type="button"
          className="usr-topbar__toggle d-none d-lg-inline-flex"
          onClick={onToggleDesktop}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <i className={`bi ${collapsed ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
        </button>

        <button
          type="button"
          className="usr-topbar__toggle d-lg-none"
          onClick={onToggleMobile}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>

        {/* Quick Search */}
        <div className="usr-topbar__search">
          <i className="bi bi-search usr-topbar__search-icon" aria-hidden="true" />
          <input
            type="search"
            className="usr-topbar__search-input"
            placeholder={t.topbar.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            aria-label={t.topbar.searchPlaceholder}
          />

          {searchFocused && query.trim().length > 0 && (
            <div className="usr-topbar__search-results">
              {!hasResults ? (
                <div className="p-3 small text-muted text-center">
                  {t.topbar.noMatches} "{query}"
                </div>
              ) : (
                <>
                  {searchResults.pages.length > 0 && (
                    <>
                      <div className="usr-topbar__search-group">{t.topbar.sectionsGroup}</div>
                      {searchResults.pages.map((page) => (
                        <button
                          key={page.path}
                          type="button"
                          className="usr-topbar__search-item"
                          onMouseDown={() => jumpTo(page.path)}
                        >
                          <span className="d-inline-flex align-items-center gap-2">
                            <i className={`bi ${page.icon} text-muted`} aria-hidden="true" />
                            <span>{t.nav[page.labelKey]}</span>
                          </span>
                          <i className="bi bi-arrow-right-short text-muted" />
                        </button>
                      ))}
                    </>
                  )}

                  {searchResults.schemeMatches.length > 0 && (
                    <>
                      <div className="usr-topbar__search-group">{t.topbar.schemesGroup}</div>
                      {searchResults.schemeMatches.map((scheme) => (
                        <button
                          key={scheme.id}
                          type="button"
                          className="usr-topbar__search-item"
                          onMouseDown={() => jumpTo('/government-schemes')}
                        >
                          <span className="text-truncate">{scheme.name}</span>
                          <span className="small text-muted text-nowrap">{scheme.category}</span>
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

      {/* Right Controls: Notifications Bell + Profile */}
      <div className="usr-topbar__right">
        <Dropdown align="end">
          <Dropdown.Toggle as="button" type="button" className="usr-topbar__icon-btn" aria-label={t.topbar.notificationsTitle}>
            <i className="bi bi-bell-fill" />
            {summary.unreadNotifications > 0 && (
              <span className="usr-topbar__dot-badge">{summary.unreadNotifications}</span>
            )}
          </Dropdown.Toggle>

          <Dropdown.Menu className="usr-topbar__notif-menu">
            <div className="usr-topbar__notif-header">
              <span className="fw-semibold small text-dark d-inline-flex align-items-center gap-1">
                <i className="bi bi-bell-fill" aria-hidden="true" />
                {t.topbar.notificationsTitle}
              </span>
              {summary.unreadNotifications > 0 && (
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none"
                  onClick={markAllNotificationsRead}
                >
                  {t.topbar.markAllRead}
                </button>
              )}
            </div>

            <div style={{ maxHeight: 280, overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div className="p-3 text-center small text-muted">{t.topbar.noNotifications}</div>
              ) : (
                notifications.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`usr-topbar__notif-item ${!item.read ? 'usr-topbar__notif-item--unread' : ''}`}
                    onClick={() => {
                      markNotificationRead(item.id);
                      navigate(item.link || '/notifications');
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <span className="small fw-semibold text-dark">{item.title}</span>
                      <span className="text-muted" style={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                        {item.time}
                      </span>
                    </div>
                    <div className="small text-muted mt-1">{item.message}</div>
                  </button>
                ))
              )}
            </div>

            <div className="p-2 border-top text-center bg-light">
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none fw-medium"
                onClick={() => navigate('/notifications')}
              >
                {t.topbar.viewAllNotifications}
              </button>
            </div>
          </Dropdown.Menu>
        </Dropdown>

        {/* User Profile Dropdown */}
        <Dropdown align="end">
          <Dropdown.Toggle as="button" type="button" className="usr-topbar__profile-btn">
            <span className="usr-avatar usr-avatar-gold">{initials}</span>
            <span className="usr-topbar__profile-meta">
              <span className="usr-topbar__profile-name">{displayName}</span>
              <span className="usr-topbar__profile-role">{displayBusiness}</span>
            </span>
            <i className="bi bi-chevron-down small text-muted d-none d-sm-inline" />
          </Dropdown.Toggle>

          <Dropdown.Menu align="end" className="shadow-sm border mt-1">
            <Dropdown.Header className="small">
              <div className="fw-semibold text-dark">{displayName}</div>
              <div className="text-muted">{displayLocation}</div>
            </Dropdown.Header>
            <Dropdown.Item onClick={() => navigate('/profile')}>
              <i className="bi bi-person-fill me-2" />
              {t.nav.myProfile}
            </Dropdown.Item>
            <Dropdown.Item onClick={() => navigate('/my-business')}>
              <i className="bi bi-shop me-2" />
              {t.nav.myBusiness}
            </Dropdown.Item>
            <Dropdown.Item onClick={() => navigate('/settings')}>
              <i className="bi bi-gear-fill me-2" />
              {t.nav.settings}
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item className="text-danger" onClick={onRequestLogout}>
              <i className="bi bi-box-arrow-left me-2" />
              {t.nav.logout}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </header>
  );
}

export default Topbar;
