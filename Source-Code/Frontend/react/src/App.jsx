import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AppDataProvider } from './context/AppDataContext';
import { LanguageProvider } from './context/LanguageContext';

// Public Website pages
import About from './pages/About';
import Help from './pages/Help';
import Home from './pages/Home';
import LegalPage from './pages/LegalPage';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import Schemes from './pages/Schemes';

// Customer Dashboard (preserved under src/Dashboards/UserDashborad)
import CustomerLayout from './Dashboards/UserDashborad/src/components/layout/CustomerLayout';
import { CustomerDataProvider } from './Dashboards/UserDashborad/src/context/CustomerDataContext';
import AiBusinessAdvisor from './Dashboards/UserDashborad/src/pages/AiBusinessAdvisor';
import BusinessResources from './Dashboards/UserDashborad/src/pages/BusinessResources';
import DashboardHome from './Dashboards/UserDashborad/src/pages/DashboardHome';
import CustomerFeedback from './Dashboards/UserDashborad/src/pages/Feedback';
import FinancialManagement from './Dashboards/UserDashborad/src/pages/FinancialManagement';
import GovernmentSchemes from './Dashboards/UserDashborad/src/pages/GovernmentSchemes';
import GrowthRecommendations from './Dashboards/UserDashborad/src/pages/GrowthRecommendations';
import LocalMarketInsights from './Dashboards/UserDashborad/src/pages/LocalMarketInsights';
import MyBusiness from './Dashboards/UserDashborad/src/pages/MyBusiness';
import MyProfile from './Dashboards/UserDashborad/src/pages/MyProfile';
import CustomerNotifications from './Dashboards/UserDashborad/src/pages/Notifications';
import CustomerSettings from './Dashboards/UserDashborad/src/pages/Settings';
import './Dashboards/UserDashborad/src/styles/customerTheme.css';
import './Dashboards/UserDashborad/src/App.css';

// Admin Dashboard (preserved under src/Dashboards/Admin)
import AdminAuthScreen from './Dashboards/Admin/src/components/common/AdminAuthScreen';
import AdminLayout from './Dashboards/Admin/src/components/layout/AdminLayout';
import { AdminDataProvider } from './Dashboards/Admin/src/context/AdminDataContext';
import AdminSettings from './Dashboards/Admin/src/pages/AdminSettings';
import AiAdvisoryMonitoring from './Dashboards/Admin/src/pages/AiAdvisoryMonitoring';
import AnnouncementsNotifications from './Dashboards/Admin/src/pages/AnnouncementsNotifications';
import BusinessCategories from './Dashboards/Admin/src/pages/BusinessCategories';
import AdminBusinessManagement from './Dashboards/Admin/src/pages/BusinessManagement';
import DashboardOverview from './Dashboards/Admin/src/pages/DashboardOverview';
import FeedbackComplaints from './Dashboards/Admin/src/pages/FeedbackComplaints';
import KnowledgeBase from './Dashboards/Admin/src/pages/KnowledgeBase';
import ReportsAnalytics from './Dashboards/Admin/src/pages/ReportsAnalytics';
import UserManagement from './Dashboards/Admin/src/pages/UserManagement';
import './Dashboards/Admin/src/styles/adminTheme.css';
import './Dashboards/Admin/src/App.css';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return (
    <div className="vm-app-shell">
      <Navbar />
      <main className="vm-main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/**
 * Root router preserving three strictly separated interfaces:
 * 1. Public Website (/)
 * 2. Customer Dashboard (/dashboard/*, customer role only)
 * 3. Admin Dashboard (/admin/*, admin role only)
 */
function App() {
  return (
    <LanguageProvider>
      <AppDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* 1. Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/help" element={<Help />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
            </Route>

            {/* 2. Customer Dashboard (customer role only) */}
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
              <Route path="feedback" element={<CustomerFeedback />} />
              <Route path="notifications" element={<CustomerNotifications />} />
              <Route path="profile" element={<MyProfile />} />
              <Route path="settings" element={<CustomerSettings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>

            {/* 3. Admin Dashboard (branded Admin login + admin role only) */}
            <Route path="/admin/login" element={<AdminAuthScreen />} />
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
              <Route path="businesses" element={<AdminBusinessManagement />} />
              <Route path="categories" element={<BusinessCategories />} />
              <Route path="knowledge-base" element={<KnowledgeBase />} />
              <Route path="ai-monitoring" element={<AiAdvisoryMonitoring />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="notifications" element={<AnnouncementsNotifications />} />
              <Route path="announcements" element={<Navigate to="/admin/notifications" replace />} />
              <Route path="feedback" element={<FeedbackComplaints />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>

            {/* Fallback */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </LanguageProvider>
  );
}

export default App;
