/**
 * Empty initial state defaults for Vyapaar Mitra Admin Dashboard.
 * All mock/placeholder records have been removed. Populate these via backend APIs.
 */

export const INITIAL_ADMIN_PROFILE = {
  name: '',
  email: '',
  phone: '',
  role: 'Administrator',
  designation: '',
  jurisdiction: '',
  joinedDate: '',
  lastLogin: '',
};

export const INITIAL_ADMIN_SETTINGS = {
  emailNotifications: false,
  verificationAlerts: false,
  aiFailureAlerts: false,
  weeklyDigest: false,
  twoFactorAuth: false,
  autoFlagAiResponses: false,
  sessionTimeoutMinutes: '30',
  defaultLanguage: 'English',
  dateFormat: 'DD MMM YYYY',
};

export const INITIAL_CATEGORIES = [];

export const INITIAL_USERS = [];

export const INITIAL_BUSINESSES = [];

export const INITIAL_AI_STATS = {
  totalRequests: 0,
  avgResponseTimeSec: 0,
  successRate: 0,
};

export const INITIAL_ADVISORY_CATEGORIES = [];

export const INITIAL_FAILED_AI_REQUESTS = [];

export const INITIAL_REPORTED_RESPONSES = [];

export const INITIAL_ANNOUNCEMENTS = [];

export const INITIAL_FEEDBACKS = [];

export const INITIAL_ACTIVITIES = [];

export const INITIAL_NOTIFICATIONS = [];

export const USER_GROWTH_SERIES = [];

export const BUSINESS_GROWTH_SERIES = [];

export const AI_USAGE_TREND_SERIES = [];

export const DISTRICT_SUMMARY_DATA = [];
