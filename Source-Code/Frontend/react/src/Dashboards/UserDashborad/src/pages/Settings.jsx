import { useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './Settings.css';

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
];

/**
 * Settings page: language preferences, notification channels, and account security controls.
 */
function Settings() {
  const { settings, updateSettings, showToast } = useCustomerData();
  const [formState, setFormState] = useState(settings);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });

  const handleSavePrefs = (e) => {
    e.preventDefault();
    updateSettings(formState);
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (!passwordForm.current || !passwordForm.next) {
      showToast('Please enter your current and new password.', 'warning');
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      showToast('New password and confirmation do not match.', 'danger');
      return;
    }
    setPasswordForm({ current: '', next: '', confirm: '' });
    showToast('Account password updated.', 'success');
  };

  return (
    <div className="usr-settings-page">
      <PageHeader
        title="Settings"
        subtitle="Configure your preferred dashboard language, alert channels, and account security."
        icon="bi-gear-fill"
      />

      <Row className="g-3">
        {/* Language & Alert Preferences */}
        <Col xs={12} lg={7}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-sliders" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Language & Notification Preferences</h2>
                  <p className="usr-panel-subtitle">Choose how the platform communicates with you</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handleSavePrefs}>
                <Form.Group className="mb-3" controlId="set-language">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-translate me-1" aria-hidden="true" />
                    Preferred Language
                  </Form.Label>
                  <Form.Select
                    value={formState.language}
                    onChange={(e) => setFormState((p) => ({ ...p, language: e.target.value }))}
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-4" controlId="set-currency">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-currency-rupee me-1" aria-hidden="true" />
                    Currency Display
                  </Form.Label>
                  <Form.Control type="text" value={formState.currency} disabled />
                </Form.Group>

                <div className="usr-settings-toggles">
                  <Form.Check
                    type="switch"
                    id="set-sms"
                    label="Receive SMS alerts for verification and payment updates"
                    checked={formState.smsAlerts}
                    onChange={(e) => setFormState((p) => ({ ...p, smsAlerts: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-whatsapp"
                    label="Receive weekly WhatsApp business summary"
                    checked={formState.whatsappDigest}
                    onChange={(e) => setFormState((p) => ({ ...p, whatsappDigest: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-schemes"
                    label="Notify me before government scheme deadlines"
                    checked={formState.schemeDeadlines}
                    onChange={(e) => setFormState((p) => ({ ...p, schemeDeadlines: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-ai"
                    label="Enable weekly AI Business Advisor profit insights"
                    checked={formState.aiWeeklySummary}
                    onChange={(e) => setFormState((p) => ({ ...p, aiWeeklySummary: e.target.checked }))}
                  />
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <Button type="submit" className="usr-btn-primary">
                    <i className="bi bi-check2-circle" aria-hidden="true" />
                    <span>Save Preferences</span>
                  </Button>
                </div>
              </Form>
            </div>
          </section>
        </Col>

        {/* Security Settings */}
        <Col xs={12} lg={5}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-shield-lock-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Account Security</h2>
                  <p className="usr-panel-subtitle">Update your login password</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handlePasswordSave}>
                <Form.Group className="mb-3" controlId="set-curr-pass">
                  <Form.Label className="small fw-semibold">Current Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="set-new-pass">
                  <Form.Label className="small fw-semibold">New Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={passwordForm.next}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, next: e.target.value }))}
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="set-conf-pass">
                  <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))}
                  />
                </Form.Group>

                <Button type="submit" className="usr-btn-outline w-100">
                  <i className="bi bi-shield-lock-fill" aria-hidden="true" />
                  <span>Update Password</span>
                </Button>
              </Form>
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default Settings;
