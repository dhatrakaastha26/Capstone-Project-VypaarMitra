import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'vm_token';
export const USER_STORAGE_KEY = 'vm_user';
export const AUTH_EXPIRED_EVENT = 'vm:auth-expired';
export const AUTH_CLEARED_EVENT = 'vm:auth-cleared';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const API_BASE_URL = String(rawBaseUrl).trim().replace(/\/+$/, '');

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export const clearAuthHeader = () => {
  if (api?.defaults?.headers?.common) {
    delete api.defaults.headers.common.Authorization;
    delete api.defaults.headers.common.authorization;
  }
};

/**
 * Single centralized Axios instance for all Vyapaar Mitra backend calls.
 * Never prints tokens or secrets; broadcasts AUTH_EXPIRED_EVENT on protected 401 responses.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_EXEMPT_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl = String(error?.config?.url || '');
    const isExempt = AUTH_EXEMPT_PATHS.some((p) => reqUrl.includes(p));

    if (status === 401 && !isExempt && getStoredToken()) {
      setStoredToken('');
      clearAuthHeader();
      try {
        localStorage.removeItem(USER_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(AUTH_EXPIRED_EVENT, {
            detail: { message: error?.response?.data?.message || 'Session expired. Please login again.' },
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

/** Extracts a safe, user-friendly message from any Axios / network / backend error. */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
    return null;
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (!error?.response) {
    return 'Unable to reach the server. Please verify the backend is running.';
  }
  return fallback;
}

const cleanParams = (params = {}) => {
  const out = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') out[k] = v;
  }
  return out;
};

/* ==========================================================================
   1. AUTHENTICATION (/api/auth)
   ========================================================================== */
export const authApi = {
  register: (payload) => api.post('/api/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/api/auth/login', payload).then((r) => r.data),
  forgotPassword: (email) => api.post('/api/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/api/auth/reset-password', payload).then((r) => r.data),
};

/* ==========================================================================
   2. USERS, ONBOARDING & DASHBOARD (/api/users)
   ========================================================================== */
export const userApi = {
  getProfile: (config) => api.get('/api/users/profile', config).then((r) => r.data),
  updateProfile: (payload) => api.put('/api/users/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/api/users/change-password', payload).then((r) => r.data),
  updateOnboarding: (payload) => api.put('/api/users/onboarding', payload).then((r) => r.data),
  getWorkspace: (config) => api.get('/api/users/workspace', config).then((r) => r.data),
  getDashboard: (config) => api.get('/api/users/dashboard', config).then((r) => r.data),
  adminTest: () => api.get('/api/users/admin-test').then((r) => r.data),
};

/* ==========================================================================
   3. BUSINESS MANAGEMENT (/api/business)
   ========================================================================== */
export const businessApi = {
  register: (payload) => api.post('/api/business/register', payload).then((r) => r.data),
  listMine: (params, config) =>
    api.get('/api/business/my-businesses', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getById: (id, config) => api.get(`/api/business/${id}`, config).then((r) => r.data),
  update: (id, payload) => api.put(`/api/business/${id}`, payload).then((r) => r.data),
  softDelete: (id) => api.delete(`/api/business/${id}`).then((r) => r.data),
};

/* ==========================================================================
   4. ADMIN DASHBOARD (/api/admin)
   ========================================================================== */
export const adminApi = {
  getDashboardStats: (config) => api.get('/api/admin/dashboard-stats', config).then((r) => r.data),
  listUsers: (params, config) =>
    api.get('/api/admin/users', { ...config, params: cleanParams(params) }).then((r) => r.data),
  updateUserStatus: (id, isActive) =>
    api.patch(`/api/admin/users/${id}/status`, { isActive }).then((r) => r.data),
  listBusinesses: (params, config) =>
    api.get('/api/admin/businesses', { ...config, params: cleanParams(params) }).then((r) => r.data),
  listPendingBusinesses: (params, config) =>
    api.get('/api/admin/businesses/pending', { ...config, params: cleanParams(params) }).then((r) => r.data),
  updateBusinessVerification: (id, verificationStatus) =>
    api.put(`/api/admin/businesses/${id}/verification`, { verificationStatus }).then((r) => r.data),
  listFeedback: (params, config) =>
    api.get('/api/admin/feedback', { ...config, params: cleanParams(params) }).then((r) => r.data),
  updateFeedbackStatus: (id, payload) =>
    api.patch(`/api/admin/feedback/${id}/status`, payload).then((r) => r.data),
  updateFeedbackVisibility: (id, isPublic) =>
    api.patch(`/api/admin/feedback/${id}/visibility`, { isPublic }).then((r) => r.data),
};

/* ==========================================================================
   5. FINANCE & DETERMINISTIC FORECAST (/api/finance)
   ========================================================================== */
export const financeApi = {
  add: (payload) => api.post('/api/finance/add', payload).then((r) => r.data),
  addDailySummary: (payload) => api.post('/api/finance/daily-summary', payload).then((r) => r.data),
  listRecords: (params, config) =>
    api.get('/api/finance/records', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getSummary: (businessId, config) =>
    api.get('/api/finance/summary', { ...config, params: { businessId } }).then((r) => r.data),
  getMonthlyReport: (businessId, year, config) =>
    api.get('/api/finance/monthly-report', { ...config, params: { businessId, year } }).then((r) => r.data),
  getForecast: (businessId, months = 3, config) =>
    api.get('/api/finance/forecast', { ...config, params: { businessId, months } }).then((r) => r.data),
  getSalesPrediction: (businessId, { days = 7, retrain = false } = {}, config) =>
    api
      .get('/api/finance/sales-prediction', {
        ...config,
        params: cleanParams({
          businessId,
          days,
          retrain: retrain ? 'true' : undefined,
        }),
        timeout: 60000,
      })
      .then((r) => r.data),
  trainSalesPrediction: (businessId, days = 7) =>
    api
      .post('/api/finance/sales-prediction/train', { businessId, days }, { timeout: 60000 })
      .then((r) => r.data),
  update: (id, payload) => api.put(`/api/finance/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/api/finance/${id}`).then((r) => r.data),
};

/* ==========================================================================
   6. GOVERNMENT SCHEMES & ELIGIBILITY (/api/schemes)
   ========================================================================== */
export const schemeApi = {
  list: (params, config) =>
    api.get('/api/schemes', { ...config, params: cleanParams(params) }).then((r) => r.data),
  recommended: (params, config) =>
    api.get('/api/schemes/recommended', { ...config, params: cleanParams(params) }).then((r) => r.data),
  search: (params, config) =>
    api.get('/api/schemes/search', { ...config, params: cleanParams(params) }).then((r) => r.data),
  listSaved: (params, config) =>
    api.get('/api/schemes/saved', { ...config, params: cleanParams(params) }).then((r) => r.data),
  save: (id) => api.post(`/api/schemes/save/${id}`).then((r) => r.data),
  unsave: (id) => api.delete(`/api/schemes/saved/${id}`).then((r) => r.data),
  getById: (id, config) => api.get(`/api/schemes/${id}`, config).then((r) => r.data),
  create: (payload) => api.post('/api/schemes', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/api/schemes/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/api/schemes/${id}`).then((r) => r.data),
  adminList: (config) => api.get('/api/schemes/admin/all', config).then((r) => r.data),
  updateStatus: (id, status) => api.patch(`/api/schemes/${id}/status`, { status }).then((r) => r.data),
  updateConditions: (id, conditions) =>
    api.put(`/api/schemes/${id}/conditions`, { conditions }).then((r) => r.data),
  linkDocuments: (id, documentIds) =>
    api.put(`/api/schemes/${id}/documents`, { documentIds }).then((r) => r.data),
  checkEligibility: (id, payload) =>
    api.post(`/api/schemes/${id}/check-eligibility`, payload, { timeout: 60000 }).then((r) => r.data),
  eligibilityHistory: (config) =>
    api.get('/api/schemes/eligibility/history', config).then((r) => r.data),
  askRag: (payload) =>
    api.post('/api/schemes/rag/ask', payload, { timeout: 60000 }).then((r) => r.data),
};

/* ==========================================================================
   6b. ADMIN KNOWLEDGE BASE (/api/admin/knowledge-base)
   ========================================================================== */
export const knowledgeBaseApi = {
  getOverview: (config) =>
    api.get('/api/admin/knowledge-base/overview', config).then((r) => r.data),
  listDocuments: (params, config) =>
    api.get('/api/admin/knowledge-base/documents', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getDocument: (id, config) =>
    api.get(`/api/admin/knowledge-base/documents/${id}`, config).then((r) => r.data),
  uploadDocument: (formData) =>
    api
      .post('/api/admin/knowledge-base/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      .then((r) => r.data),
  updateMetadata: (id, payload) =>
    api.put(`/api/admin/knowledge-base/documents/${id}`, payload).then((r) => r.data),
  replaceFile: (id, formData) =>
    api
      .post(`/api/admin/knowledge-base/documents/${id}/replace`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      .then((r) => r.data),
  retryProcessing: (id) =>
    api.post(`/api/admin/knowledge-base/documents/${id}/retry`, {}, { timeout: 60000 }).then((r) => r.data),
  verifyDocument: (id, payload) =>
    api.patch(`/api/admin/knowledge-base/documents/${id}/verify`, payload).then((r) => r.data),
  updateLifecycle: (id, lifecycleStatus) =>
    api.patch(`/api/admin/knowledge-base/documents/${id}/lifecycle`, { lifecycleStatus }).then((r) => r.data),
  deleteDocument: (id) =>
    api.delete(`/api/admin/knowledge-base/documents/${id}`).then((r) => r.data),
};

/* ==========================================================================
   7. AI ADVISOR, CONVERSATIONS & SHARED MEMORIES (/api/ai)
   ========================================================================== */
export const aiApi = {
  ask: (payload) => api.post('/api/ai/ask', payload, { timeout: 60000 }).then((r) => r.data),
  createConversation: (payload) => api.post('/api/ai/conversations', payload).then((r) => r.data),
  listConversations: (params, config) =>
    api.get('/api/ai/conversations', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getConversation: (id, config) => api.get(`/api/ai/conversations/${id}`, config).then((r) => r.data),
  getMessages: (id, params, config) =>
    api.get(`/api/ai/conversations/${id}/messages`, { ...config, params: cleanParams(params) }).then((r) => r.data),
  sendMessage: (id, payload) =>
    api.post(`/api/ai/conversations/${id}/messages`, payload, { timeout: 60000 }).then((r) => r.data),
  translate: (texts, targetLanguage) =>
    api.post('/api/ai/translate', { texts, targetLanguage }, { timeout: 45000 }).then((r) => r.data),
  updateConversation: (id, payload) => api.patch(`/api/ai/conversations/${id}`, payload).then((r) => r.data),
  deleteConversation: (id) => api.delete(`/api/ai/conversations/${id}`).then((r) => r.data),
  listMemories: (params, config) =>
    api.get('/api/ai/memories', { ...config, params: cleanParams(params) }).then((r) => r.data),
  createMemory: (payload) => api.post('/api/ai/memories', payload).then((r) => r.data),
  getMemory: (id, config) => api.get(`/api/ai/memories/${id}`, config).then((r) => r.data),
  updateMemory: (id, payload) => api.put(`/api/ai/memories/${id}`, payload).then((r) => r.data),
  confirmMemory: (id) => api.post(`/api/ai/memories/${id}/confirm`).then((r) => r.data),
  deleteMemory: (id) => api.delete(`/api/ai/memories/${id}`).then((r) => r.data),
};

/* ==========================================================================
   8. BUSINESS IDEAS & EVALUATIONS (/api/ideas)
   ========================================================================== */
export const ideaApi = {
  generate: (payload) => api.post('/api/ideas/generate', payload, { timeout: 60000 }).then((r) => r.data),
  create: (payload) => api.post('/api/ideas', payload).then((r) => r.data),
  list: (params, config) =>
    api.get('/api/ideas', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getById: (id, config) => api.get(`/api/ideas/${id}`, config).then((r) => r.data),
  update: (id, payload) => api.put(`/api/ideas/${id}`, payload).then((r) => r.data),
  getEvaluations: (id, params, config) =>
    api.get(`/api/ideas/${id}/evaluations`, { ...config, params: cleanParams(params) }).then((r) => r.data),
  evaluate: (id, payload) => api.post(`/api/ideas/${id}/evaluate`, payload, { timeout: 60000 }).then((r) => r.data),
  convertToBusiness: (id, payload) =>
    api.post(`/api/ideas/${id}/convert-to-business`, payload).then((r) => r.data),
  archive: (id) => api.delete(`/api/ideas/${id}`).then((r) => r.data),
  permanentDelete: (id) =>
    api.delete(`/api/ideas/${id}/permanent`, { data: { confirmPermanentDelete: true } }).then((r) => r.data),
};

/* ==========================================================================
   9. MARKET ANALYSIS (/api/market)
   ========================================================================== */
export const marketApi = {
  analyze: (payload) => api.post('/api/market/analyze', payload, { timeout: 45000 }).then((r) => r.data),
  list: (params, config) =>
    api.get('/api/market/analyses', { ...config, params: cleanParams(params) }).then((r) => r.data),
  getById: (id, config) => api.get(`/api/market/analyses/${id}`, config).then((r) => r.data),
};

/* ==========================================================================
   10. IN-APP NOTIFICATIONS (/api/notifications)
   ========================================================================== */
export const notificationApi = {
  list: (params, config) =>
    api.get('/api/notifications', { ...config, params: cleanParams(params) }).then((r) => r.data),
  unreadCount: (config) => api.get('/api/notifications/unread-count', config).then((r) => r.data),
  markAllRead: () => api.patch('/api/notifications/read-all').then((r) => r.data),
  markRead: (id) => api.patch(`/api/notifications/${id}/read`).then((r) => r.data),
  remove: (id) => api.delete(`/api/notifications/${id}`).then((r) => r.data),
};

/* ==========================================================================
   11. CUSTOMER FEEDBACK & PUBLIC TESTIMONIALS (/api/feedback)
   ========================================================================== */
export const feedbackApi = {
  getPublic: (limit = 6, config) =>
    api.get('/api/feedback/public', { ...config, params: { limit } }).then((r) => r.data),
  submit: (payload) => api.post('/api/feedback', payload).then((r) => r.data),
  listMine: (params, config) =>
    api.get('/api/feedback/my', { ...config, params: cleanParams(params) }).then((r) => r.data),
};

export default api;
