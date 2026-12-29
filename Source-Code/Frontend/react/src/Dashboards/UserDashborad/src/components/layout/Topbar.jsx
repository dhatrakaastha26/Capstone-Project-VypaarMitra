import { useMemo, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { SUPPORTED_LANGUAGES } from '../../../../../utils/languages';
import { useCustomerData } from '../../context/CustomerDataContext';
import './Topbar.css';

const QUICK_PAGES = [
  { labelKey: 'dashboard', path: '/dashboard', icon: 'bi-grid-1x2-fill' },
  { labelKey: 'myBusiness', path: '/dashboard/my-business', icon: 'bi-shop' },
  { labelKey: 'growthRecommendations', path: '/dashboard/growth-recommendations', icon: 'bi-lightbulb-fill' },
  { labelKey: 'aiAdvisor', path: '/dashboard/ai-advisor', icon: 'bi-robot' },
  { labelKey: 'financialManagement', path: '/dashboard/financial-management', icon: 'bi-wallet2' },
  { labelKey: 'governmentSchemes', path: '/dashboard/government-schemes', icon: 'bi-bank2' },
  { labelKey: 'localMarketInsights', path: '/dashboard/local-market-insights', icon: 'bi-geo-alt-fill' },
  { labelKey: 'businessResources', path: '/dashboard/business-resources', icon: 'bi-journal-bookmark-fill' },
  { labelKey: 'notifications', path: '/dashboard/notifications', icon: 'bi-bell-fill' },
  { labelKey: 'myProfile', path: '/dashboard/profile', icon: 'bi-person-fill' },
  { labelKey: 'settings', path: '/dashboard/settings', icon: 'bi-gear-fill' },
];

function Topbar({ collapsed, onToggleDesktop, onToggleMobile }) {
  const navigate = useNavigate();
  const {
    profile,
    language,
    setLanguage,
    notifications,
    summary,
    t,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCustomerData();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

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

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return QUICK_PAGES.filter((p) => (t.nav[p.labelKey] || '').toLowerCase().includes(q)).slice(0, 5);
  }, [query, t]);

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
              {searchResults.length === 0 ? (
                <div className="p-3 small text-muted text-center">
                  {t.topbar.noMatches} "{query}"
                </div>
              ) : (
                <>
                  <div className="usr-topbar__search-group">{t.topbar.sectionsGroup}</div>
                  {searchResults.map((page) => (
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
            </div>
          )}
        </div>
      </div>

      <div className="usr-topbar__right d-flex align-items-center gap-2">
        <Dropdown align="end">
          <Dropdown.Toggle
            as="button"
            type="button"
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
            aria-label="Select Language"
          >
            <i className="bi bi-globe2" />
            <span>{currentLang.short}</span>
          </Dropdown.Toggle>
          <Dropdown.Menu>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <Dropdown.Item
                key={lang.code}
                active={language === lang.code}
                onClick={() => setLanguage(lang.code)}
              >
                {lang.label}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>

        <Dropdown align="end">
          <Dropdown.Toggle
            as="button"
            type="button"
            className="usr-topbar__icon-btn"
            aria-label={t.topbar.notificationsTitle}
          >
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
                notifications.slice(0, 5).map((item) => {
                  const isRead = Boolean(item.isRead ?? item.read);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`usr-topbar__notif-item ${!isRead ? 'usr-topbar__notif-item--unread' : ''}`}
                      onClick={() => {
                        if (!isRead) markNotificationRead(item.id);
                        navigate('/dashboard/notifications');
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <span className="small fw-semibold text-dark">{item.title}</span>
                        <span className="text-muted" style={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : ''}
                        </span>
                      </div>
                      <div className="small text-muted mt-1">{item.message}</div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-2 border-top text-center bg-light">
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none fw-medium"
                onClick={() => navigate('/dashboard/notifications')}
              >
                {t.topbar.viewAllNotifications}
              </button>
            </div>
          </Dropdown.Menu>
        </Dropdown>

        <button
          type="button"
          className="usr-topbar__profile-btn"
          onClick={() => navigate('/dashboard/profile')}
          aria-label={t.nav.myProfile}
          title={t.nav.myProfile}
        >
          <span className="usr-avatar usr-avatar-gold">{initials}</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
