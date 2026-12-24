import { useState } from 'react';
import {
  Alert,
  Button,
  Col,
  Container,
  Form,
  InputGroup,
  Modal,
  Row,
} from 'react-bootstrap';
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
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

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

  const openForgotModal = () => {
    setForgotEmail(email.trim());
    setForgotError('');
    setForgotSent(false);
    setShowForgotModal(true);
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setForgotError(t.auth.loginValidationEmail);
      return;
    }
    setForgotError('');
    setForgotSent(true);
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
                        <i className={`bi ${showPassword ? 'bi-eye' : 'bi-eye-slash'}`}></i>
                      </Button>
                    </InputGroup>
                    <div className="d-flex justify-content-end mt-2">
                      <button
                        type="button"
                        className="vm-auth__forgot-btn"
                        onClick={openForgotModal}
                      >
                        {t.auth.forgotPassword}
                      </button>
                    </div>
                  </Form.Group>

                  <div className="d-grid">
                    <Button type="submit" className="btn-vm-primary">
                      <span>{t.auth.signInBtn}</span>
                      <i className="bi bi-arrow-right"></i>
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

      {/* Forgot Password Modal */}
      <Modal
        show={showForgotModal}
        onHide={() => setShowForgotModal(false)}
        centered
        contentClassName="vm-auth__modal"
      >
        <Modal.Header closeButton closeVariant="white" className="vm-auth__modal-header">
          <Modal.Title className="h5 text-white fw-bold mb-0">
            {t.auth.forgotTitle}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {forgotSent ? (
            <Alert variant="secondary" className="vm-auth__error-alert mb-0">
              <i className="bi bi-check-circle-fill me-2"></i>
              {t.auth.forgotSuccess} <strong>{forgotEmail.trim()}</strong>
            </Alert>
          ) : (
            <Form onSubmit={handleForgotSubmit} noValidate>
              <p className="text-muted small mb-3">{t.auth.forgotDesc}</p>
              {forgotError && (
                <Alert variant="secondary" className="vm-auth__error-alert">
                  <i className="bi bi-exclamation-circle-fill me-2"></i>
                  {forgotError}
                </Alert>
              )}
              <Form.Group controlId="forgot-email" className="mb-3">
                <Form.Label className="fw-semibold">{t.auth.emailLabel}</Form.Label>
                <Form.Control
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  required
                />
              </Form.Group>
              <div className="d-flex justify-content-end gap-2">
                <Button
                  type="button"
                  className="btn-vm-outline-dark"
                  onClick={() => setShowForgotModal(false)}
                >
                  {t.auth.forgotCancelBtn}
                </Button>
                <Button type="submit" className="btn-vm-primary">
                  {t.auth.forgotSendBtn}
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
        {forgotSent && (
          <Modal.Footer className="bg-light">
            <Button
              type="button"
              className="btn-vm-primary"
              onClick={() => setShowForgotModal(false)}
            >
              {t.auth.forgotDoneBtn}
            </Button>
          </Modal.Footer>
        )}
      </Modal>
    </section>
  );
}

export default Login;
