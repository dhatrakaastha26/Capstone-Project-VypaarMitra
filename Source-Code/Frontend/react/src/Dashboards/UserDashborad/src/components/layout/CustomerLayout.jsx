import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useCustomerData } from '../../context/CustomerDataContext';
import ConfirmModal from '../common/ConfirmModal';
import CustomerAuthScreen from '../common/CustomerAuthScreen';
import FirstTimeSetupModal from '../common/FirstTimeSetupModal';
import FloatingAiAdvisor from '../common/FloatingAiAdvisor';
import ToastNotice from '../common/ToastNotice';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './CustomerLayout.css';

/**
 * Primary Customer Dashboard layout containing collapsible Sidebar,
 * sticky Topbar, routed page content, First-Time Setup modal,
 * fixed right-hand-side AI Business Advisor, Logout dialog, and toast alerts.
 */
function CustomerLayout() {
  const { isSignedIn, logout, toast, dismissToast, t } = useCustomerData();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (!isSignedIn) {
    return <CustomerAuthScreen />;
  }

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
  };

  return (
    <div className="usr-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setShowLogoutModal(true)}
      />

      <div className={`usr-main-area ${sidebarCollapsed ? 'usr-main-area--collapsed' : ''}`}>
        <Topbar
          collapsed={sidebarCollapsed}
          onToggleDesktop={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMobile={() => setMobileMenuOpen(true)}
          onRequestLogout={() => setShowLogoutModal(true)}
        />

        <main className="usr-content">
          <Outlet />
        </main>

        <footer className="usr-footer">
          <span>{t.brand.footerLeft}</span>
          <span>{t.brand.footerRight}</span>
        </footer>
      </div>

      {/* Fixed Right-Hand-Side Sticky AI Business Advisor */}
      <FloatingAiAdvisor />

      {/* First-Time Login Setup Option Panel */}
      <FirstTimeSetupModal />

      <ConfirmModal
        show={showLogoutModal}
        title={t.auth.logoutModalTitle}
        message={t.auth.logoutModalMessage}
        confirmLabel={t.auth.confirmLogout}
        cancelLabel={t.auth.cancel}
        confirmVariant="danger"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default CustomerLayout;
