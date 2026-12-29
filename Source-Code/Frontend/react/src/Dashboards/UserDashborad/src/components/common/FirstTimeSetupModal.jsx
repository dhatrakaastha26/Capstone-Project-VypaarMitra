import { useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { SUPPORTED_LANGUAGES } from '../../../../../utils/languages';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './FirstTimeSetupModal.css';

const JOURNEY_OPTIONS = [
  {
    value: 'ExistingBusiness',
    icon: 'bi-shop',
    title: 'I have an existing business',
    description: 'Track income/expenses, forecast profit, check schemes, and get AI advice.',
  },
  {
    value: 'HasIdea',
    icon: 'bi-lightbulb-fill',
    title: 'I have a business idea',
    description: 'Save your idea, evaluate feasibility, explore market insights, and check schemes.',
  },
  {
    value: 'NeedIdea',
    icon: 'bi-stars',
    title: 'I need a business idea',
    description: 'Discover practical rural business ideas tailored to your skills and budget.',
  },
];

/**
 * 3-Journey Onboarding & 6-Language setup modal connected to PUT /api/users/onboarding.
 */
function FirstTimeSetupModal() {
  const {
    showFirstTimeSetup,
    saveOnboarding,
    dismissOnboardingModal,
    profile,
    language,
    setLanguage,
    getApiErrorMessage,
    t,
  } = useCustomerData();

  const [selectedJourney, setSelectedJourney] = useState(profile.onboardingJourney || 'NeedIdea');
  const [selectedLang, setSelectedLang] = useState(language || 'en');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleLanguagePick = (code) => {
    setSelectedLang(code);
    setLanguage(code);
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      await saveOnboarding({
        onboardingJourney: selectedJourney,
        preferredLanguage: selectedLang,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save onboarding preferences.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      show={showFirstTimeSetup}
      onHide={dismissOnboardingModal}
      centered
      size="lg"
      backdrop="static"
      className="usr-setup-modal"
    >
      <Modal.Header closeButton className="usr-setup-modal__header">
        <div className="d-flex align-items-center gap-3">
          <span className="usr-setup-modal__logo">
            <img src={customerLogo} alt="Vyapaar Mitra" />
          </span>
          <div>
            <span className="usr-setup-modal__badge">{t.firstTime.badge}</span>
            <Modal.Title className="usr-setup-modal__title">{t.firstTime.title}</Modal.Title>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="usr-setup-modal__body">
        <p className="small text-muted mb-3">{t.firstTime.subtitle}</p>

        {error && (
          <Alert variant="danger" className="small">
            {error}
          </Alert>
        )}

        <Form.Group className="mb-4">
          <Form.Label className="small fw-semibold d-block">
            <i className="bi bi-compass me-1" aria-hidden="true" />
            Choose Your Starting Journey (you can change this anytime)
          </Form.Label>
          <Row className="g-2">
            {JOURNEY_OPTIONS.map((opt) => {
              const active = selectedJourney === opt.value;
              return (
                <Col key={opt.value} xs={12} md={4}>
                  <button
                    type="button"
                    onClick={() => setSelectedJourney(opt.value)}
                    className={`w-100 h-100 text-start p-3 rounded-3 border ${
                      active
                        ? 'border-primary bg-primary bg-opacity-10'
                        : 'border-secondary-subtle bg-white'
                    }`}
                  >
                    <div className="mb-2">
                      <i className={`bi ${opt.icon} fs-5 ${active ? 'text-primary' : 'text-muted'}`} />
                    </div>
                    <div className="fw-semibold small text-dark">{opt.title}</div>
                    <div className="text-muted mt-1" style={{ fontSize: '0.78rem' }}>
                      {opt.description}
                    </div>
                  </button>
                </Col>
              );
            })}
          </Row>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label className="small fw-semibold">
            <i className="bi bi-translate me-1" aria-hidden="true" />
            {t.firstTime.languageLabel}
          </Form.Label>
          <div className="usr-setup-lang-grid">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`usr-setup-lang-btn ${
                  selectedLang === lang.code ? 'usr-setup-lang-btn--active' : ''
                }`}
                onClick={() => handleLanguagePick(lang.code)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </Form.Group>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="outline-secondary" onClick={dismissOnboardingModal} disabled={saving}>
          {t.firstTime.skipForNow}
        </Button>
        <Button className="usr-btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Saving…
            </>
          ) : (
            t.firstTime.saveContinue
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default FirstTimeSetupModal;
