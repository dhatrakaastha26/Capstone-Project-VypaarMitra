import { Dropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getAdminLabels } from '../../../../../data/adminUiTranslations';
import { SUPPORTED_LANGUAGES } from '../../../../../utils/languages';
import { useAdminData } from '../../context/AdminDataContext';
import './Topbar.css';

function Topbar({ collapsed, onToggleDesktop, onToggleMobile }) {
  const navigate = useNavigate();
  const { adminProfile, language, setLanguage, summary } = useAdminData();
  const labels = getAdminLabels(language);

  const initials = adminProfile.name?.trim()
    ? adminProfile.name.trim().split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
    : 'AD';

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="adm-topbar adm-no-print">
      <div className="adm-topbar__left">
        <button
          type="button"
          className="adm-topbar__toggle d-none d-lg-inline-flex"
          onClick={onToggleDesktop}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <i className={`bi ${collapsed ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
        </button>

        <button
          type="button"
          className="adm-topbar__toggle d-lg-none"
          onClick={onToggleMobile}
          aria-label="Open navigation menu"
        >
          <i className="bi bi-list fs-5" />
        </button>

        <span className="fw-semibold text-dark small d-none d-sm-inline ms-2">
          {labels.consoleTitle}
        </span>
      </div>

      <div className="adm-topbar__right d-flex align-items-center gap-2">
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

        <button
          type="button"
          className="adm-topbar__icon-btn"
          onClick={() => navigate('/admin/notifications')}
          aria-label={labels.nav.notifications}
        >
          <i className="bi bi-bell" />
          {summary.unreadNotifications > 0 && (
            <span className="adm-topbar__unread-dot" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="adm-topbar__profile-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label={labels.nav.settings}
        >
          <span className="adm-avatar adm-avatar-gold">{initials}</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
