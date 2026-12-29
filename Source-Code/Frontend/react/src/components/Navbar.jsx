import { useState } from 'react';
import { Container, Dropdown, Nav, Navbar as BsNavbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LANGUAGES } from '../data/translations';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import BrandLogo from './BrandLogo';
import './Navbar.css';

/**
 * Primary public navigation bar:
 * Public links: Home | About | Schemes | Help | 6-Language Selector | Login / Register
 * Dashboard is intentionally kept out of public navigation links.
 */
function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, logoutUser, persistPreferredLanguage } = useAppData();
  const navigate = useNavigate();

  const currentLangObj = LANGUAGES.find((item) => item.code === language) || LANGUAGES[0];
  const closeMenu = () => setExpanded(false);

  const handleLanguageSelect = (code) => {
    setLanguage(code);
    if (isAuthenticated) {
      persistPreferredLanguage(code);
    }
    closeMenu();
  };

  const handleLogout = () => {
    logoutUser();
    closeMenu();
    navigate('/', { replace: true });
  };

  const firstName = user?.name ? String(user.name).trim().split(/\s+/)[0] : 'Account';
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <BsNavbar
      expand="lg"
      sticky="top"
      expanded={expanded}
      onToggle={setExpanded}
      className="vm-navbar"
      variant="dark"
    >
      <Container>
        <BsNavbar.Brand as="div" className="p-0 m-0">
          <BrandLogo variant="light" size="lg" />
        </BsNavbar.Brand>

        <BsNavbar.Toggle
          aria-controls="vm-primary-navbar"
          aria-label={t.nav.toggleMenu}
          className="vm-navbar__toggle"
        >
          <i className={`bi ${expanded ? 'bi-x-lg' : 'bi-list'}`}></i>
        </BsNavbar.Toggle>

        <BsNavbar.Collapse id="vm-primary-navbar">
          <Nav className="ms-auto align-items-lg-center gap-lg-3 vm-navbar__nav">
            <Nav.Link as={NavLink} to="/" end onClick={closeMenu} className="vm-navbar__link">
              {t.nav.home}
            </Nav.Link>
            <Nav.Link as={NavLink} to="/about" onClick={closeMenu} className="vm-navbar__link">
              {t.nav.about}
            </Nav.Link>
            <Nav.Link as={NavLink} to="/schemes" onClick={closeMenu} className="vm-navbar__link">
              {t.nav.schemes}
            </Nav.Link>
            <Nav.Link as={NavLink} to="/help" onClick={closeMenu} className="vm-navbar__link">
              {t.nav.help}
            </Nav.Link>
          </Nav>

          <div className="vm-navbar__actions d-flex flex-wrap align-items-center gap-2 ms-lg-3 mt-3 mt-lg-0">
            <Dropdown align="start" className="vm-navbar__lang-dropdown">
              <Dropdown.Toggle
                id="vm-language-switcher"
                variant="outline-light"
                size="sm"
                className="vm-navbar__lang-btn"
                aria-label={t.nav.selectLanguage}
              >
                <i className="bi bi-globe2 me-1"></i>
                <span>{currentLangObj.short}</span>
              </Dropdown.Toggle>

              <Dropdown.Menu className="vm-navbar__dropdown-menu vm-navbar__dropdown-menu--lang">
                {LANGUAGES.map((lang) => (
                  <Dropdown.Item
                    key={lang.code}
                    active={language === lang.code}
                    onClick={() => handleLanguageSelect(lang.code)}
                    className="vm-navbar__dropdown-item"
                  >
                    <span>{lang.label}</span>
                    {language === lang.code && <i className="bi bi-check2 ms-2"></i>}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>

            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle id="vm-user-menu" className="vm-navbar__user-btn">
                  <i className="bi bi-person-circle me-1"></i>
                  <span className="vm-navbar__user-name">{firstName}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu className="vm-navbar__dropdown-menu">
                  <Dropdown.Item
                    as={Link}
                    to={dashboardPath}
                    onClick={closeMenu}
                    className="vm-navbar__dropdown-item"
                  >
                    <span>
                      <i className="bi bi-grid-1x2-fill me-2"></i>
                      {user?.role === 'admin' ? 'Admin Console' : t.nav.dashboard}
                    </span>
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout} className="vm-navbar__dropdown-item">
                    <span>
                      <i className="bi bi-box-arrow-right me-2"></i>
                      {t.nav.logout}
                    </span>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="btn-vm-gold vm-navbar__login-btn"
              >
                <span>{t.nav.loginRegister}</span>
              </Link>
            )}
          </div>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}

export default Navbar;
