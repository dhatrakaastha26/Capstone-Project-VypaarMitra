import { useState } from 'react';
import { Alert, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi, getApiErrorMessage } from '../api/apiClient';
import BrandLogo from '../components/BrandLogo';
import './Login.css';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialToken = searchParams.get('token') || '';

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Password reset token is missing. Please use the link from your email.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({ token: token.trim(), newPassword });
      setSuccessMsg(res?.message || 'Password reset successful! You can now sign in.');
      setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="vm-auth vm-section-light">
      <Container>
        <Row className="justify-content-center">
          <Col md={7} lg={5}>
            <div className="bg-white rounded-4 shadow-sm p-4 p-sm-5 border">
              <div className="mb-3">
                <BrandLogo variant="dark" size="md" />
              </div>
              <h1 className="h4 mb-1">Reset Your Password</h1>
              <p className="text-muted small mb-4">
                Enter your reset token (if not pre-filled) and choose a new password of at least 8 characters.
              </p>

              {error && (
                <Alert variant="danger" className="small">
                  <i className="bi bi-exclamation-circle-fill me-2" />
                  {error}
                </Alert>
              )}

              {successMsg ? (
                <Alert variant="success" className="small mb-0">
                  <i className="bi bi-check-circle-fill me-2" />
                  {successMsg}
                  <div className="mt-3">
                    <Link to="/login" className="btn btn-vm-primary btn-sm">
                      Go to Sign In
                    </Link>
                  </div>
                </Alert>
              ) : (
                <Form onSubmit={handleSubmit} noValidate>
                  {!initialToken && (
                    <Form.Group className="mb-3" controlId="reset-token">
                      <Form.Label className="fw-semibold small">Reset Token</Form.Label>
                      <Form.Control
                        type="text"
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="Paste token from email link"
                        required
                      />
                    </Form.Group>
                  )}

                  <Form.Group className="mb-3" controlId="reset-new-password">
                    <Form.Label className="fw-semibold small">New Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="reset-confirm-password">
                    <Form.Label className="fw-semibold small">Confirm Password</Form.Label>
                    <Form.Control
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                    />
                  </Form.Group>

                  <div className="d-grid">
                    <Button type="submit" className="btn-vm-primary" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Updating Password…
                        </>
                      ) : (
                        'Reset Password'
                      )}
                    </Button>
                  </div>
                </Form>
              )}

              <p className="text-center small text-muted mt-4 mb-0">
                <Link to="/login" className="vm-auth__link">
                  Back to Sign In
                </Link>
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

export default ResetPassword;
