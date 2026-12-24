import { createContext, useContext, useMemo, useState } from 'react';
import {
  DEFAULT_ACCOUNT_PASSWORD,
  INITIAL_AI_MESSAGES,
  INITIAL_BUSINESS,
  INITIAL_FEEDBACKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOMMENDATIONS,
  INITIAL_RESOURCES,
  INITIAL_SCHEMES,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
  MONTHLY_PERFORMANCE_SERIES,
} from '../data/customerMockData';
import { dashboardTranslations } from '../data/dashboardTranslations';

const CustomerDataContext = createContext(null);

const STORAGE_KEYS = {
  SETUP_DONE: 'vm_usr_first_setup_done',
  PASSWORD: 'vm_usr_account_password',
  LANGUAGE: 'vm_usr_language',
  PROFILE: 'vm_usr_profile',
  BUSINESS: 'vm_usr_business',
  FEEDBACKS: 'vm_usr_feedbacks',
};

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Generates contextual guidance from user prompts using current business & financial state.
 */
function buildAiAdvisorReply(question, business, summary) {
  const q = question.toLowerCase();
  const bizLabel = business.name?.trim() || 'your business';

  if (q.includes('profit') || q.includes('season') || q.includes('margin') || q.includes('लाभ') || q.includes('નફો') || q.includes('नफा') || q.includes('లాభ')) {
    return `For ${bizLabel}, your current net margin is ${summary.profitMargin}% (₹${summary.estimatedProfit.toLocaleString('en-IN')}). Focus on bundling fast-moving rural essentials, tracking weekly wholesale costs, and logging daily sales in Financial Management.`;
  }

  if (q.includes('loan') || q.includes('mudra') || q.includes('scheme') || q.includes('subsidy') || q.includes('ऋण') || q.includes('લોન') || q.includes('कर्ज') || q.includes('రుణ')) {
    return `For small business expansion, review PM MUDRA Yojana (collateral-free working capital) and PMEGP (rural capital subsidy) under Government Schemes. Keep your Udyam registration, Aadhaar/PAN, and 6-month ledger ready.`;
  }

  if (q.includes('stock') || q.includes('waste') || q.includes('inventory') || q.includes('स्टॉक') || q.includes('સ્ટોક') || q.includes('స్టాక్')) {
    return `To reduce stock waste: apply FIFO (First-In, First-Out) shelf rotation, buy perishables in smaller weekly batches, and keep dry goods on raised pallets away from moisture.`;
  }

  if (q.includes('demand') || q.includes('local') || q.includes('market') || q.includes('मांग') || q.includes('માંગ') || q.includes('मागणी') || q.includes('డిమాండ్')) {
    return `Once your district market feed is connected in Local Market Insights, you will see block-level demand trends and seasonal product opportunities tailored to ${business.district || 'your area'}.`;
  }

  return `Thank you for your question regarding ${bizLabel}. Connect your live advisory API or add transactions under Financial Management to receive tailored profit, stock, and scheme recommendations.`;
}

/**
 * Centralized state provider for the Customer Dashboard.
 * Supports full 5-language switching, first-time login setup modal,
 * Email/SMS OTP password reset/update, and API-ready empty states.
 */
export function CustomerDataProvider({ children }) {
  const [isSignedIn, setIsSignedIn] = useState(true);

  const [accountPassword, setAccountPassword] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.PASSWORD) || DEFAULT_ACCOUNT_PASSWORD;
    } catch {
      return DEFAULT_ACCOUNT_PASSWORD;
    }
  });

  const [showFirstTimeSetup, setShowFirstTimeSetup] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SETUP_DONE) !== 'true';
    } catch {
      return true;
    }
  });

  const [profile, setProfile] = useState(() =>
    readStoredJson(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE)
  );
  const [business, setBusiness] = useState(() =>
    readStoredJson(STORAGE_KEYS.BUSINESS, INITIAL_BUSINESS)
  );

  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [monthlyPerformance, setMonthlyPerformance] = useState(MONTHLY_PERFORMANCE_SERIES);
  const [recommendations, setRecommendations] = useState(INITIAL_RECOMMENDATIONS);
  const [schemes, setSchemes] = useState(INITIAL_SCHEMES);
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [feedbacks, setFeedbacks] = useState(() =>
    readStoredJson(STORAGE_KEYS.FEEDBACKS, INITIAL_FEEDBACKS)
  );
  const [aiMessages, setAiMessages] = useState(INITIAL_AI_MESSAGES);
  const [pendingAiPrompt, setPendingAiPrompt] = useState('');

  const [settings, setSettings] = useState(() => {
    let savedLang = 'en';
    try {
      savedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) || 'en';
    } catch {
      savedLang = 'en';
    }
    return { ...INITIAL_SETTINGS, language: savedLang };
  });

  const [toast, setToast] = useState(null);

  const t = useMemo(
    () => dashboardTranslations[settings.language] || dashboardTranslations.en,
    [settings.language]
  );

  const showToast = (message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  };

  const dismissToast = () => setToast(null);

  const summary = useMemo(() => {
    const totalIncome = transactions
      .filter((tr) => tr.type === 'Income')
      .reduce((sum, tr) => sum + Number(tr.amount || 0), 0);
    const totalExpenses = transactions
      .filter((tr) => tr.type === 'Expense')
      .reduce((sum, tr) => sum + Number(tr.amount || 0), 0);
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

  /* ---------- Language & First-Time Setup ---------- */
  const setLanguage = (langCode) => {
    const valid = dashboardTranslations[langCode] ? langCode : 'en';
    setSettings((prev) => ({ ...prev, language: valid }));
    setProfile((prev) => {
      const next = { ...prev, preferredLanguage: valid };
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    try {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, valid);
    } catch {
      // ignore storage errors
    }
  };

  const completeFirstTimeSetup = (setupData) => {
    if (setupData) {
      if (setupData.language) {
        setLanguage(setupData.language);
      }

      const nextProfile = {
        ...profile,
        fullName: setupData.fullName?.trim() ?? profile.fullName,
        email: setupData.email?.trim() ?? profile.email,
        phone: setupData.phone?.trim() ?? profile.phone,
        emailVerified: Boolean(setupData.email?.trim()) && Boolean(setupData.emailVerified),
        phoneVerified: Boolean(setupData.phone?.trim()) && Boolean(setupData.phoneVerified),
        preferredLanguage: setupData.language || settings.language,
      };
      setProfile(nextProfile);

      const nextBusiness = {
        ...business,
        name: setupData.businessName?.trim() ?? business.name,
        ownerName: setupData.fullName?.trim() || business.ownerName,
        email: setupData.email?.trim() || business.email,
        phone: setupData.phone?.trim() || business.phone,
      };
      setBusiness(nextBusiness);

      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
        localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(nextBusiness));
      } catch {
        // ignore storage errors
      }
    }

    try {
      localStorage.setItem(STORAGE_KEYS.SETUP_DONE, 'true');
    } catch {
      // ignore storage errors
    }
    setShowFirstTimeSetup(false);
    showToast('Dashboard setup saved!', 'success');
  };

  const openFirstTimeSetup = () => {
    setShowFirstTimeSetup(true);
  };

  /* ---------- Business & Profile Actions ---------- */
  const updateBusiness = (updatedFields) => {
    const nextBusiness = { ...business, ...updatedFields };
    setBusiness(nextBusiness);

    // Sync registered business email/phone to profile if updated
    if (updatedFields.email !== undefined || updatedFields.phone !== undefined) {
      const nextProfile = {
        ...profile,
        ...(updatedFields.email !== undefined ? { email: updatedFields.email } : {}),
        ...(updatedFields.phone !== undefined ? { phone: updatedFields.phone } : {}),
      };
      setProfile(nextProfile);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
      } catch {
        // ignore storage errors
      }
    }

    try {
      localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(nextBusiness));
    } catch {
      // ignore storage errors
    }
    showToast('Business details saved.', 'success');
  };

  const updateProfile = (updatedFields) => {
    const nextProfile = { ...profile, ...updatedFields };
    setProfile(nextProfile);
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
    } catch {
      // ignore storage errors
    }
    showToast('Profile information saved.', 'success');
  };

  const verifyRegisteredContact = ({ channel, value }) => {
    const cleaned = value.trim();
    if (!cleaned) return false;

    if (channel === 'email') {
      const nextProfile = { ...profile, email: cleaned, emailVerified: true };
      const nextBiz = { ...business, email: cleaned };
      setProfile(nextProfile);
      setBusiness(nextBiz);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
        localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(nextBiz));
      } catch {
        // ignore
      }
      showToast(`Verified email ${cleaned} for Email OTP.`, 'success');
      return true;
    }

    if (channel === 'sms') {
      const nextProfile = { ...profile, phone: cleaned, phoneVerified: true };
      const nextBiz = { ...business, phone: cleaned };
      setProfile(nextProfile);
      setBusiness(nextBiz);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
        localStorage.setItem(STORAGE_KEYS.BUSINESS, JSON.stringify(nextBiz));
      } catch {
        // ignore
      }
      showToast(`Verified mobile ${cleaned} for SMS OTP.`, 'success');
      return true;
    }

    return false;
  };

  /* ---------- Password Update ---------- */
  const updateAccountPassword = (newPassword) => {
    setAccountPassword(newPassword);
    try {
      localStorage.setItem(STORAGE_KEYS.PASSWORD, newPassword);
    } catch {
      // ignore storage errors
    }
    showToast('Password updated successfully using OTP verification.', 'success');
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
    const target = transactions.find((tr) => tr.id === txnId);
    if (!target) return;
    setTransactions((prev) => prev.filter((tr) => tr.id !== txnId));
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

  /* ---------- Feedback Actions ---------- */
  const submitFeedback = ({ type, rating, category, message }) => {
    const newTicket = {
      id: `FB-${Date.now().toString().slice(-4)}`,
      type: type || 'Feedback',
      category: category || 'General Experience',
      authorName: profile.fullName?.trim() || '',
      rating: Number(rating) || 5,
      message: message.trim(),
      status: 'Open',
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setFeedbacks((prev) => {
      const next = [newTicket, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    showToast('Thank you! Your feedback has been submitted.', 'success');
  };

  const deleteFeedback = (feedbackId) => {
    setFeedbacks((prev) => {
      const next = prev.filter((item) => item.id !== feedbackId);
      try {
        localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    showToast('Feedback entry removed.', 'info');
  };

  /* ---------- Settings & Session Actions ---------- */
  const updateSettings = (nextSettings) => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    if (nextSettings.language) {
      setLanguage(nextSettings.language);
    }
    showToast('Preferences saved successfully.', 'success');
  };

  const logout = () => {
    setIsSignedIn(false);
  };

  const signIn = (identifier, enteredPassword) => {
    if (enteredPassword !== accountPassword) {
      return false;
    }

    const cleanId = identifier?.trim();
    if (cleanId) {
      const isEmail = cleanId.includes('@');
      const nextProfile = {
        ...profile,
        ...(isEmail ? { email: cleanId } : { phone: cleanId }),
      };
      setProfile(nextProfile);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextProfile));
      } catch {
        // ignore
      }
    }

    setIsSignedIn(true);

    // Open First-Time Setup window if not completed yet
    try {
      if (localStorage.getItem(STORAGE_KEYS.SETUP_DONE) !== 'true') {
        setShowFirstTimeSetup(true);
      }
    } catch {
      setShowFirstTimeSetup(true);
    }

    showToast('Signed in to Entrepreneur Dashboard.', 'success');
    return true;
  };

  const value = {
    isSignedIn,
    accountPassword,
    showFirstTimeSetup,
    setShowFirstTimeSetup,
    openFirstTimeSetup,
    completeFirstTimeSetup,
    profile,
    business,
    transactions,
    monthlyPerformance,
    recommendations,
    schemes,
    resources,
    notifications,
    feedbacks,
    aiMessages,
    pendingAiPrompt,
    setPendingAiPrompt,
    settings,
    setLanguage,
    t,
    summary,
    toast,
    showToast,
    dismissToast,
    updateBusiness,
    updateProfile,
    verifyRegisteredContact,
    updateAccountPassword,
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
    submitFeedback,
    deleteFeedback,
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
