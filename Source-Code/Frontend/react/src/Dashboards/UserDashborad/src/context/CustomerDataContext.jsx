import { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_AI_MESSAGES,
  INITIAL_BUSINESS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOMMENDATIONS,
  INITIAL_RESOURCES,
  INITIAL_SCHEMES,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
  MONTHLY_PERFORMANCE_SERIES,
} from '../data/customerMockData';

const CustomerDataContext = createContext(null);

/**
 * Generates contextual guidance from user prompts using current business & financial state.
 */
function buildAiAdvisorReply(question, business, summary) {
  const q = question.toLowerCase();
  const bizLabel = business.name?.trim() || 'your business';

  if (q.includes('profit') || q.includes('season') || q.includes('margin')) {
    return `For ${bizLabel}, your current net margin is ${summary.profitMargin}% (₹${summary.estimatedProfit.toLocaleString('en-IN')}). Focus on bundling fast-moving rural essentials, tracking weekly wholesale costs, and logging daily sales in Financial Management.`;
  }

  if (q.includes('loan') || q.includes('mudra') || q.includes('scheme') || q.includes('subsidy')) {
    return `For small business expansion, review PM MUDRA Yojana (collateral-free working capital) and PMEGP (rural capital subsidy) under Government Schemes. Keep your Udyam registration, Aadhaar/PAN, and 6-month ledger ready.`;
  }

  if (q.includes('stock') || q.includes('waste') || q.includes('inventory')) {
    return `To reduce stock waste: apply FIFO (First-In, First-Out) shelf rotation, buy perishables in smaller weekly batches, and keep dry goods on raised pallets away from moisture.`;
  }

  if (q.includes('demand') || q.includes('local') || q.includes('market')) {
    return `Once your district market feed is connected in Local Market Insights, you will see block-level demand trends and seasonal product opportunities tailored to ${business.district || 'your area'}.`;
  }

  return `Thank you for your question regarding ${bizLabel}. Connect your live advisory API or add transactions under Financial Management to receive tailored profit, stock, and scheme recommendations.`;
}

/**
 * Centralized state provider for the Vyapaar Mitra Customer Dashboard.
 * Initialized with empty API-ready defaults and exposes interactive state actions.
 */
export function CustomerDataProvider({ children }) {
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [profile, setProfile] = useState(INITIAL_USER_PROFILE);
  const [business, setBusiness] = useState(INITIAL_BUSINESS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [monthlyPerformance, setMonthlyPerformance] = useState(MONTHLY_PERFORMANCE_SERIES);
  const [recommendations, setRecommendations] = useState(INITIAL_RECOMMENDATIONS);
  const [schemes, setSchemes] = useState(INITIAL_SCHEMES);
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [aiMessages, setAiMessages] = useState(INITIAL_AI_MESSAGES);
  const [pendingAiPrompt, setPendingAiPrompt] = useState('');
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [toast, setToast] = useState(null);

  const showToast = (message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  };

  const dismissToast = () => setToast(null);

  const summary = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === 'Income')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const totalExpenses = transactions
      .filter((t) => t.type === 'Expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const estimatedProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? ((estimatedProfit / totalIncome) * 100).toFixed(1) : '0.0';
    const unreadNotifications = notifications.filter((n) => !n.read).length;

    return {
      totalIncome,
      totalExpenses,
      estimatedProfit,
      profitMargin,
      unreadNotifications,
      businessStatus: business.status || 'Pending',
    };
  }, [transactions, notifications, business.status]);

  /* ---------- Business & Profile Actions ---------- */
  const updateBusiness = (updatedFields) => {
    setBusiness((prev) => ({ ...prev, ...updatedFields }));
    showToast('Business details saved.', 'success');
  };

  const updateProfile = (updatedFields) => {
    setProfile((prev) => ({ ...prev, ...updatedFields }));
    showToast('Profile information saved.', 'success');
  };

  /* ---------- Financial Actions ---------- */
  const addTransaction = (entry) => {
    const numericAmount = Number(entry.amount);
    if (!numericAmount || numericAmount <= 0) return;

    const entryDate = entry.date || new Date().toISOString().slice(0, 10);
    const monthLabel = new Date(`${entryDate}T00:00:00`).toLocaleString('en-US', { month: 'short' });

    const newTxn = {
      id: `TXN-${Date.now().toString().slice(-4)}`,
      date: entryDate,
      title: entry.title.trim(),
      category: entry.category,
      type: entry.type,
      mode: entry.mode,
      amount: numericAmount,
      note: entry.note?.trim() || '',
    };

    setTransactions((prev) => [newTxn, ...prev]);

    setMonthlyPerformance((prev) => {
      const exists = prev.some((m) => m.month === monthLabel);
      if (!exists) {
        return [
          ...prev,
          {
            month: monthLabel,
            income: entry.type === 'Income' ? numericAmount : 0,
            expenses: entry.type === 'Expense' ? numericAmount : 0,
          },
        ];
      }
      return prev.map((item) =>
        item.month === monthLabel
          ? {
              ...item,
              income: entry.type === 'Income' ? item.income + numericAmount : item.income,
              expenses: entry.type === 'Expense' ? item.expenses + numericAmount : item.expenses,
            }
          : item
      );
    });

    showToast(`${entry.type} of ₹${numericAmount.toLocaleString('en-IN')} recorded.`, 'success');
  };

  const deleteTransaction = (txnId) => {
    const target = transactions.find((t) => t.id === txnId);
    if (!target) return;
    setTransactions((prev) => prev.filter((t) => t.id !== txnId));
    showToast(`Removed transaction "${target.title}".`, 'warning');
  };

  /* ---------- AI Advisor Actions ---------- */
  const sendAiMessage = (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const nowLabel = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: `USR-${Date.now()}`,
      sender: 'user',
      time: nowLabel,
      text: trimmed,
    };

    const replyText = buildAiAdvisorReply(trimmed, business, summary);
    const aiMsg = {
      id: `AI-${Date.now() + 1}`,
      sender: 'ai',
      time: nowLabel,
      text: replyText,
    };

    setAiMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const clearAiChat = () => {
    setAiMessages([]);
    showToast('Cleared AI advisory conversation.', 'info');
  };

  /* ---------- Recommendations, Schemes & Resources Actions ---------- */
  const toggleRecommendationApplied = (recId) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === recId ? { ...rec, applied: !rec.applied } : rec))
    );
    showToast('Recommendation status updated.', 'success');
  };

  const toggleSchemeBookmark = (schemeId) => {
    setSchemes((prev) =>
      prev.map((s) => (s.id === schemeId ? { ...s, bookmarked: !s.bookmarked } : s))
    );
  };

  const markSchemeApplied = (schemeId) => {
    setSchemes((prev) =>
      prev.map((s) => (s.id === schemeId ? { ...s, applied: true } : s))
    );
    showToast('Scheme marked as applied.', 'success');
  };

  const toggleResourceCompleted = (resId) => {
    setResources((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, completed: !r.completed } : r))
    );
  };

  const toggleResourceBookmark = (resId) => {
    setResources((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, bookmarked: !r.bookmarked } : r))
    );
  };

  /* ---------- Notification Actions ---------- */
  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  const deleteNotification = (notifId) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  /* ---------- Settings & Session Actions ---------- */
  const updateSettings = (nextSettings) => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    if (nextSettings.language) {
      setProfile((prev) => ({ ...prev, preferredLanguage: nextSettings.language }));
    }
    showToast('Preferences saved successfully.', 'success');
  };

  const logout = () => {
    setIsSignedIn(false);
  };

  const signIn = (emailOrPhone) => {
    if (emailOrPhone?.trim()) {
      setProfile((prev) => ({ ...prev, email: emailOrPhone.trim() }));
    }
    setIsSignedIn(true);
    showToast('Signed in to Entrepreneur Dashboard.', 'success');
  };

  const value = {
    isSignedIn,
    profile,
    business,
    transactions,
    monthlyPerformance,
    recommendations,
    schemes,
    resources,
    notifications,
    aiMessages,
    pendingAiPrompt,
    setPendingAiPrompt,
    settings,
    summary,
    toast,
    showToast,
    dismissToast,
    updateBusiness,
    updateProfile,
    addTransaction,
    deleteTransaction,
    sendAiMessage,
    clearAiChat,
    toggleRecommendationApplied,
    toggleSchemeBookmark,
    markSchemeApplied,
    toggleResourceCompleted,
    toggleResourceBookmark,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    updateSettings,
    logout,
    signIn,
  };

  return <CustomerDataContext.Provider value={value}>{children}</CustomerDataContext.Provider>;
}

export function useCustomerData() {
  const ctx = useContext(CustomerDataContext);
  if (!ctx) {
    throw new Error('useCustomerData must be used inside CustomerDataProvider');
  }
  return ctx;
}
