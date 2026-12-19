import { useState } from 'react';
import { Alert, Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import authShowcaseImg from '../assets/images/auth-registration.jpg';
import BrandLogo from '../components/BrandLogo';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Login.css';

/**
 * Login Page — fully localized, redirects authenticated users to intended protected route or /dashboard.
 */
function Login() {
  const { isAuthenticated, loginUser } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const rawFrom = location.state?.from;
  const destination =
    rawFrom && rawFrom.pathname && !rawFrom.pathname.startsWith('/dashboard')
      ? `${rawFrom.pathname}${rawFrom.search || ''}`
      : '/';

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(t.auth.loginValidationEmpty);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.auth.loginValidationEmail);
      return;
    }
    if (password.length < 6) {
      setError(t.auth.loginValidationPwd);
      return;
    }

    setError('');
    loginUser({ email: email.trim() });
    navigate(destination, { replace: true });
  };

  const handleDemoAccess = () => {
    loginUser({ email: 'aarav@mehtaprecision.in', name: 'Aarav Mehta' });
    navigate(destination, { replace: true });
  };

  return (
    <section className="vm-auth vm-section-light">
      <Container>
        <div className="vm-auth__shell">
          <Row className="g-0 align-items-stretch">
            {/* Left Showcase Panel */}
            <Col lg={5} className="vm-auth__visual-panel d-none d-lg-flex flex-column justify-content-between p-4 p-xl-5">
              <div>
                <BrandLogo variant="light" size="md" />
                <h1 className="vm-auth__panel-title mt-4">{t.auth.loginPanelTitle}</h1>
                <p className="vm-auth__panel-text">{t.auth.loginPanelText}</p>
              </div>
              <img
                src={authShowcaseImg}
                alt={t.brand.name}
                className="vm-auth__illustration mt-4"
              />
            </Col>

            {/* Right Form Panel */}
            <Col lg={7} className="bg-white p-4 p-sm-5">
              <div className="vm-auth__form-wrap mx-auto">
                <span className="vm-eyebrow mb-2">{t.auth.loginEyebrow}</span>
                <h2 className="h3 mb-1">{t.auth.loginTitle}</h2>
                <p className="text-muted small mb-4">{t.auth.loginSubtitle}</p>

                {location.state?.authRequired && !error && (
                  <Alert variant="secondary" className="vm-auth__error-alert">
                    <i className="bi bi-shield-lock-fill me-2"></i>
                    {t.auth.loginAlertRedirect}
                  </Alert>
                )}

                {error && (
                  <Alert variant="secondary" className="vm-auth__error-alert">
                    <i className="bi bi-exclamation-circle-fill me-2"></i>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleLogin} noValidate>
                  <Form.Group className="mb-3" controlId="login-email">
                    <Form.Label className="fw-semibold">{t.auth.emailLabel}</Form.Label>
                    <Form.Control
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.auth.emailPlaceholder}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="login-password">
                    <Form.Label className="fw-semibold">{t.auth.passwordLabel}</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        required
                      />
                      <Button
                        type="button"
                        variant="outline-secondary"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? t.auth.hidePwd : t.auth.showPwd}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </Button>
                    </InputGroup>
                  </Form.Group>

                  <div className="d-grid gap-2">
                    <Button type="submit" className="btn-vm-primary">
                      <span>{t.auth.signInBtn}</span>
                      <i className="bi bi-arrow-right"></i>
                    </Button>
                    <Button
                      type="button"
                      onClick={handleDemoAccess}
                      className="btn-vm-outline-dark"
                    >
                      <i className="bi bi-lightning-charge"></i>
                      <span>{t.auth.demoBtn}</span>
                    </Button>
                  </div>
                </Form>

                <p className="text-center small text-muted mt-4 mb-0">
                  {t.auth.noAccount}{' '}
                  <Link to="/register" className="vm-auth__link">
                    {t.auth.registerLink}
                  </Link>
                </p>
              </div>
            </Col>
          </Row>
        </div>
      </Container>
    </section>
  );
}

export default Login;
