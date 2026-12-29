import { Spinner } from 'react-bootstrap';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppData } from '../hooks/usePortalContext';

/**
 * Route guard separating Public, Customer (/dashboard/*), and Admin (/admin/*) interfaces.
 * Backend authorization remains authoritative.
 */
function ProtectedRoute({ allowedRoles = [], redirectTo = '/login', children }) {
  const { isAuthenticated, isAuthLoading, user } = useAppData();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <div className="text-center">
          <Spinner animation="border" variant="primary" role="status" />
          <p className="text-muted small mt-2 mb-0">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'customer' && user?.role !== 'admin')) {
    return <Navigate to={redirectTo} state={{ from: location, authRequired: true }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallback = user?.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default ProtectedRoute;
