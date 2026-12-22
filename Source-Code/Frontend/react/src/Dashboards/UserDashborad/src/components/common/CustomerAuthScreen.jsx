import { useState } from 'react';
import { Alert, Button, Form, InputGroup } from 'react-bootstrap';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './CustomerAuthScreen.css';

/**
 * Frontend-only entrepreneur sign-in screen shown after logout.
 */
function CustomerAuthScreen() {
  const { profile, signIn, t } = useCustomerData();
  const [identifier, setIdentifier] = useState(profile.email || profile.phone || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError(t.auth.emptyCredentialsError);
      return;
    }
    const ok = signIn(identifier, password);
    if (!ok) {
      setError(t.auth.invalidPasswordError);
      return;
    }
    setError('');
  };

  return (
    <div className="usr-auth-screen">
      <div className="usr-auth-card">
        <div className="usr-auth-brand">
          <span className="usr-auth-brand__mark">
            <img src={customerLogo} alt="Entrepreneur Dashboard Logo" className="usr-auth-brand__img" />
          </span>
          <div>
            <div className="usr-auth-brand__label">{t.brand.entrepreneur}</div>
            <div className="usr-auth-brand__sub">{t.brand.portalSubtitle}</div>
          </div>
        </div>

        <h1 className="usr-auth-title">{t.auth.signInTitle}</h1>
        <p className="usr-auth-subtitle">{t.auth.signInSubtitle}</p>

        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="usr-login-id">
            <Form.Label className="small fw-semibold">{t.auth.emailOrPhoneLabel}</Form.Label>
            <Form.Control
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t.auth.emailOrPhonePlaceholder}
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="usr-login-password">
            <Form.Label className="small fw-semibold">{t.auth.passwordLabel}</Form.Label>
            <InputGroup>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
              />
              <Button
                type="button"
                variant="outline-secondary"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
              </Button>
            </InputGroup>
          </Form.Group>

          <Button type="submit" className="usr-btn-primary w-100 justify-content-center py-2">
            <i className="bi bi-box-arrow-in-right" />
            <span>{t.auth.accessDashboardBtn}</span>
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default CustomerAuthScreen;
