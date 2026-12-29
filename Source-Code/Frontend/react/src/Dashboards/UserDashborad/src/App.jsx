import { Alert, Button, Container } from 'react-bootstrap';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { AppDataProvider } from '../../../context/AppDataContext';
import { LanguageProvider } from '../../../context/LanguageContext';
import { useAppData } from '../../../hooks/usePortalContext';
import Login from '../../../pages/Login';
import Register from '../../../pages/Register';
import ResetPassword from '../../../pages/ResetPassword';
import CustomerLayout from './components/layout/CustomerLayout';
import { CustomerDataProvider } from './context/CustomerDataContext';
import AiBusinessAdvisor from './pages/AiBusinessAdvisor';
import BusinessResources from './pages/BusinessResources';
import DashboardHome from './pages/DashboardHome';
import Feedback from './pages/Feedback';
import FinancialManagement from './pages/FinancialManagement';
import GovernmentSchemes from './pages/GovernmentSchemes';
import GrowthRecommendations from './pages/GrowthRecommendations';
import LocalMarketInsights from './pages/LocalMarketInsights';
import MyBusiness from './pages/MyBusiness';
import MyProfile from './pages/MyProfile';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import './App.css';

function WrongRoleNotice() {
  const { isAuthenticated, user, logoutUser } = useAppData();
  const navigate = useNavigate();

  // If already signed out, immediately go to Customer login screen (never stick on notice)
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role === 'customer') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSignOut = () => {
    logoutUser();
    navigate('/login', { replace: true });
  };

  return (
    <Container className="py-5">
      <Alert variant="warning" className="text-center">
        <h2 className="h5 mb-2">Customer Account Required</h2>
        <p className="small mb-3">
          You are currently signed in as an admin. Use the Admin Dashboard or sign out to log in with a customer account.
        </p>
        <Button size="sm" variant="outline-dark" onClick={handleSignOut}>
          Sign Out
        </Button>
      </Alert>
    </Container>
  );
}

/**
 * Standalone entry router for Vyapaar Mitra Customer Dashboard.
 * Shares root LanguageProvider, AppDataProvider (real JWT auth), and ProtectedRoute
 * so it works identically whether mounted inside Frontend/react or opened standalone.
 */
function App() {
  return (
    <LanguageProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDataProvider>
                    <div className="usr-app-root">
                      <CustomerLayout />
                    </div>
                  </CustomerDataProvider>
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardHome />} />
              <Route path="my-business" element={<MyBusiness />} />
              <Route path="ai-advisor" element={<AiBusinessAdvisor />} />
              <Route path="financial-management" element={<FinancialManagement />} />
              <Route path="growth-recommendations" element={<GrowthRecommendations />} />
              <Route path="government-schemes" element={<GovernmentSchemes />} />
              <Route path="local-market-insights" element={<LocalMarketInsights />} />
              <Route path="business-resources" element={<BusinessResources />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="profile" element={<MyProfile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>

            <Route path="/admin/*" element={<WrongRoleNotice />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </LanguageProvider>
  );
}

export default App;
