import { createContext, useContext, useMemo, useState } from 'react';
import {
  AI_USAGE_TREND_SERIES,
  BUSINESS_GROWTH_SERIES,
  DISTRICT_SUMMARY_DATA,
  INITIAL_ACTIVITIES,
  INITIAL_ADMIN_PROFILE,
  INITIAL_ADMIN_SETTINGS,
  INITIAL_ADVISORY_CATEGORIES,
  INITIAL_AI_STATS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BUSINESSES,
  INITIAL_CATEGORIES,
  INITIAL_FAILED_AI_REQUESTS,
  INITIAL_FEEDBACKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTED_RESPONSES,
  INITIAL_USERS,
  USER_GROWTH_SERIES,
} from '../data/adminMockData';

const AdminDataContext = createContext(null);

/**
 * Centralized state provider for the Vyapaar Mitra Admin Dashboard.
 * Initialized with empty API-ready states and exposes actions to update records.
 */
export function AdminDataProvider({ children }) {
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [adminProfile, setAdminProfile] = useState(INITIAL_ADMIN_PROFILE);
  const [adminSettings, setAdminSettings] = useState(INITIAL_ADMIN_SETTINGS);

  const [users, setUsers] = useState(INITIAL_USERS);
  const [businesses, setBusinesses] = useState(INITIAL_BUSINESSES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);

  const [aiStats, setAiStats] = useState(INITIAL_AI_STATS);
  const [advisoryCategories, setAdvisoryCategories] = useState(INITIAL_ADVISORY_CATEGORIES);
  const [failedAiRequests, setFailedAiRequests] = useState(INITIAL_FAILED_AI_REQUESTS);
  const [reportedResponses, setReportedResponses] = useState(INITIAL_REPORTED_RESPONSES);

  const [userGrowthSeries, setUserGrowthSeries] = useState(USER_GROWTH_SERIES);
  const [businessGrowthSeries, setBusinessGrowthSeries] = useState(BUSINESS_GROWTH_SERIES);
  const [aiUsageTrendSeries, setAiUsageTrendSeries] = useState(AI_USAGE_TREND_SERIES);
  const [districtSummary, setDistrictSummary] = useState(DISTRICT_SUMMARY_DATA);

  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [feedbacks, setFeedbacks] = useState(INITIAL_FEEDBACKS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState(null);

  const showToast = (message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  };

  const dismissToast = () => setToast(null);

  const logActivity = (title, detail, icon = 'bi-check-circle-fill', tone = 'navy') => {
    setActivities((prev) => [
      { id: `ACT-${Date.now()}`, title, detail, icon, tone, time: 'Just now' },
      ...prev.slice(0, 14),
    ]);
  };

  const pushNotification = (title, subtitle, link = '/') => {
    setNotifications((prev) => [
      { id: `NOT-${Date.now()}`, title, subtitle, time: 'Just now', read: false, link },
      ...prev.slice(0, 14),
    ]);
  };

  /* ---------- User Actions ---------- */
  const toggleUserStatus = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setUsers((prev) =>
      prev.map((user) => (user.id === userId ? { ...user, status: nextStatus } : user))
    );
    logActivity(
      nextStatus === 'Active' ? 'Activated user account' : 'Deactivated user account',
      `${target.name} (${target.district}) marked ${nextStatus}.`,
      nextStatus === 'Active' ? 'bi-person-check-fill' : 'bi-person-dash-fill',
      nextStatus === 'Active' ? 'success' : 'warning'
    );
    showToast(`${target.name} is now ${nextStatus}.`, nextStatus === 'Active' ? 'success' : 'warning');
  };

  /* ---------- Business Actions ---------- */
  const updateBusiness = (businessId, updatedFields) => {
    setBusinesses((prev) =>
      prev.map((biz) => (biz.id === businessId ? { ...biz, ...updatedFields } : biz))
    );
    logActivity(
      'Updated business listing',
      `${updatedFields.name || businessId} details updated by admin.`,
      'bi-pencil-square',
      'info'
    );
    showToast('Business listing updated successfully.');
  };

  const deleteBusiness = (businessId) => {
    const target = businesses.find((b) => b.id === businessId);
    if (!target) return;
    setBusinesses((prev) => prev.filter((biz) => biz.id !== businessId));
    logActivity(
      'Removed business listing',
      `${target.name} (${target.district}) removed from directory.`,
      'bi-trash-fill',
      'danger'
    );
    showToast(`Removed ${target.name} from listings.`, 'danger');
  };

  /* ---------- Verification Actions ---------- */
  const verifyBusiness = (businessId, decision, reviewNotes = '') => {
    const target = businesses.find((b) => b.id === businessId);
    if (!target) return;
    setBusinesses((prev) =>
      prev.map((biz) =>
        biz.id === businessId
          ? {
              ...biz,
              status: decision,
              reviewNotes: reviewNotes || biz.reviewNotes,
            }
          : biz
      )
    );
    const isApproved = decision === 'Approved';
    logActivity(
      isApproved ? 'Approved business listing' : 'Rejected application',
      `${target.name} (${target.district})${reviewNotes ? ` — ${reviewNotes}` : ''}`,
      isApproved ? 'bi-patch-check-fill' : 'bi-x-circle-fill',
      isApproved ? 'success' : 'danger'
    );
    showToast(
      `${target.name} marked as ${decision}.`,
      isApproved ? 'success' : 'warning'
    );
  };

  /* ---------- Category Actions ---------- */
  const addCategory = (payload) => {
    const newCat = {
      id: `CAT-${String(categories.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-2)}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
      status: payload.status || 'Active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCategories((prev) => [newCat, ...prev]);
    logActivity('Added business category', `${newCat.name} added to taxonomy.`, 'bi-tags-fill', 'navy');
    showToast(`Category "${newCat.name}" added.`);
  };

  const updateCategory = (categoryId, payload) => {
    const previous = categories.find((c) => c.id === categoryId);
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              name: payload.name.trim(),
              description: payload.description.trim(),
              status: payload.status || cat.status,
            }
          : cat
      )
    );
    if (previous && previous.name !== payload.name.trim()) {
      setBusinesses((prev) =>
        prev.map((biz) =>
          biz.category === previous.name ? { ...biz, category: payload.name.trim() } : biz
        )
      );
    }
    logActivity('Updated business category', `${payload.name.trim()} updated.`, 'bi-pencil-square', 'info');
    showToast(`Category "${payload.name.trim()}" updated.`);
  };

  const deleteCategory = (categoryId) => {
    const target = categories.find((c) => c.id === categoryId);
    if (!target) return;
    setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
    logActivity('Deleted business category', `${target.name} removed.`, 'bi-trash-fill', 'danger');
    showToast(`Category "${target.name}" deleted.`, 'danger');
  };

  /* ---------- AI Monitoring Actions ---------- */
  const updateAiRequestStatus = (reqId, nextStatus) => {
    setFailedAiRequests((prev) =>
      prev.map((req) => (req.id === reqId ? { ...req, status: nextStatus } : req))
    );
    logActivity(
      'Updated AI request status',
      `Request ${reqId} marked as ${nextStatus}.`,
      'bi-robot',
      nextStatus === 'Resolved' ? 'success' : 'info'
    );
    showToast(`Request ${reqId} marked as ${nextStatus}.`);
  };

  const updateReportedResponse = (reportId, nextStatus, correctionNote) => {
    setReportedResponses((prev) =>
      prev.map((rpt) =>
        rpt.id === reportId
          ? {
              ...rpt,
              status: nextStatus,
              correctionNote: correctionNote ?? rpt.correctionNote,
            }
          : rpt
      )
    );
    logActivity(
      'Reviewed flagged AI response',
      `Report ${reportId} moved to ${nextStatus}.`,
      'bi-shield-check',
      'success'
    );
    showToast(`Report ${reportId} updated to ${nextStatus}.`);
  };

  /* ---------- Announcements Actions ---------- */
  const publishAnnouncement = (payload) => {
    const newItem = {
      id: `ANN-${Date.now().toString().slice(-4)}`,
      title: payload.title.trim(),
      message: payload.message.trim(),
      audience: payload.audience,
      channel: payload.channel,
      priority: payload.priority,
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'Active',
    };
    setAnnouncements((prev) => [newItem, ...prev]);
    pushNotification(`New announcement: ${newItem.title}`, `Audience: ${newItem.audience}`, '/notifications');
    logActivity('Published announcement', newItem.title, 'bi-megaphone-fill', 'info');
    showToast('Announcement published successfully.');
  };

  const toggleAnnouncementStatus = (annId) => {
    const target = announcements.find((a) => a.id === annId);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Archived' : 'Active';
    setAnnouncements((prev) =>
      prev.map((item) => (item.id === annId ? { ...item, status: nextStatus } : item))
    );
    showToast(`Announcement marked ${nextStatus}.`);
  };

  const deleteAnnouncement = (annId) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== annId));
    showToast('Announcement removed.', 'danger');
  };

  /* ---------- Feedback & Complaints Actions ---------- */
  const updateFeedback = (fbkId, nextStatus, adminNote) => {
    const target = feedbacks.find((f) => f.id === fbkId);
    setFeedbacks((prev) =>
      prev.map((item) =>
        item.id === fbkId
          ? { ...item, status: nextStatus, adminNote: adminNote ?? item.adminNote }
          : item
      )
    );
    logActivity(
      'Updated complaint status',
      `${target ? target.subject : fbkId} marked ${nextStatus}.`,
      'bi-chat-left-text-fill',
      nextStatus === 'Resolved' ? 'success' : 'warning'
    );
    showToast(`Ticket ${fbkId} updated to ${nextStatus}.`);
  };

  /* ---------- Notification Actions ---------- */
  const markNotificationRead = (notId) => {
    setNotifications((prev) => prev.map((n) => (n.id === notId ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.');
  };

  /* ---------- Profile, Settings & Auth ---------- */
  const updateAdminProfile = (updates) => {
    setAdminProfile((prev) => ({ ...prev, ...updates }));
    logActivity('Updated admin profile', 'Profile contact information saved.', 'bi-person-gear', 'navy');
    showToast('Admin profile saved.');
  };

  const updateAdminSettings = (updates) => {
    setAdminSettings((prev) => ({ ...prev, ...updates }));
    showToast('Account settings updated.');
  };

  const logout = () => {
    setIsSignedIn(false);
  };

  const signIn = (email) => {
    if (email && email.trim()) {
      setAdminProfile((prev) => ({
        ...prev,
        email: email.trim(),
        lastLogin: new Date().toLocaleString(),
      }));
    }
    setIsSignedIn(true);
    showToast('Signed in to Vyapaar Mitra Admin Console.');
  };

  /* ---------- Derived Summary Counts ---------- */
  const summary = useMemo(() => {
    const pendingBusinesses = businesses.filter((b) => b.status === 'Pending').length;
    const approvedBusinesses = businesses.filter((b) => b.status === 'Approved').length;
    const rejectedBusinesses = businesses.filter((b) => b.status === 'Rejected').length;
    const openComplaints = feedbacks.filter((f) => f.status !== 'Resolved').length;
    const unreadNotifications = notifications.filter((n) => !n.read).length;
    const openAiFailures = failedAiRequests.filter((r) => r.status === 'Open').length;
    const pendingAiReports = reportedResponses.filter((r) => r.status === 'Pending Review').length;

    return {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'Active').length,
      totalBusinesses: businesses.length,
      pendingBusinesses,
      approvedBusinesses,
      rejectedBusinesses,
      totalAiRequests: aiStats.totalRequests,
      openComplaints,
      unreadNotifications,
      openAiFailures,
      pendingAiReports,
    };
  }, [users, businesses, feedbacks, notifications, failedAiRequests, reportedResponses, aiStats]);

  const value = {
    isSignedIn,
    adminProfile,
    adminSettings,
    users,
    businesses,
    categories,
    aiStats,
    advisoryCategories,
    failedAiRequests,
    reportedResponses,
    userGrowthSeries,
    businessGrowthSeries,
    aiUsageTrendSeries,
    districtSummary,
    announcements,
    feedbacks,
    activities,
    notifications,
    toast,
    summary,
    setUsers,
    setBusinesses,
    setCategories,
    setAiStats,
    setAdvisoryCategories,
    setFailedAiRequests,
    setReportedResponses,
    setUserGrowthSeries,
    setBusinessGrowthSeries,
    setAiUsageTrendSeries,
    setDistrictSummary,
    setAnnouncements,
    setFeedbacks,
    setActivities,
    setNotifications,
    showToast,
    dismissToast,
    toggleUserStatus,
    updateBusiness,
    deleteBusiness,
    verifyBusiness,
    addCategory,
    updateCategory,
    deleteCategory,
    updateAiRequestStatus,
    updateReportedResponse,
    publishAnnouncement,
    toggleAnnouncementStatus,
    deleteAnnouncement,
    updateFeedback,
    markNotificationRead,
    markAllNotificationsRead,
    updateAdminProfile,
    updateAdminSettings,
    logout,
    signIn,
  };

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

/**
 * Convenience hook to consume Vyapaar Mitra admin state and actions.
 */
export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error('useAdminData must be used inside AdminDataProvider');
  }
  return ctx;
}
