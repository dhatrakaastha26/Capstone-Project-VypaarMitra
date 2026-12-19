import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import adminLogo from '../../assets/admin-logo.jpg';
import { useAdminData } from '../../context/AdminDataContext';
import './AdminAuthScreen.css';

/**
 * Frontend-only admin sign-in screen displayed after the admin logs out.
 */
function AdminAuthScreen() {
  const { adminProfile, signIn } = useAdminData();
  const [email, setEmail] = useState(adminProfile.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    signIn(email);
  };

  return (
    <div className="adm-auth-screen">
      <div className="adm-auth-card">
        <div className="adm-auth-brand">
          <span className="adm-auth-brand__mark">
            <img src={adminLogo} alt="Admin Panel Logo" className="adm-auth-brand__img" />
          </span>
          <div className="adm-auth-brand__label">Admin Panel</div>
        </div>

        <h1 className="adm-auth-title">Sign in to Admin Dashboard</h1>
        <p className="adm-auth-subtitle">
          You have been signed out. Enter your administrator credentials to continue.
        </p>

        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="adm-login-email">
            <Form.Label className="small fw-semibold">Admin Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vyapaarmitra.in"
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="adm-login-password">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </Form.Group>

          <Button type="submit" className="adm-btn-primary w-100 justify-content-center py-2">
            <i className="bi bi-box-arrow-in-right" />
            <span>Access Dashboard</span>
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default AdminAuthScreen;
