import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import customerLogo from '../../assets/customer-logo.jpg';
import { useCustomerData } from '../../context/CustomerDataContext';
import './CustomerAuthScreen.css';

/**
 * Frontend-only entrepreneur sign-in screen shown after logout.
 */
function CustomerAuthScreen() {
  const { profile, signIn } = useCustomerData();
  const [identifier, setIdentifier] = useState(profile.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your email or mobile number and password.');
      return;
    }
    setError('');
    signIn(identifier);
  };

  return (
    <div className="usr-auth-screen">
      <div className="usr-auth-card">
        <div className="usr-auth-brand">
          <span className="usr-auth-brand__mark">
            <img src={customerLogo} alt="Entrepreneur Dashboard Logo" className="usr-auth-brand__img" />
          </span>
          <div>
            <div className="usr-auth-brand__label">Entrepreneur</div>
            <div className="usr-auth-brand__sub">Customer Business Portal</div>
          </div>
        </div>

        <h1 className="usr-auth-title">Sign in to Your Dashboard</h1>
        <p className="usr-auth-subtitle">
          You have been signed out. Enter your registered details to access your dashboard.
        </p>

        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="usr-login-id">
            <Form.Label className="small fw-semibold">Email or Mobile Number</Form.Label>
            <Form.Control
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter email or mobile number"
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="usr-login-password">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </Form.Group>

          <Button type="submit" className="usr-btn-primary w-100 justify-content-center py-2">
            <i className="bi bi-box-arrow-in-right" />
            <span>Access Dashboard</span>
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default CustomerAuthScreen;
