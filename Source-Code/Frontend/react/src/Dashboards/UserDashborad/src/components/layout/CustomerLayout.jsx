import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useCustomerData } from '../../context/CustomerDataContext';
import ConfirmModal from '../common/ConfirmModal';
import CustomerAuthScreen from '../common/CustomerAuthScreen';
import ToastNotice from '../common/ToastNotice';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './CustomerLayout.css';

/**
 * Primary Customer Dashboard layout containing collapsible Sidebar,
 * sticky Topbar, routed page content, Logout confirmation dialog, and global toast alerts.
 */
function CustomerLayout() {
  const { isSignedIn, logout, toast, dismissToast } = useCustomerData();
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
          <span>AI HyperLocal Rural Business Advisory System</span>
          <span>Entrepreneur Portal</span>
        </footer>
      </div>

      <ConfirmModal
        show={showLogoutModal}
        title="Confirm Logout"
        message="Are you sure you want to log out of the Entrepreneur Dashboard?"
        confirmLabel="Logout"
        confirmVariant="danger"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default CustomerLayout;
