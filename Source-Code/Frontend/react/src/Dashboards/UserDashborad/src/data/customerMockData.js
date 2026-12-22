/**
 * Empty initial state defaults for Customer Dashboard.
 * All mock/placeholder records have been removed. Populate these via backend APIs.
 */

export const DEFAULT_ACCOUNT_PASSWORD = 'Entrepreneur@123';

export const INITIAL_USER_PROFILE = {
  id: '',
  fullName: '',
  phone: '',
  phoneVerified: false,
  email: '',
  emailVerified: false,
  village: '',
  taluka: '',
  district: '',
  state: '',
  pincode: '',
  preferredLanguage: 'en',
  kycStatus: 'Pending',
  udyamNumber: '',
  memberSince: '',
};

export const INITIAL_BUSINESS = {
  id: '',
  name: '',
  category: '',
  ownerName: '',
  status: 'Pending', // Verified | Pending | Rejected
  registrationType: '',
  establishedYear: '',
  employeesCount: '',
  village: '',
  taluka: '',
  district: '',
  state: '',
  pincode: '',
  gstNumber: '',
  phone: '',
  email: '',
  openingHours: '',
  upiEnabled: false,
  description: '',
  productsOffered: [],
};

export const MONTHLY_PERFORMANCE_SERIES = [];

export const INITIAL_TRANSACTIONS = [];

export const INITIAL_AI_MESSAGES = [];

export const INITIAL_RECOMMENDATIONS = [];

export const INITIAL_SCHEMES = [];

export const LOCAL_MARKET_TRENDS = [];

export const LOCAL_OPPORTUNITIES = [];

export const SEASONAL_CALENDAR = [];

export const INITIAL_RESOURCES = [];

export const INITIAL_NOTIFICATIONS = [];

export const INITIAL_FEEDBACKS = [];

export const INITIAL_SETTINGS = {
  language: 'en',
  currency: 'INR (₹)',
  smsAlerts: false,
  whatsappDigest: false,
  schemeDeadlines: false,
  aiWeeklySummary: false,
  compactNumbers: false,
};
