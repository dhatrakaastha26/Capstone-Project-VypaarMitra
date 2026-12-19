import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAdminData } from '../../context/AdminDataContext';
import AdminAuthScreen from '../common/AdminAuthScreen';
import ConfirmModal from '../common/ConfirmModal';
import ToastNotice from '../common/ToastNotice';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './AdminLayout.css';

/**
 * Primary dashboard shell containing collapsible Sidebar, sticky Topbar,
 * routed page Outlet, Logout confirmation dialog, and global toast alerts.
 */
function AdminLayout() {
  const { isSignedIn, logout, toast, dismissToast } = useAdminData();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  if (!isSignedIn) {
    return <AdminAuthScreen />;
  }

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
  };

  return (
    <div className="adm-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onRequestLogout={() => setShowLogoutModal(true)}
      />

      <div className={`adm-main-area ${sidebarCollapsed ? 'adm-main-area--collapsed' : ''}`}>
        <Topbar
          collapsed={sidebarCollapsed}
          onToggleDesktop={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMobile={() => setMobileMenuOpen(true)}
          onRequestLogout={() => setShowLogoutModal(true)}
        />

        <main className="adm-content">
          <Outlet />
        </main>

        <footer className="adm-footer adm-no-print">
          <span>Vyapaar Mitra — AI HyperLocal Rural Business Advisory System</span>
          <span>Admin Console</span>
        </footer>
      </div>

      <ConfirmModal
        show={showLogoutModal}
        title="Confirm Logout"
        message="Are you sure you want to log out of the Vyapaar Mitra Admin Dashboard?"
        confirmLabel="Logout"
        confirmVariant="danger"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default AdminLayout;
