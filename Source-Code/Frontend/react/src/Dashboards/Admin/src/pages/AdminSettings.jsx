import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Row } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './AdminSettings.css';

/**
 * Admin Settings page covering Admin Profile, Change Password, and Account Settings.
 */
function AdminSettings() {
  const { adminProfile, adminSettings, updateAdminProfile, updateAdminSettings, showToast } =
    useAdminData();

  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'profile');

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state?.tab]);

  // Profile state
  const [profileForm, setProfileForm] = useState({
    name: adminProfile.name,
    email: adminProfile.email,
    phone: adminProfile.phone,
    designation: adminProfile.designation,
    jurisdiction: adminProfile.jurisdiction,
  });

  // Password state
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  // Account settings state
  const [settingsForm, setSettingsForm] = useState(adminSettings);

  useEffect(() => {
    setProfileForm({
      name: adminProfile.name,
      email: adminProfile.email,
      phone: adminProfile.phone,
      designation: adminProfile.designation,
      jurisdiction: adminProfile.jurisdiction,
    });
  }, [adminProfile]);

  useEffect(() => {
    setSettingsForm(adminSettings);
  }, [adminSettings]);

  const displayName = adminProfile.name?.trim() || 'Administrator';
  const initials = profileForm.name?.trim()
    ? profileForm.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) return;
    updateAdminProfile(profileForm);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwdSuccess('');
    if (!pwdForm.currentPassword || !pwdForm.newPassword || !pwdForm.confirmPassword) {
      setPwdError('All password fields are required.');
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      setPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError('New password and confirmation do not match.');
      return;
    }
    setPwdError('');
    setPwdSuccess('Password updated successfully.');
    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    showToast('Password updated successfully.');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateAdminSettings(settingsForm);
  };

  return (
    <div>
      <PageHeader
        title="Admin Settings"
        subtitle="Manage administrator profile details, account password, and platform preferences."
      />

      <Row className="g-4">
        {/* Settings Side Tabs */}
        <Col xs={12} lg={3}>
          <div className="adm-panel p-2">
            <div className="adm-settings-nav">
              <button
                type="button"
                className={`adm-settings-tab ${activeTab === 'profile' ? 'adm-settings-tab--active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <i className="bi bi-person-circle" />
                <span>Admin Profile</span>
              </button>
              <button
                type="button"
                className={`adm-settings-tab ${activeTab === 'password' ? 'adm-settings-tab--active' : ''}`}
                onClick={() => setActiveTab('password')}
              >
                <i className="bi bi-shield-lock" />
                <span>Change Password</span>
              </button>
              <button
                type="button"
                className={`adm-settings-tab ${activeTab === 'account' ? 'adm-settings-tab--active' : ''}`}
                onClick={() => setActiveTab('account')}
              >
                <i className="bi bi-sliders" />
                <span>Account Settings</span>
              </button>
            </div>
          </div>
        </Col>

        {/* Active Panel */}
        <Col xs={12} lg={9}>
          {activeTab === 'profile' && (
            <section className="adm-panel">
              <div className="adm-panel-header">
                <div>
                  <h2 className="adm-panel-title">Admin Profile</h2>
                  <p className="adm-panel-subtitle">Update your contact information and assigned jurisdiction</p>
                </div>
              </div>
              <div className="adm-panel-body">
                <div className="d-flex align-items-center gap-3 pb-4 mb-4 border-bottom">
                  <span className="adm-avatar adm-avatar-gold" style={{ width: 58, height: 58, fontSize: '1.2rem' }}>
                    {initials}
                  </span>
                  <div>
                    <div className="fw-bold text-dark">{displayName}</div>
                    <div className="small text-muted">
                      {adminProfile.role} · Last login: {adminProfile.lastLogin || '—'}
                    </div>
                  </div>
                </div>

                <Form onSubmit={handleSaveProfile}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Group controlId="prof-name">
                        <Form.Label className="small fw-semibold">Full Name</Form.Label>
                        <Form.Control
                          value={profileForm.name}
                          onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="prof-email">
                        <Form.Label className="small fw-semibold">Email Address</Form.Label>
                        <Form.Control
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="prof-phone">
                        <Form.Label className="small fw-semibold">Phone Number</Form.Label>
                        <Form.Control
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="prof-designation">
                        <Form.Label className="small fw-semibold">Designation</Form.Label>
                        <Form.Control
                          value={profileForm.designation}
                          onChange={(e) =>
                            setProfileForm((prev) => ({ ...prev, designation: e.target.value }))
                          }
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={12}>
                      <Form.Group controlId="prof-jurisdiction">
                        <Form.Label className="small fw-semibold">Assigned Region / Jurisdiction</Form.Label>
                        <Form.Control
                          value={profileForm.jurisdiction}
                          onChange={(e) =>
                            setProfileForm((prev) => ({ ...prev, jurisdiction: e.target.value }))
                          }
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="mt-4 d-flex justify-content-end">
                    <Button type="submit" className="adm-btn-primary">
                      Save Profile
                    </Button>
                  </div>
                </Form>
              </div>
            </section>
          )}

          {activeTab === 'password' && (
            <section className="adm-panel">
              <div className="adm-panel-header">
                <div>
                  <h2 className="adm-panel-title">Change Password</h2>
                  <p className="adm-panel-subtitle">Use at least 8 characters with a mix of letters and numbers</p>
                </div>
              </div>
              <div className="adm-panel-body">
                {pwdError && <Alert variant="danger" className="py-2 small">{pwdError}</Alert>}
                {pwdSuccess && <Alert variant="success" className="py-2 small">{pwdSuccess}</Alert>}

                <Form onSubmit={handleChangePassword} style={{ maxWidth: 460 }}>
                  <Form.Group className="mb-3" controlId="pwd-current">
                    <Form.Label className="small fw-semibold">Current Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={pwdForm.currentPassword}
                      onChange={(e) => setPwdForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                      placeholder="Enter current password"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="pwd-new">
                    <Form.Label className="small fw-semibold">New Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={pwdForm.newPassword}
                      onChange={(e) => setPwdForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="Minimum 8 characters"
                    />
                  </Form.Group>
                  <Form.Group className="mb-4" controlId="pwd-confirm">
                    <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Re-enter new password"
                    />
                  </Form.Group>

                  <Button type="submit" className="adm-btn-primary">
                    Update Password
                  </Button>
                </Form>
              </div>
            </section>
          )}

          {activeTab === 'account' && (
            <section className="adm-panel">
              <div className="adm-panel-header">
                <div>
                  <h2 className="adm-panel-title">Account Settings</h2>
                  <p className="adm-panel-subtitle">Configure notification delivery, alerts, and security defaults</p>
                </div>
              </div>
              <div className="adm-panel-body">
                <Form onSubmit={handleSaveSettings}>
                  <div className="adm-setting-row">
                    <div>
                      <div className="fw-semibold small text-dark">Email Notifications</div>
                      <div className="small text-muted">Receive system alerts and admin summaries by email.</div>
                    </div>
                    <Form.Check
                      type="switch"
                      id="set-email"
                      checked={settingsForm.emailNotifications}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, emailNotifications: e.target.checked }))
                      }
                    />
                  </div>

                  <div className="adm-setting-row">
                    <div>
                      <div className="fw-semibold small text-dark">Verification Queue Alerts</div>
                      <div className="small text-muted">Notify when new businesses await KYC approval.</div>
                    </div>
                    <Form.Check
                      type="switch"
                      id="set-verif"
                      checked={settingsForm.verificationAlerts}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, verificationAlerts: e.target.checked }))
                      }
                    />
                  </div>

                  <div className="adm-setting-row">
                    <div>
                      <div className="fw-semibold small text-dark">AI Failure Monitoring Alerts</div>
                      <div className="small text-muted">Highlight chatbot timeouts and parse errors immediately.</div>
                    </div>
                    <Form.Check
                      type="switch"
                      id="set-ai-fail"
                      checked={settingsForm.aiFailureAlerts}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, aiFailureAlerts: e.target.checked }))
                      }
                    />
                  </div>

                  <div className="adm-setting-row">
                    <div>
                      <div className="fw-semibold small text-dark">Auto-Flag Reported AI Responses</div>
                      <div className="small text-muted">Place user-reported answers directly into review queue.</div>
                    </div>
                    <Form.Check
                      type="switch"
                      id="set-auto-flag"
                      checked={settingsForm.autoFlagAiResponses}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, autoFlagAiResponses: e.target.checked }))
                      }
                    />
                  </div>

                  <div className="adm-setting-row">
                    <div>
                      <div className="fw-semibold small text-dark">Two-Factor Authentication (2FA)</div>
                      <div className="small text-muted">Require OTP verification for admin sign-in.</div>
                    </div>
                    <Form.Check
                      type="switch"
                      id="set-2fa"
                      checked={settingsForm.twoFactorAuth}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, twoFactorAuth: e.target.checked }))
                      }
                    />
                  </div>

                  <Row className="g-3 mt-2 pt-3 border-top">
                    <Col sm={6} md={4}>
                      <Form.Group controlId="set-timeout">
                        <Form.Label className="small fw-semibold">Session Timeout</Form.Label>
                        <Form.Select
                          value={settingsForm.sessionTimeoutMinutes}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              sessionTimeoutMinutes: e.target.value,
                            }))
                          }
                        >
                          <option value="15">15 minutes</option>
                          <option value="30">30 minutes</option>
                          <option value="60">60 minutes</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col sm={6} md={4}>
                      <Form.Group controlId="set-lang">
                        <Form.Label className="small fw-semibold">Console Language</Form.Label>
                        <Form.Select
                          value={settingsForm.defaultLanguage}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({ ...prev, defaultLanguage: e.target.value }))
                          }
                        >
                          <option>English</option>
                          <option>Hindi</option>
                          <option>Marathi</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="mt-4 d-flex justify-content-end">
                    <Button type="submit" className="adm-btn-primary">
                      Save Account Settings
                    </Button>
                  </div>
                </Form>
              </div>
            </section>
          )}
        </Col>
      </Row>
    </div>
  );
}

export default AdminSettings;
