import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AUTH_CLEARED_EVENT,
  adminApi,
  getApiErrorMessage,
  notificationApi,
  schemeApi,
  userApi,
} from '../../../../api/apiClient';
import { useAppData, useLanguage } from '../../../../hooks/usePortalContext';
import { toApiLanguage, toLangCode } from '../../../../utils/languages';

const AdminDataContext = createContext(null);

/**
 * Live backend-backed state provider for the Admin Dashboard.
 * Communicates strictly with admin-authorized endpoints (/api/admin/*, /api/schemes writes,
 * /api/notifications, /api/users/profile & /change-password).
 * Zero mock stats or fake records.
 */
export function AdminDataProvider({ children }) {
  const { user, isAuthenticated, logoutUser, updateUserLocal } = useAppData();
  const { language, apiLanguage, setLanguage: setRootLanguage } = useLanguage();

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  const [users, setUsers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);

  const [businesses, setBusinesses] = useState([]);
  const [totalBusinessesCount, setTotalBusinessesCount] = useState(0);

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const fetchStats = useCallback(
    async (signal) => {
      if (!isAuthenticated || user?.role !== 'admin') return;
      setStatsLoading(true);
      setStatsError('');
      try {
        const res = await adminApi.getDashboardStats(signal ? { signal } : undefined);
        setStats(res?.stats || null);
        if (typeof res?.stats?.unreadNotifications === 'number') {
          setUnreadNotifications(res.stats.unreadNotifications);
        }
      } catch (err) {
        const msg = getApiErrorMessage(err, 'Unable to load admin statistics.');
        if (msg) setStatsError(msg);
      } finally {
        setStatsLoading(false);
      }
    },
    [isAuthenticated, user?.role]
  );

  const fetchUsers = useCallback(
    async (params = { page: 1, limit: 50 }) => {
      if (!isAuthenticated || user?.role !== 'admin') return [];
      const res = await adminApi.listUsers(params);
      setUsers(res?.users || []);
      setTotalCustomers(res?.totalCustomers ?? (res?.users || []).length);
      return res?.users || [];
    },
    [isAuthenticated, user?.role]
  );

  const fetchBusinesses = useCallback(
    async (params = { page: 1, limit: 50 }) => {
      if (!isAuthenticated || user?.role !== 'admin') return [];
      const res = await adminApi.listBusinesses(params);
      setBusinesses(res?.businesses || []);
      setTotalBusinessesCount(res?.count ?? (res?.businesses || []).length);
      return res?.businesses || [];
    },
    [isAuthenticated, user?.role]
  );

  const fetchNotifications = useCallback(
    async (params = { page: 1, limit: 50 }) => {
      if (!isAuthenticated || user?.role !== 'admin') return;
      const res = await notificationApi.list(params);
      setNotifications(res?.notifications || []);
      setUnreadNotifications(res?.unreadCount || 0);
    },
    [isAuthenticated, user?.role]
  );

  // Immediately wipe all in-memory admin data when session clears or switches accounts
  useEffect(() => {
    const onClear = () => {
      setStats(null);
      setStatsError('');
      setUsers([]);
      setTotalCustomers(0);
      setBusinesses([]);
      setTotalBusinessesCount(0);
      setNotifications([]);
      setUnreadNotifications(0);
    };
    window.addEventListener(AUTH_CLEARED_EVENT, onClear);
    return () => window.removeEventListener(AUTH_CLEARED_EVENT, onClear);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') return undefined;
    const controller = new AbortController();
    fetchStats(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, user?.role, fetchStats]);

  const setLanguage = useCallback(
    async (langCode) => {
      const code = toLangCode(langCode);
      setRootLanguage(code);
      if (isAuthenticated && user?.role === 'admin') {
        try {
          await userApi.updateOnboarding({ preferredLanguage: toApiLanguage(code) });
          updateUserLocal({ preferredLanguage: toApiLanguage(code) });
        } catch {
          // Non-blocking
        }
      }
    },
    [isAuthenticated, user?.role, setRootLanguage, updateUserLocal]
  );

  const toggleUserStatus = useCallback(
    async (targetUser) => {
      const nextActive = !targetUser.isActive;
      const res = await adminApi.updateUserStatus(targetUser.id, nextActive);
      showToast(res?.message || `Account ${nextActive ? 'activated' : 'deactivated'}.`, nextActive ? 'success' : 'warning');
      await Promise.all([fetchUsers(), fetchStats()]);
      return res;
    },
    [fetchUsers, fetchStats, showToast]
  );

  const verifyBusiness = useCallback(
    async (businessId, verificationStatus) => {
      const res = await adminApi.updateBusinessVerification(businessId, verificationStatus);
      showToast(res?.message || `Business marked ${verificationStatus}.`);
      await Promise.all([fetchBusinesses(), fetchStats()]);
      return res;
    },
    [fetchBusinesses, fetchStats, showToast]
  );

  const markNotificationRead = useCallback(
    async (id) => {
      await notificationApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
    },
    []
  );

  const markAllNotificationsRead = useCallback(async () => {
    await notificationApi.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotifications(0);
    showToast('All notifications marked read.');
  }, [showToast]);

  const deleteNotification = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id);
      await notificationApi.remove(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (target && !target.isRead) setUnreadNotifications((prev) => Math.max(0, prev - 1));
      showToast('Notification deleted.');
    },
    [notifications, showToast]
  );

  const summary = useMemo(
    () => ({
      totalUsers: stats?.totalUsers ?? 0,
      totalCustomers: stats?.totalCustomers ?? totalCustomers,
      activeUsers: stats?.activeCustomers ?? 0,
      inactiveUsers: stats?.inactiveCustomers ?? 0,
      aspiringEntrepreneurs: stats?.aspiringEntrepreneurs ?? 0,
      totalBusinesses: stats?.totalBusinesses ?? totalBusinessesCount,
      activeBusinesses: stats?.activeBusinesses ?? 0,
      inactiveBusinesses: stats?.inactiveBusinesses ?? 0,
      pendingBusinesses: stats?.pendingBusinesses ?? 0,
      savedIdeas: stats?.savedIdeas ?? 0,
      archivedIdeas: stats?.archivedIdeas ?? 0,
      totalEvaluations: stats?.totalEvaluations ?? 0,
      totalMarketAnalyses: stats?.totalMarketAnalyses ?? 0,
      totalSchemes: stats?.totalSchemes ?? 0,
      totalConversations: stats?.totalConversations ?? 0,
      unreadNotifications,
    }),
    [stats, totalCustomers, totalBusinessesCount, unreadNotifications]
  );

  const adminProfile = useMemo(
    () => ({
      id: user?.id || '',
      name: user?.name || 'Admin',
      email: user?.email || '',
      phone: user?.phone || '',
      role: user?.role || 'admin',
    }),
    [user]
  );

  const value = useMemo(
    () => ({
      isSignedIn: isAuthenticated && user?.role === 'admin',
      logout: logoutUser,
      adminProfile,
      updateUserLocal,

      language,
      apiLanguage,
      setLanguage,

      stats,
      statsLoading,
      statsError,
      fetchStats,
      summary,

      users,
      totalCustomers,
      fetchUsers,
      toggleUserStatus,

      businesses,
      totalBusinessesCount,
      fetchBusinesses,
      verifyBusiness,

      notifications,
      unreadNotifications,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,

      adminApi,
      schemeApi,
      userApi,
      getApiErrorMessage,

      toast,
      showToast,
      dismissToast,
    }),
    [
      isAuthenticated,
      user,
      logoutUser,
      adminProfile,
      updateUserLocal,
      language,
      apiLanguage,
      setLanguage,
      stats,
      statsLoading,
      statsError,
      fetchStats,
      summary,
      users,
      totalCustomers,
      fetchUsers,
      toggleUserStatus,
      businesses,
      totalBusinessesCount,
      fetchBusinesses,
      verifyBusiness,
      notifications,
      unreadNotifications,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used inside AdminDataProvider');
  }
  return context;
}
