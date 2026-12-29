import { Alert, Button, Container } from 'react-bootstrap';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { AppDataProvider } from '../../../context/AppDataContext';
import { LanguageProvider } from '../../../context/LanguageContext';
import { useAppData } from '../../../hooks/usePortalContext';
import ResetPassword from '../../../pages/ResetPassword';
import AdminAuthScreen from './components/common/AdminAuthScreen';
import AdminLayout from './components/layout/AdminLayout';
import { AdminDataProvider } from './context/AdminDataContext';
import AdminSettings from './pages/AdminSettings';
import AiAdvisoryMonitoring from './pages/AiAdvisoryMonitoring';
import AnnouncementsNotifications from './pages/AnnouncementsNotifications';
import BusinessCategories from './pages/BusinessCategories';
import BusinessManagement from './pages/BusinessManagement';
import DashboardOverview from './pages/DashboardOverview';
import FeedbackComplaints from './pages/FeedbackComplaints';
import ReportsAnalytics from './pages/ReportsAnalytics';
import UserManagement from './pages/UserManagement';
import './App.css';

function WrongRoleNotice() {
  const { isAuthenticated, user, logoutUser } = useAppData();
  const navigate = useNavigate();

  // If already signed out, immediately go to Admin login screen (never stick on notice)
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSignOut = () => {
    logoutUser();
    navigate('/admin/login', { replace: true });
  };

  return (
    <Container className="py-5">
      <Alert variant="warning" className="text-center">
        <h2 className="h5 mb-2">Admin Permission Required</h2>
        <p className="small mb-3">
          You are currently signed in with a customer account. Sign out to log in with an administrator account.
        </p>
        <Button size="sm" variant="outline-dark" onClick={handleSignOut}>
          Sign Out
        </Button>
      </Alert>
    </Container>
  );
}

/**
 * Standalone entry router for Vyapaar Mitra Admin Dashboard.
 * Uses the branded AdminAuthScreen (/admin/login) connected to real backend auth.
 */
function App() {
  return (
    <LanguageProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminAuthScreen />} />
            <Route path="/login" element={<Navigate to="/admin/login" replace />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login">
                  <AdminDataProvider>
                    <div className="adm-app-root">
                      <AdminLayout />
                    </div>
                  </AdminDataProvider>
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardOverview />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="businesses" element={<BusinessManagement />} />
              <Route path="categories" element={<BusinessCategories />} />
              <Route path="ai-monitoring" element={<AiAdvisoryMonitoring />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="notifications" element={<AnnouncementsNotifications />} />
              <Route path="announcements" element={<Navigate to="/admin/notifications" replace />} />
              <Route path="feedback" element={<FeedbackComplaints />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>

            <Route path="/dashboard/*" element={<WrongRoleNotice />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </LanguageProvider>
  );
}

export default App;
