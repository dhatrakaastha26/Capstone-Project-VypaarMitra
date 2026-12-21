/**
 * Empty initial state defaults for Customer Dashboard.
 * All mock/placeholder records have been removed. Populate these via backend APIs.
 */

export const INITIAL_USER_PROFILE = {
  id: '',
  fullName: '',
  phone: '',
  email: '',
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
  openingHours: '',
  upiEnabled: false,
  description: '',
  productsOffered: [],
};

export const MONTHLY_PERFORMANCE_SERIES = [];

export const INITIAL_TRANSACTIONS = [];

export const AI_SUGGESTED_QUESTIONS = [
  'How can I increase profit during the next harvest season?',
  'Which government loan suits a small rural shop expansion?',
  'How do I reduce stock waste on daily inventory?',
  'What local products have rising demand in my district?',
];

export const INITIAL_AI_MESSAGES = [];

export const INITIAL_RECOMMENDATIONS = [];

export const INITIAL_SCHEMES = [];

export const LOCAL_MARKET_TRENDS = [];

export const LOCAL_OPPORTUNITIES = [];

export const SEASONAL_CALENDAR = [];

export const INITIAL_RESOURCES = [];

export const INITIAL_NOTIFICATIONS = [];

export const INITIAL_SETTINGS = {
  language: 'en',
  currency: 'INR (₹)',
  smsAlerts: false,
  whatsappDigest: false,
  schemeDeadlines: false,
  aiWeeklySummary: false,
  compactNumbers: false,
};
