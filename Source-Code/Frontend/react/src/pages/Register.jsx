import { useState } from 'react';
import { Alert, Button, Col, Container, Form, InputGroup, Row, Spinner } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/apiClient';
import authShowcaseImg from '../assets/images/auth-registration.jpg';
import BrandLogo from '../components/BrandLogo';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Register.css';

/**
 * Register Page — connected to POST /api/auth/register (customer role only).
 * Backend expects: { name (2-50), email, phone (10-digit Indian mobile), password (8-128) }.
 */
function Register() {
  const { isAuthenticated, user, registerUser } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formState.name.trim();
    const cleanEmail = formState.email.trim();
    const cleanPhone = formState.phone.replace(/\D/g, '').slice(-10);

    if (cleanName.length < 2 || cleanName.length > 50) {
      setError('Full name must be between 2 and 50 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (formState.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!agreedToTerms) {
      setError(t.auth.regTermsError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await registerUser({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: formState.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to create your account right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="vm-register vm-section-light">
      <Container>
        <div className="vm-register__shell">
          <Row className="g-0 align-items-stretch">
            <Col
              lg={5}
              className="vm-register__visual-panel d-none d-lg-flex flex-column justify-content-between p-4 p-xl-5"
            >
              <div>
                <BrandLogo variant="light" size="md" />
                <h1 className="vm-register__panel-title mt-4">{t.auth.regPanelTitle}</h1>
                <p className="vm-register__panel-text">{t.auth.regPanelText}</p>
              </div>
              <img
                src={authShowcaseImg}
                alt={t.brand.name}
                className="vm-register__illustration mt-4"
              />
            </Col>

            <Col lg={7} className="bg-white p-4 p-sm-5">
              <div className="vm-register__form-wrap mx-auto">
                <span className="vm-eyebrow mb-2">{t.auth.regEyebrow}</span>
                <h2 className="h3 mb-1">{t.auth.regTitle}</h2>
                <p className="text-muted small mb-4">{t.auth.regSubtitle}</p>

                {error && (
                  <Alert variant="danger" className="small">
                    <i className="bi bi-exclamation-circle-fill me-2"></i>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit} noValidate>
                  <Row className="g-3">
                    <Col xs={12}>
                      <Form.Group controlId="reg-owner">
                        <Form.Label className="fw-semibold">{t.auth.ownerLabel}</Form.Label>
                        <Form.Control
                          type="text"
                          value={formState.name}
                          onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                          placeholder={t.auth.ownerPlaceholder}
                          autoComplete="name"
                          required
                        />
                      </Form.Group>
                    </Col>

                    <Col sm={6}>
                      <Form.Group controlId="reg-email">
                        <Form.Label className="fw-semibold">{t.auth.workEmailLabel}</Form.Label>
                        <Form.Control
                          type="email"
                          value={formState.email}
                          onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                          placeholder={t.auth.workEmailPlaceholder}
                          autoComplete="email"
                          required
                        />
                      </Form.Group>
                    </Col>

                    <Col sm={6}>
                      <Form.Group controlId="reg-phone">
                        <Form.Label className="fw-semibold">Mobile Number *</Form.Label>
                        <Form.Control
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={formState.phone}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                            })
                          }
                          placeholder="10-digit Indian mobile"
                          autoComplete="tel"
                          required
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12}>
                      <Form.Group controlId="reg-password">
                        <Form.Label className="fw-semibold">{t.auth.regPasswordLabel}</Form.Label>
                        <InputGroup>
                          <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            value={formState.password}
                            onChange={(e) =>
                              setFormState({ ...formState, password: e.target.value })
                            }
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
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
                      </Form.Group>
                    </Col>

                    <Col xs={12}>
                      <Form.Group controlId="reg-terms">
                        <Form.Check
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => setAgreedToTerms(e.target.checked)}
                          className="vm-register__terms-check"
                          label={
                            <span>
                              {t.auth.agreeTermsPrefix}{' '}
                              <Link
                                to="/terms"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="vm-register__link"
                              >
                                {t.auth.termsLinkText}
                              </Link>
                              {t.auth.agreeTermsSuffix}
                            </span>
                          }
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button type="submit" className="btn-vm-primary w-100 mt-4" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        <span>Creating Account…</span>
                      </>
                    ) : (
                      <>
                        <span>{t.auth.createAccountBtn}</span>
                        <i className="bi bi-arrow-right"></i>
                      </>
                    )}
                  </Button>
                </Form>

                <p className="text-center small text-muted mt-4 mb-0">
                  {t.auth.alreadyRegistered}{' '}
                  <Link to="/login" className="vm-register__link">
                    {t.auth.signInHere}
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

export default Register;
