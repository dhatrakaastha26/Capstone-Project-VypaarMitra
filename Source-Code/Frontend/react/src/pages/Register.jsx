import { useState } from 'react';
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import authShowcaseImg from '../assets/images/auth-registration.jpg';
import BrandLogo from '../components/BrandLogo';
import { BUSINESS_STAGE_KEYS, STAGE_LABELS } from '../data/schemesData';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Register.css';

/**
 * Register Page — fully localized onboarding flow redirecting into the protected Dashboard.
 */
function Register() {
  const { isAuthenticated, registerUser } = useAppData();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const stageLabels = STAGE_LABELS[language] || STAGE_LABELS.en;

  const [formState, setFormState] = useState({
    ownerName: '',
    email: '',
    sector: t.auth.sectors[0],
    stageKey: 'micro',
    city: '',
    password: '',
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim());
    if (
      !formState.ownerName.trim() ||
      !validEmail ||
      formState.password.length < 6
    ) {
      setError(t.auth.regValidationError);
      return;
    }

    if (!agreedToTerms) {
      setError(t.auth.regTermsError);
      return;
    }

    setError('');
    registerUser(formState);
    navigate('/', { replace: true });
  };

  return (
    <section className="vm-register vm-section-light">
      <Container>
        <div className="vm-register__shell">
          <Row className="g-0 align-items-stretch">
            {/* Left Showcase Panel */}
            <Col lg={5} className="vm-register__visual-panel d-none d-lg-flex flex-column justify-content-between p-4 p-xl-5">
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

            {/* Right Registration Form */}
            <Col lg={7} className="bg-white p-4 p-sm-5">
              <div className="vm-register__form-wrap mx-auto">
                <span className="vm-eyebrow mb-2">{t.auth.regEyebrow}</span>
                <h2 className="h3 mb-1">{t.auth.regTitle}</h2>
                <p className="text-muted small mb-4">{t.auth.regSubtitle}</p>

                {error && (
                  <Alert variant="secondary" className="vm-register__error-alert">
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
                          value={formState.ownerName}
                          onChange={(e) =>
                            setFormState({ ...formState, ownerName: e.target.value })
                          }
                          placeholder={t.auth.ownerPlaceholder}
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
                          onChange={(e) =>
                            setFormState({ ...formState, email: e.target.value })
                          }
                          placeholder={t.auth.workEmailPlaceholder}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group controlId="reg-city">
                        <Form.Label className="fw-semibold">{t.auth.cityLabel}</Form.Label>
                        <Form.Control
                          type="text"
                          value={formState.city}
                          onChange={(e) =>
                            setFormState({ ...formState, city: e.target.value })
                          }
                          placeholder={t.auth.cityPlaceholder}
                        />
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group controlId="reg-stage">
                        <Form.Label className="fw-semibold">{t.auth.stageLabel}</Form.Label>
                        <Form.Select
                          value={formState.stageKey}
                          onChange={(e) =>
                            setFormState({ ...formState, stageKey: e.target.value })
                          }
                        >
                          {BUSINESS_STAGE_KEYS.filter((k) => k !== 'all').map((key) => (
                            <option key={key} value={key}>
                              {stageLabels[key]}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col sm={6}>
                      <Form.Group controlId="reg-sector">
                        <Form.Label className="fw-semibold">{t.auth.sectorLabel}</Form.Label>
                        <Form.Select
                          value={formState.sector}
                          onChange={(e) =>
                            setFormState({ ...formState, sector: e.target.value })
                          }
                        >
                          {t.auth.sectors.map((sector) => (
                            <option key={sector} value={sector}>
                              {sector}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group controlId="reg-password">
                        <Form.Label className="fw-semibold">{t.auth.regPasswordLabel}</Form.Label>
                        <Form.Control
                          type="password"
                          value={formState.password}
                          onChange={(e) =>
                            setFormState({ ...formState, password: e.target.value })
                          }
                          placeholder={t.auth.regPasswordPlaceholder}
                          required
                        />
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

                  <Button type="submit" className="btn-vm-primary w-100 mt-4">
                    <span>{t.auth.createAccountBtn}</span>
                    <i className="bi bi-arrow-right"></i>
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
