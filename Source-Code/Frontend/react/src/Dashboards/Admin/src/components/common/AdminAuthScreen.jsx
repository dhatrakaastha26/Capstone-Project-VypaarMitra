import { useState } from 'react';
import { Alert, Button, Form, InputGroup, Spinner } from 'react-bootstrap';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../../../api/apiClient';
import { useAppData } from '../../../../../hooks/usePortalContext';
import adminLogo from '../../assets/admin-logo.jpg';
import './AdminAuthScreen.css';

/**
 * Branded Admin Login screen connected to real backend POST /api/auth/login.
 * Strictly requires role === 'admin'; rejects customer accounts immediately.
 */
function AdminAuthScreen() {
  const { isAuthenticated, user, loginUser, logoutUser, authNotice, clearAuthNotice } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthNotice();

    if (!email.trim() || !password) {
      setError('Please enter both admin email and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await loginUser({ email: email.trim(), password, requiredRole: 'admin' });

      const rawFrom = location.state?.from;
      const dest =
        rawFrom?.pathname && rawFrom.pathname.startsWith('/admin') && rawFrom.pathname !== '/admin/login'
          ? `${rawFrom.pathname}${rawFrom.search || ''}`
          : '/admin';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(
        err?.code === 'ROLE_MISMATCH' || err?.code === 'INVALID_ROLE'
          ? err.message
          : getApiErrorMessage(err, 'Invalid admin email or password.')
      );
    } finally {
      setSubmitting(false);
    }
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
          Enter your administrator credentials to access the Vyapaar Mitra Admin Console.
        </p>

        {authNotice && !error && (
          <Alert variant="warning" className="py-2 small">
            {authNotice}
          </Alert>
        )}

        {isAuthenticated && user?.role !== 'admin' && !error && (
          <Alert variant="warning" className="py-2 small">
            You are currently signed in as a customer. Sign in with an admin account or{' '}
            <button
              type="button"
              className="btn btn-link btn-sm p-0 align-baseline"
              onClick={logoutUser}
            >
              sign out
            </button>
            .
          </Alert>
        )}

        {error && (
          <Alert variant="danger" className="py-2 small">
            <i className="bi bi-exclamation-circle-fill me-2" />
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3" controlId="adm-login-email">
            <Form.Label className="small fw-semibold">Admin Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vyapaarmitra.in"
              autoComplete="email"
              required
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="adm-login-password">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <InputGroup>
              <Form.Control
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
              <Button
                type="button"
                variant="outline-secondary"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`bi ${showPassword ? 'bi-eye' : 'bi-eye-slash'}`} />
              </Button>
            </InputGroup>
          </Form.Group>

          <Button
            type="submit"
            className="adm-btn-primary w-100 justify-content-center py-2"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <i className="bi bi-box-arrow-in-right" />
                <span>Access Admin Dashboard</span>
              </>
            )}
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default AdminAuthScreen;
