import { useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import { DASHBOARD_LANGUAGES } from '../../data/dashboardTranslations';
import './FirstTimeSetupModal.css';

/**
 * Option panel / setup window shown on 1st-time login.
 * Lets the entrepreneur choose language and register/verify business email & phone
 * without duplicate action buttons.
 */
function FirstTimeSetupModal() {
  const {
    showFirstTimeSetup,
    completeFirstTimeSetup,
    profile,
    business,
    settings,
    setLanguage,
    t,
  } = useCustomerData();

  const [formState, setFormState] = useState(() => ({
    language: settings.language || 'en',
    fullName: profile.fullName || '',
    businessName: business.name || '',
    email: profile.email || business.email || '',
    phone: profile.phone || business.phone || '',
    emailVerified: Boolean(profile.emailVerified),
    phoneVerified: Boolean(profile.phoneVerified),
  }));

  const handleLanguageChange = (langCode) => {
    setFormState((prev) => ({ ...prev, language: langCode }));
    setLanguage(langCode);
  };

  return (
    <Modal
      show={showFirstTimeSetup}
      onHide={() => completeFirstTimeSetup(null)}
      centered
      size="lg"
      backdrop="static"
      className="usr-setup-modal"
    >
      <Modal.Header closeButton className="usr-setup-modal__header">
        <div className="d-flex align-items-center gap-3">
          <span className="usr-setup-modal__logo">
            <img src={customerLogo} alt="Entrepreneur" />
          </span>
          <div>
            <span className="usr-setup-modal__badge">{t.firstTime.badge}</span>
            <Modal.Title className="usr-setup-modal__title">{t.firstTime.title}</Modal.Title>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="usr-setup-modal__body">
        <p className="small text-muted mb-3">{t.firstTime.subtitle}</p>

        {/* Language Option Selection */}
        <Form.Group className="mb-3" controlId="setup-language">
          <Form.Label className="small fw-semibold">
            <i className="bi bi-translate me-1" aria-hidden="true" />
            {t.firstTime.languageLabel}
          </Form.Label>
          <div className="usr-setup-lang-grid">
            {DASHBOARD_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`usr-setup-lang-btn ${
                  formState.language === lang.code ? 'usr-setup-lang-btn--active' : ''
                }`}
                onClick={() => handleLanguageChange(lang.code)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </Form.Group>

        <Row className="g-3 mb-3">
          <Col xs={12} md={6}>
            <Form.Group controlId="setup-fullname">
              <Form.Label className="small fw-semibold">
                <i className="bi bi-person-fill me-1" aria-hidden="true" />
                {t.firstTime.ownerNameLabel}
              </Form.Label>
              <Form.Control
                type="text"
                placeholder={t.firstTime.ownerNamePlaceholder}
                value={formState.fullName}
                onChange={(e) => setFormState((p) => ({ ...p, fullName: e.target.value }))}
              />
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group controlId="setup-bizname">
              <Form.Label className="small fw-semibold">
                <i className="bi bi-shop me-1" aria-hidden="true" />
                {t.firstTime.businessNameLabel}
              </Form.Label>
              <Form.Control
                type="text"
                placeholder={t.firstTime.businessNamePlaceholder}
                value={formState.businessName}
                onChange={(e) => setFormState((p) => ({ ...p, businessName: e.target.value }))}
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className="g-3 mb-3">
          <Col xs={12} md={6}>
            <Form.Group controlId="setup-email">
              <Form.Label className="small fw-semibold">
                <i className="bi bi-envelope-check-fill me-1" aria-hidden="true" />
                {t.firstTime.verifiedEmailLabel}
              </Form.Label>
              <Form.Control
                type="email"
                placeholder={t.firstTime.verifiedEmailPlaceholder}
                value={formState.email}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    email: e.target.value,
                    emailVerified: Boolean(e.target.value.trim()),
                  }))
                }
              />
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group controlId="setup-phone">
              <Form.Label className="small fw-semibold">
                <i className="bi bi-phone-fill me-1" aria-hidden="true" />
                {t.firstTime.verifiedPhoneLabel}
              </Form.Label>
              <Form.Control
                type="text"
                placeholder={t.firstTime.verifiedPhonePlaceholder}
                value={formState.phone}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    phone: e.target.value,
                    phoneVerified: Boolean(e.target.value.trim()),
                  }))
                }
              />
            </Form.Group>
          </Col>
        </Row>

        <div className="usr-setup-verify-box">
          <div className="small fw-semibold text-dark mb-2">{t.firstTime.verifyMarkHint}</div>
          <div className="d-flex flex-wrap gap-3">
            <Form.Check
              type="switch"
              id="setup-verify-email"
              label={t.firstTime.verifyEmailCheck}
              checked={formState.emailVerified}
              disabled={!formState.email.trim()}
              onChange={(e) => setFormState((p) => ({ ...p, emailVerified: e.target.checked }))}
            />
            <Form.Check
              type="switch"
              id="setup-verify-phone"
              label={t.firstTime.verifyPhoneCheck}
              checked={formState.phoneVerified}
              disabled={!formState.phone.trim()}
              onChange={(e) => setFormState((p) => ({ ...p, phoneVerified: e.target.checked }))}
            />
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="usr-setup-modal__footer">
        <Button variant="link" className="text-muted text-decoration-none" onClick={() => completeFirstTimeSetup(null)}>
          {t.firstTime.skipForNow}
        </Button>
        <Button className="usr-btn-primary" onClick={() => completeFirstTimeSetup(formState)}>
          <i className="bi bi-check2-circle" />
          <span>{t.firstTime.saveContinue}</span>
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default FirstTimeSetupModal;
