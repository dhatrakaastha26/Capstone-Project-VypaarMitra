import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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

/**
 * Root router for Vyapaar Mitra Customer Dashboard.
 * Each sidebar section maps to its own dedicated page inside CustomerLayout.
 */
function App() {
  return (
    <CustomerDataProvider>
      <BrowserRouter>
        <div className="usr-app-root">
          <Routes>
            <Route element={<CustomerLayout />}>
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
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </CustomerDataProvider>
  );
}

export default App;
