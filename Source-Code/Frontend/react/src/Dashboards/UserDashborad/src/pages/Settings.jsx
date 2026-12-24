import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, InputGroup, Row } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import { DASHBOARD_LANGUAGES } from '../data/dashboardTranslations';
import { requestPasswordOtp, verifyOtpAndResetPassword } from '../services/otpService';
import './Settings.css';

function maskEmail(email) {
  if (!email || !email.includes('@')) return email;
  const [user, domain] = email.split('@');
  const prefix = user.slice(0, Math.min(2, user.length));
  return `${prefix}${'*'.repeat(Math.max(2, user.length - 2))}@${domain}`;
}

function maskPhone(phone) {
  if (!phone) return '';
  const clean = phone.trim();
  if (clean.length <= 4) return clean;
  return `${'*'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

/**
 * Settings page: live multi-language selector, notification preferences,
 * and Email OTP / SMS OTP password update via backend delivery service.
 */
function Settings() {
  const {
    profile,
    business,
    settings,
    setLanguage,
    updateSettings,
    verifyRegisteredContact,
    updateAccountPassword,
    showToast,
    t,
  } = useCustomerData();

  const [formState, setFormState] = useState(settings);

  // OTP Password Update State
  const [otpChannel, setOtpChannel] = useState('email'); // 'email' | 'sms'
  const [quickContactValue, setQuickContactValue] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [otpInput, setOtpInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);

  const registeredEmail = (profile.email || business.email || '').trim();
  const registeredPhone = (profile.phone || business.phone || '').trim();

  const isEmailVerified = Boolean(registeredEmail) && Boolean(profile.emailVerified);
  const isPhoneVerified = Boolean(registeredPhone) && Boolean(profile.phoneVerified);
  const activeChannelVerified = otpChannel === 'email' ? isEmailVerified : isPhoneVerified;
  const rawActiveDestination = otpChannel === 'email' ? registeredEmail : registeredPhone;
  const activeContactDisplay = rawActiveDestination
    ? otpChannel === 'email'
      ? maskEmail(rawActiveDestination)
      : maskPhone(rawActiveDestination)
    : t.settings.notRegistered;

  useEffect(() => {
    if (resendTimer <= 0) return undefined;
    const id = setTimeout(() => setResendTimer((sec) => sec - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  const handleLanguageChange = (langCode) => {
    setFormState((prev) => ({ ...prev, language: langCode }));
    setLanguage(langCode);
  };

  const handleSavePrefs = (e) => {
    e.preventDefault();
    updateSettings(formState);
  };

  const handleChannelSwitch = (channel) => {
    setOtpChannel(channel);
    setOtpSent(false);
    setOtpError('');
    setOtpInput('');
    setResendTimer(0);
    setQuickContactValue(channel === 'email' ? registeredEmail : registeredPhone);
  };

  const handleVerifyContact = () => {
    const val = quickContactValue.trim() || rawActiveDestination;
    if (!val) {
      showToast('Please enter a valid email or mobile number first.', 'warning');
      return;
    }
    if (otpChannel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      showToast('Please enter a valid email address.', 'warning');
      return;
    }
    if (otpChannel === 'sms' && val.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid 10-digit mobile number.', 'warning');
      return;
    }
    setOtpError('');
    verifyRegisteredContact({ channel: otpChannel, value: val });
  };

  const handleSendOtp = async () => {
    if (!activeChannelVerified || !rawActiveDestination) {
      setOtpError('Please verify your registered email or mobile number first.');
      return;
    }

    setSendingOtp(true);
    setOtpError('');
    try {
      await requestPasswordOtp({
        channel: otpChannel,
        destination: rawActiveDestination,
      });
      setOtpSent(true);
      setResendTimer(30);
    } catch {
      setOtpSent(false);
      setOtpError(
        otpChannel === 'email'
          ? `Email OTP service is not connected yet. Connect /api/auth/send-otp to deliver the OTP directly to ${activeContactDisplay}.`
          : `SMS OTP service is not connected yet. Connect /api/auth/send-otp to deliver the OTP directly to ${activeContactDisplay}.`
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!otpSent) {
      setOtpError('Please send the OTP to your verified email or mobile first.');
      return;
    }
    if (otpInput.trim().length !== 6) {
      setOtpError('Please enter the 6-digit OTP received on your email or phone.');
      return;
    }
    if (newPassword.length < 6) {
      setOtpError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setOtpError('New password and confirmation do not match.');
      return;
    }

    setVerifyingOtp(true);
    setOtpError('');
    try {
      await verifyOtpAndResetPassword({
        channel: otpChannel,
        destination: rawActiveDestination,
        otp: otpInput.trim(),
        newPassword,
      });
      updateAccountPassword(newPassword);
      setOtpSent(false);
      setOtpInput('');
      setNewPassword('');
      setConfirmPassword('');
      setResendTimer(0);
    } catch (err) {
      setOtpError(err?.message || 'OTP verification failed. Please check the code and try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="usr-settings-page">
      <PageHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        icon="bi-gear-fill"
      />

      <Row className="g-3">
        {/* Language & Alert Preferences */}
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-sliders" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.settings.langPanelTitle}</h2>
                  <p className="usr-panel-subtitle">{t.settings.langPanelSub}</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handleSavePrefs}>
                <Form.Group className="mb-3" controlId="set-language">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-translate me-1" aria-hidden="true" />
                    {t.settings.preferredLanguage}
                  </Form.Label>
                  <Form.Select
                    value={settings.language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                  >
                    {DASHBOARD_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-4" controlId="set-currency">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-currency-rupee me-1" aria-hidden="true" />
                    {t.settings.currencyDisplay}
                  </Form.Label>
                  <Form.Control type="text" value={formState.currency} disabled />
                </Form.Group>

                <div className="usr-settings-toggles">
                  <Form.Check
                    type="switch"
                    id="set-sms"
                    label={t.settings.smsAlerts}
                    checked={formState.smsAlerts}
                    onChange={(e) => setFormState((p) => ({ ...p, smsAlerts: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-whatsapp"
                    label={t.settings.whatsappDigest}
                    checked={formState.whatsappDigest}
                    onChange={(e) => setFormState((p) => ({ ...p, whatsappDigest: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-schemes"
                    label={t.settings.schemeDeadlines}
                    checked={formState.schemeDeadlines}
                    onChange={(e) => setFormState((p) => ({ ...p, schemeDeadlines: e.target.checked }))}
                  />
                  <Form.Check
                    type="switch"
                    id="set-ai"
                    label={t.settings.aiSummary}
                    checked={formState.aiWeeklySummary}
                    onChange={(e) => setFormState((p) => ({ ...p, aiWeeklySummary: e.target.checked }))}
                  />
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <Button type="submit" className="usr-btn-primary">
                    <i className="bi bi-check2-circle" aria-hidden="true" />
                    <span>{t.settings.savePrefs}</span>
                  </Button>
                </div>
              </Form>
            </div>
          </section>
        </Col>

        {/* Account Security: Email OTP & SMS OTP Password Update */}
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-shield-lock-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.settings.securityTitle}</h2>
                  <p className="usr-panel-subtitle">{t.settings.securitySub}</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              {/* Channel Switcher */}
              <div className="mb-3">
                <Form.Label className="small fw-semibold">{t.settings.otpMethodLabel}</Form.Label>
                <div className="usr-otp-tabs">
                  <button
                    type="button"
                    className={`usr-otp-tab ${otpChannel === 'email' ? 'usr-otp-tab--active' : ''}`}
                    onClick={() => handleChannelSwitch('email')}
                  >
                    <i className="bi bi-envelope-check-fill" aria-hidden="true" />
                    <span>{t.settings.emailOtpTab}</span>
                  </button>
                  <button
                    type="button"
                    className={`usr-otp-tab ${otpChannel === 'sms' ? 'usr-otp-tab--active' : ''}`}
                    onClick={() => handleChannelSwitch('sms')}
                  >
                    <i className="bi bi-phone-fill" aria-hidden="true" />
                    <span>{t.settings.smsOtpTab}</span>
                  </button>
                </div>
              </div>

              {/* Verified Business Contact Box */}
              <div className="usr-otp-contact-box mb-3">
                <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                  <div>
                    <div className="small text-muted fw-semibold">
                      {otpChannel === 'email'
                        ? t.settings.registeredEmailLabel
                        : t.settings.registeredPhoneLabel}
                    </div>
                    <div className="fw-bold text-dark mt-1">{activeContactDisplay}</div>
                  </div>
                  <StatusBadge
                    status={activeChannelVerified ? t.profile.verifiedBadge : t.profile.unverifiedBadge}
                    tone={activeChannelVerified ? 'success' : 'warning'}
                  />
                </div>

                {!activeChannelVerified && (
                  <div className="mt-3 pt-2 border-top">
                    <div className="small text-muted mb-2">{t.settings.verifyContactPrompt}</div>
                    <InputGroup size="sm">
                      <Form.Control
                        type={otpChannel === 'email' ? 'email' : 'text'}
                        placeholder={
                          otpChannel === 'email'
                            ? t.firstTime.verifiedEmailPlaceholder
                            : t.firstTime.verifiedPhonePlaceholder
                        }
                        value={quickContactValue}
                        onChange={(e) => setQuickContactValue(e.target.value)}
                      />
                      <Button className="usr-btn-primary" onClick={handleVerifyContact}>
                        <i className="bi bi-patch-check-fill" />
                        <span>{t.settings.verifyNowBtn}</span>
                      </Button>
                    </InputGroup>
                  </div>
                )}

                {activeChannelVerified && (
                  <div className="mt-3">
                    <Button
                      type="button"
                      size="sm"
                      className="usr-btn-gold"
                      disabled={resendTimer > 0 || sendingOtp}
                      onClick={handleSendOtp}
                    >
                      <i className="bi bi-send-check-fill" aria-hidden="true" />
                      <span>
                        {sendingOtp
                          ? 'Sending...'
                          : otpSent
                          ? resendTimer > 0
                            ? `${t.settings.resendOtp} (${resendTimer}s)`
                            : t.settings.resendOtp
                          : t.settings.sendOtp}
                      </span>
                    </Button>
                  </div>
                )}
              </div>

              {otpError && (
                <Alert variant="warning" className="py-2 px-3 small mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-1" aria-hidden="true" />
                  {otpError}
                </Alert>
              )}

              {otpSent && !otpError && (
                <Alert variant="success" className="py-2 px-3 small mb-3">
                  <i className="bi bi-check-circle-fill me-1" aria-hidden="true" />
                  OTP sent to <strong>{activeContactDisplay}</strong>. Please check your{' '}
                  {otpChannel === 'email' ? 'email inbox' : 'phone SMS'} and enter the 6-digit code below.
                </Alert>
              )}

              <Form onSubmit={handleOtpPasswordSubmit}>
                <Form.Group className="mb-3" controlId="set-otp-code">
                  <Form.Label className="small fw-semibold">{t.settings.enterOtpLabel}</Form.Label>
                  <Form.Control
                    type="text"
                    maxLength={6}
                    placeholder={t.settings.enterOtpPlaceholder}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    disabled={!otpSent}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="set-new-pass">
                  <Form.Label className="small fw-semibold">{t.settings.newPasswordLabel}</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type={showNewPass ? 'text' : 'password'}
                      placeholder={t.settings.newPasswordPlaceholder}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={!otpSent}
                    />
                    <Button
                      type="button"
                      variant="outline-secondary"
                      onClick={() => setShowNewPass((p) => !p)}
                      aria-label="Toggle password visibility"
                    >
                      <i className={`bi ${showNewPass ? 'bi-eye-slash' : 'bi-eye'}`} />
                    </Button>
                  </InputGroup>
                </Form.Group>

                <Form.Group className="mb-4" controlId="set-conf-pass">
                  <Form.Label className="small fw-semibold">{t.settings.confirmPasswordLabel}</Form.Label>
                  <Form.Control
                    type={showNewPass ? 'text' : 'password'}
                    placeholder={t.settings.confirmPasswordPlaceholder}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={!otpSent}
                  />
                </Form.Group>

                <Button
                  type="submit"
                  className="usr-btn-primary w-100"
                  disabled={!otpSent || !activeChannelVerified || verifyingOtp}
                >
                  <i className="bi bi-shield-check" aria-hidden="true" />
                  <span>{verifyingOtp ? 'Verifying...' : t.settings.updatePasswordBtn}</span>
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
