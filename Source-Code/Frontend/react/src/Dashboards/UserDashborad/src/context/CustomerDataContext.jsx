import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AUTH_CLEARED_EVENT,
  aiApi,
  businessApi,
  financeApi,
  getApiErrorMessage,
  ideaApi,
  marketApi,
  notificationApi,
  schemeApi,
  userApi,
} from '../../../../api/apiClient';
import { useAppData, useLanguage } from '../../../../hooks/usePortalContext';
import { toApiLanguage, toLangCode } from '../../../../utils/languages';
import { dashboardTranslations } from '../data/dashboardTranslations';

const CustomerDataContext = createContext(null);

/**
 * Live backend-backed state provider for the Customer Dashboard.
 * Preserves existing context hook interface while using real Prisma/Neon APIs exclusively.
 * Zero mock customer records, zero frontend-only auth, zero fabricated figures.
 */
export function CustomerDataProvider({ children }) {
  const {
    user,
    isAuthenticated,
    logoutUser,
    updateUserLocal,
    refreshProfile,
  } = useAppData();
  const { language, apiLanguage, setLanguage: setRootLanguage } = useLanguage();

  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [businessesLoaded, setBusinessesLoaded] = useState(false);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoaded, setIdeasLoaded] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [savedSchemeIds, setSavedSchemeIds] = useState([]);
  const [schemes, setSchemes] = useState([]);

  const [pendingAiPrompt, setPendingAiPrompt] = useState('');
  const [setupDismissed, setSetupDismissed] = useState(false);
  const [toast, setToast] = useState(null);

  const t = useMemo(
    () => dashboardTranslations[language] || dashboardTranslations.en,
    [language]
  );

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Load main dashboard overview & sync real summary state (single efficient backend query!)
  const fetchDashboard = useCallback(
    async (signal) => {
      if (!isAuthenticated || user?.role !== 'customer') return;
      setDashboardLoading(true);
      setDashboardError('');
      try {
        const res = await userApi.getDashboard(signal ? { signal } : undefined);
        const dash = res?.dashboard || null;
        setDashboardData(dash);
        if (dash?.notifications) {
          setUnreadNotifications(dash.notifications.unreadCount || 0);
          setNotifications(dash.notifications.items || []);
        }
        if (Array.isArray(dash?.businesses)) {
          setBusinesses(dash.businesses);
          setSelectedBusinessId((prev) =>
            prev && dash.businesses.some((b) => b.id === prev && b.isActive !== false)
              ? prev
              : dash.businesses.find((b) => b.isActive !== false)?.id || ''
          );
        }
      } catch (err) {
        const msg = getApiErrorMessage(err, 'Unable to load dashboard.');
        if (msg) setDashboardError(msg);
      } finally {
        setDashboardLoading(false);
      }
    },
    [isAuthenticated, user?.role]
  );

  const fetchBusinesses = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'customer') return [];
    const res = await businessApi.listMine({ page: 1, limit: 100 });
    const list = res?.businesses || [];
    setBusinesses(list);
    setBusinessesLoaded(true);
    setSelectedBusinessId((prev) =>
      prev && list.some((b) => b.id === prev && b.isActive !== false)
        ? prev
        : list.find((b) => b.isActive !== false)?.id || ''
    );
    return list;
  }, [isAuthenticated, user?.role]);

  const fetchIdeas = useCallback(
    async (params = {}) => {
      if (!isAuthenticated || user?.role !== 'customer') return [];
      const res = await ideaApi.list({ page: 1, limit: 100, ...params });
      const list = res?.ideas || [];
      setIdeas(list);
      setIdeasLoaded(true);
      return list;
    },
    [isAuthenticated, user?.role]
  );

  const fetchNotifications = useCallback(
    async (params = {}) => {
      if (!isAuthenticated || user?.role !== 'customer') return { notifications: [], unreadCount: 0 };
      const res = await notificationApi.list({ page: 1, limit: 50, ...params });
      setNotifications(res?.notifications || []);
      setUnreadNotifications(res?.unreadCount || 0);
      return res;
    },
    [isAuthenticated, user?.role]
  );

  const fetchSchemes = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'customer') return [];
    const [allRes, savedRes] = await Promise.all([
      schemeApi.list({ page: 1, limit: 100 }),
      schemeApi.listSaved({ page: 1, limit: 100 }),
    ]);
    const list = allRes?.schemes || [];
    const saved = (savedRes?.schemes || []).map((s) => s.id);
    setSchemes(list);
    setSavedSchemeIds(saved);
    return list;
  }, [isAuthenticated, user?.role]);

  // Immediately wipe all in-memory customer data when session clears or switches accounts
  useEffect(() => {
    const onClear = () => {
      setDashboardData(null);
      setDashboardError('');
      setBusinesses([]);
      setSelectedBusinessId('');
      setBusinessesLoaded(false);
      setIdeas([]);
      setIdeasLoaded(false);
      setNotifications([]);
      setUnreadNotifications(0);
      setSavedSchemeIds([]);
      setSchemes([]);
      setPendingAiPrompt('');
      setSetupDismissed(false);
    };
    window.addEventListener(AUTH_CLEARED_EVENT, onClear);
    return () => window.removeEventListener(AUTH_CLEARED_EVENT, onClear);
  }, []);

  // Initial load — ONE efficient /api/users/dashboard call (no burst of unnecessary Neon queries!)
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'customer') return undefined;
    const controller = new AbortController();
    fetchDashboard(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, user?.role, fetchDashboard]);

  // Language persistence (syncs root LanguageContext + backend PUT /api/users/onboarding)
  const setLanguage = useCallback(
    async (langCode) => {
      const code = toLangCode(langCode);
      setRootLanguage(code);
      if (isAuthenticated && user?.role === 'customer') {
        try {
          const res = await userApi.updateOnboarding({ preferredLanguage: toApiLanguage(code) });
          if (res?.onboarding) {
            updateUserLocal({
              preferredLanguage: res.onboarding.preferredLanguage,
              onboardingJourney: res.onboarding.onboardingJourney ?? user.onboardingJourney,
              onboardingCompletedAt:
                res.onboarding.onboardingCompletedAt ?? user.onboardingCompletedAt,
            });
          }
        } catch {
          // Non-blocking: UI language remains updated
        }
      }
    },
    [isAuthenticated, user, setRootLanguage, updateUserLocal]
  );

  // Onboarding journey & language save
  const saveOnboarding = useCallback(
    async ({ onboardingJourney, preferredLanguage }) => {
      const payload = {};
      if (onboardingJourney) payload.onboardingJourney = onboardingJourney;
      if (preferredLanguage) {
        const apiLang = toApiLanguage(preferredLanguage);
        payload.preferredLanguage = apiLang;
        setRootLanguage(toLangCode(apiLang));
      }
      const res = await userApi.updateOnboarding(payload);
      if (res?.onboarding) {
        updateUserLocal({
          onboardingJourney: res.onboarding.onboardingJourney,
          preferredLanguage: res.onboarding.preferredLanguage,
          onboardingCompletedAt: res.onboarding.onboardingCompletedAt,
        });
      }
      setSetupDismissed(true);
      await fetchDashboard();
      showToast('Preferences saved successfully.');
      return res;
    },
    [setRootLanguage, updateUserLocal, fetchDashboard, showToast]
  );

  const dismissOnboardingModal = useCallback(() => setSetupDismissed(true), []);

  // Notifications actions
  const markNotificationRead = useCallback(
    async (id) => {
      try {
        await notificationApi.markRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true, read: true } : n))
        );
        setUnreadNotifications((prev) => Math.max(0, prev - 1));
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Unable to update notification.'), 'danger');
      }
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
      setUnreadNotifications(0);
      showToast('All notifications marked as read.');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update notifications.'), 'danger');
    }
  }, [showToast]);

  const deleteNotification = useCallback(
    async (id) => {
      try {
        const target = notifications.find((n) => n.id === id);
        await notificationApi.remove(id);
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (target && !target.isRead && !target.read) {
          setUnreadNotifications((prev) => Math.max(0, prev - 1));
        }
        showToast('Notification deleted.');
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Unable to delete notification.'), 'danger');
      }
    },
    [notifications, showToast]
  );

  const activeBusinesses = useMemo(
    () => businesses.filter((b) => b.isActive !== false),
    [businesses]
  );

  const activeBusinessCount =
    businessesLoaded
      ? activeBusinesses.length
      : (dashboardData?.overview?.activeBusinesses ?? activeBusinesses.length);

  const hasActiveBusiness = activeBusinessCount > 0;

  const activeBusiness = useMemo(
    () =>
      activeBusinesses.find((b) => b.id === selectedBusinessId) ||
      activeBusinesses[0] ||
      null,
    [activeBusinesses, selectedBusinessId]
  );

  const showFirstTimeSetup =
    isAuthenticated &&
    user?.role === 'customer' &&
    !user?.onboardingCompletedAt &&
    !setupDismissed;

  const summary = useMemo(() => {
    const fin = dashboardData?.financialSummary;
    const hasFinData = Boolean(fin && fin.status !== 'no_data' && typeof fin.totalIncome === 'number');
    return {
      totalIncome: hasFinData ? fin.totalIncome : 0,
      totalExpenses: hasFinData ? fin.totalExpenses : 0,
      estimatedProfit: hasFinData ? fin.estimatedProfit : 0,
      profitMargin:
        hasFinData && fin.totalIncome > 0
          ? ((fin.estimatedProfit / fin.totalIncome) * 100).toFixed(1)
          : '0.0',
      hasFinancialRecords: hasFinData,
      financialStatus: fin === null ? 'no_business' : fin?.status || 'no_data',
      unreadNotifications,
      businessStatus: activeBusiness?.verificationStatus || 'None',
    };
  }, [dashboardData, unreadNotifications, activeBusiness]);

  const profile = useMemo(
    () => ({
      id: user?.id || '',
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      role: user?.role || 'customer',
      onboardingJourney: user?.onboardingJourney || null,
      onboardingCompletedAt: user?.onboardingCompletedAt || null,
      preferredLanguage: language,
    }),
    [user, language]
  );

  const value = useMemo(
    () => ({
      // Auth & session
      isSignedIn: isAuthenticated && user?.role === 'customer',
      logout: logoutUser,
      profile,
      refreshProfile,
      updateUserLocal,

      // Language & Onboarding
      language,
      apiLanguage,
      settings: { language },
      setLanguage,
      showFirstTimeSetup,
      saveOnboarding,
      dismissOnboardingModal,
      t,

      // Dashboard overview
      dashboardData,
      dashboardLoading,
      dashboardError,
      fetchDashboard,

      // Businesses
      businesses,
      activeBusinesses,
      activeBusiness,
      selectedBusinessId,
      setSelectedBusinessId,
      hasActiveBusiness,
      activeBusinessCount,
      businessesLoaded,
      fetchBusinesses,

      // Ideas
      ideas,
      ideasLoaded,
      fetchIdeas,

      // Schemes
      schemes,
      savedSchemeIds,
      fetchSchemes,

      // Notifications
      notifications,
      unreadNotifications,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,

      // Derived summary
      summary,

      // AI handoff
      pendingAiPrompt,
      setPendingAiPrompt,

      // Toast
      toast,
      showToast,
      dismissToast,

      // API namespaces for pages
      businessApi,
      financeApi,
      schemeApi,
      aiApi,
      ideaApi,
      marketApi,
      userApi,
      notificationApi,
      getApiErrorMessage,
    }),
    [
      isAuthenticated,
      user,
      logoutUser,
      profile,
      refreshProfile,
      updateUserLocal,
      language,
      apiLanguage,
      setLanguage,
      showFirstTimeSetup,
      saveOnboarding,
      dismissOnboardingModal,
      t,
      dashboardData,
      dashboardLoading,
      dashboardError,
      fetchDashboard,
      businesses,
      activeBusinesses,
      activeBusiness,
      selectedBusinessId,
      hasActiveBusiness,
      activeBusinessCount,
      businessesLoaded,
      fetchBusinesses,
      ideas,
      ideasLoaded,
      fetchIdeas,
      schemes,
      savedSchemeIds,
      fetchSchemes,
      notifications,
      unreadNotifications,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      summary,
      pendingAiPrompt,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <CustomerDataContext.Provider value={value}>{children}</CustomerDataContext.Provider>;
}

export function useCustomerData() {
  const context = useContext(CustomerDataContext);
  if (!context) {
    throw new Error('useCustomerData must be used inside CustomerDataProvider');
  }
  return context;
}
