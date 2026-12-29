import { useState } from 'react';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { SUPPORTED_LANGUAGES } from '../../../../utils/languages';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './Settings.css';

function Settings() {
  const navigate = useNavigate();
  const { language, setLanguage, userApi, logout, getApiErrorMessage, showToast } = useCustomerData();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword });
      showToast('Password changed. Please sign in again with your new password.');
      logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to change password.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="usr-settings-page">
      <PageHeader
        title="Settings"
        subtitle="Manage language preferences and account security."
        icon="bi-gear-fill"
      />

      <Row className="g-3">
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Application Language</h2>
            </div>
            <div className="usr-panel-body">
              <p className="small text-muted">
                Changes are applied across the entire app and persisted to your account.
              </p>
              <div className="d-flex flex-wrap gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <Button
                    key={lang.code}
                    size="sm"
                    variant={language === lang.code ? 'primary' : 'outline-secondary'}
                    onClick={() => setLanguage(lang.code)}
                  >
                    {lang.label}
                  </Button>
                ))}
              </div>
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Change Password</h2>
            </div>
            <div className="usr-panel-body">
              <p className="small text-muted">
                Changing your password revokes all existing sessions for security and asks you to sign in again.
              </p>
              {error && <Alert variant="danger" className="small">{error}</Alert>}
              <Form onSubmit={handlePasswordChange}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Current Password</Form.Label>
                  <Form.Control type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">New Password (min 8 chars)</Form.Label>
                  <Form.Control type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
                  <Form.Control type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </Form.Group>
                <Button type="submit" className="usr-btn-primary" disabled={saving}>
                  {saving ? <Spinner animation="border" size="sm" /> : 'Update Password'}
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
