import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/layout/AdminLayout';
import { AdminDataProvider } from './context/AdminDataContext';
import AdminSettings from './pages/AdminSettings';
import AiAdvisoryMonitoring from './pages/AiAdvisoryMonitoring';
import AnnouncementsNotifications from './pages/AnnouncementsNotifications';
import BusinessCategories from './pages/BusinessCategories';
import BusinessManagement from './pages/BusinessManagement';
import BusinessVerification from './pages/BusinessVerification';
import DashboardOverview from './pages/DashboardOverview';
import FeedbackComplaints from './pages/FeedbackComplaints';
import ReportsAnalytics from './pages/ReportsAnalytics';
import UserManagement from './pages/UserManagement';
import './App.css';

/**
 * Root router for Vyapaar Mitra Admin Dashboard.
 * Every sidebar section maps to its own dedicated page component inside AdminLayout.
 */
function App() {
  return (
    <AdminDataProvider>
      <BrowserRouter>
        <div className="adm-app-root">
          <Routes>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="businesses" element={<BusinessManagement />} />
              <Route path="verification" element={<BusinessVerification />} />
              <Route path="categories" element={<BusinessCategories />} />
              <Route path="ai-monitoring" element={<AiAdvisoryMonitoring />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="announcements" element={<AnnouncementsNotifications />} />
              <Route path="feedback" element={<FeedbackComplaints />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </AdminDataProvider>
  );
}

export default App;
