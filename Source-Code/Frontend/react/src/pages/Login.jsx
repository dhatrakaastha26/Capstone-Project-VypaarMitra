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
  Spinner,
} from 'react-bootstrap';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { authApi, getApiErrorMessage } from '../api/apiClient';
import authShowcaseImg from '../assets/images/auth-registration.jpg';
import BrandLogo from '../components/BrandLogo';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Login.css';

/**
 * Login Page — connected to POST /api/auth/login and POST /api/auth/forgot-password.
 * Redirects admins to /admin and customers to /dashboard (or intended authorized route).
 */
function Login() {
  const { isAuthenticated, user, authNotice, clearAuthNotice, loginUser } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  if (isAuthenticated) {
    const target = user?.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={target} replace />;
  }

  const resolveDestination = (role) => {
    const rawFrom = location.state?.from;
    const fromPath = rawFrom?.pathname || '';
    if (role === 'admin') {
      if (fromPath.startsWith('/admin')) return `${fromPath}${rawFrom.search || ''}`;
      return '/admin';
    }
    if (fromPath.startsWith('/dashboard')) return `${fromPath}${rawFrom.search || ''}`;
    return '/dashboard';
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearAuthNotice();
    if (!email.trim() || !password) {
      setError(t.auth.loginValidationEmpty);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.auth.loginValidationEmail);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await loginUser({ email: email.trim(), password });
      navigate(resolveDestination(loggedInUser?.role), { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const openForgotModal = () => {
    setForgotEmail(email.trim());
    setForgotError('');
    setForgotMessage('');
    setShowForgotModal(true);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setForgotError(t.auth.loginValidationEmail);
      return;
    }
    setForgotError('');
    setForgotSubmitting(true);
    try {
      const res = await authApi.forgotPassword(forgotEmail.trim());
      setForgotMessage(
        res?.message || 'If an account with that email exists, a password reset link has been sent.'
      );
    } catch (err) {
      setForgotError(
        getApiErrorMessage(err, 'Unable to send password reset request right now.')
      );
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <section className="vm-auth vm-section-light">
      <Container>
        <div className="vm-auth__shell">
          <Row className="g-0 align-items-stretch">
            <Col
              lg={5}
              className="vm-auth__visual-panel d-none d-lg-flex flex-column justify-content-between p-4 p-xl-5"
            >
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

            <Col lg={7} className="bg-white p-4 p-sm-5">
              <div className="vm-auth__form-wrap mx-auto">
                <span className="vm-eyebrow mb-2">{t.auth.loginEyebrow}</span>
                <h2 className="h3 mb-1">{t.auth.loginTitle}</h2>
                <p className="text-muted small mb-4">{t.auth.loginSubtitle}</p>

                {authNotice && !error && (
                  <Alert variant="warning" className="small">
                    <i className="bi bi-clock-history me-2"></i>
                    {authNotice}
                  </Alert>
                )}

                {location.state?.authRequired && !error && !authNotice && (
                  <Alert variant="secondary" className="vm-auth__error-alert">
                    <i className="bi bi-shield-lock-fill me-2"></i>
                    {t.auth.loginAlertRedirect}
                  </Alert>
                )}

                {error && (
                  <Alert variant="danger" className="small">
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
                      autoComplete="email"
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
                        autoComplete="current-password"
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
                    <Button type="submit" className="btn-vm-primary" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          <span>Signing in…</span>
                        </>
                      ) : (
                        <>
                          <span>{t.auth.signInBtn}</span>
                          <i className="bi bi-arrow-right"></i>
                        </>
                      )}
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
          {forgotMessage ? (
            <Alert variant="success" className="small mb-0">
              <i className="bi bi-check-circle-fill me-2"></i>
              {forgotMessage}
            </Alert>
          ) : (
            <Form onSubmit={handleForgotSubmit} noValidate>
              <p className="text-muted small mb-3">{t.auth.forgotDesc}</p>
              {forgotError && (
                <Alert variant="danger" className="small">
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
                  disabled={forgotSubmitting}
                >
                  {t.auth.forgotCancelBtn}
                </Button>
                <Button type="submit" className="btn-vm-primary" disabled={forgotSubmitting}>
                  {forgotSubmitting ? <Spinner animation="border" size="sm" /> : t.auth.forgotSendBtn}
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
        {forgotMessage && (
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
