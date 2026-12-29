# Vyapaar Mitra — React Frontend Integration Guide (v2)

> **Base URL (dev):** `http://localhost:8000` (`VITE_API_BASE_URL`)  
> **Endpoint Reference:** [API_DOCUMENTATION.md](API_DOCUMENTATION.md) (**71** `/api/*` endpoints)  
> **Scope:** Reference guide for future React integration. **No frontend files were modified.**

---

## 1. Essential Frontend Rules

1. **Always use UUID `id`**, never `_id`.
2. **All entrepreneurs share role `"customer"`** (`"admin"` is separate). Business Management visibility is controlled by **`workspace.hasActiveBusiness`** / **`dashboard.journeyContext.businessManagementAvailable`** (actual active registered businesses), **never** by `onboardingJourney`.
3. **Auth & `tokenVersion`:** Store `token` & `user`. On `401` (including invalidated sessions after password change/reset/deactivation), clear token and redirect to login. Do **not** log out on `503` or `429`.
4. **Password reset:** `POST /api/auth/forgot-password` emails a single-use link to `${FRONTEND_URL}/reset-password?token=<rawToken>`. Build a React route reading `?token=` and calling `POST /api/auth/reset-password` with `{ token, newPassword }`.
5. **Six languages:** Use exact values `["English", "Marathi", "Hindi", "Gujarati", "Tamil", "Telugu"]`. Persist via `PUT /api/users/onboarding` (`preferredLanguage`) and pass on AI/idea/market requests.
6. **Nested `business.address`:** Send/read `{ village, taluka, district, state, pincode }`.
7. **Finance & forecasts:** Amounts are JSON **numbers**. Use `"Bank Transfer"` (with a space). Monthly reports and forecasts use **IST (`Asia/Kolkata`)**. Display `forecast` values clearly as **estimates** (`isEstimate: true`, `disclaimer`, `limitations`). Hide Edit/Delete on `DailySummary` rows. Show `businessStatus: "Inactive"` badge for historical finance rows from soft-deleted businesses.
8. **Dashboard no-data state:** `dashboard.financialSummary === null` means no active business (not an error); `{ status: "no_data" }` means active business exists with 0 recorded transactions (do not show `₹0` profit as if tracked).
9. **Ideas archive vs. permanent delete:** `DELETE /api/ideas/:id` **archives** safely. Permanent deletion requires `DELETE /api/ideas/:id/permanent` with `{ confirmPermanentDelete: true }` after an explicit user confirmation modal.
10. **AI conversations & shared memories:** Maintain separate thread selectors per `advisorType` (`BusinessAdvisor`, `IdeaGenerator`, `IdeaEvaluator`, `MarketAnalyst`). Do not allow posting into `isArchived: true` threads (`400`). Clearly badge `UserConfirmed`/`UserEdited` (`isConfirmed: true`) vs `AIInferred` memories and provide Confirm/Edit/Delete buttons.
11. **Market analysis honesty:** Check `dataAvailability` (`LiveData`, `CachedData`, `PartialData`, `Unavailable`). When `Unavailable` or `marketMetrics === null`, display `limitations` clearly and never imply live statistics.
12. **No aggressive polling:** Read `unreadCount` from `GET /api/users/dashboard` or `GET /api/users/workspace`, and fetch `/api/notifications` when opening the bell dropdown.
13. **Rate limits (`429`):** Respect `Retry-After` header and show a friendly wait message on auth, reset, and AI buttons (disable submit while request is in flight).
14. **Pagination:** Use `?page=1&limit=20` and `pagination.hasMore`. On `GET /api/admin/users`, `totalCustomers` is the DB-wide customer total.

---

## 2. Shared Axios Client (`src/api/apiClient.js`)

```javascript
import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 25000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("vm_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message || "Something went wrong. Please try again.";
    const retryAfter = error.response?.headers?.["retry-after"];

    // Clear session on 401 except login; never log out on 429 or 503
    if (status === 401 && !error.config?.url?.includes("/api/auth/login")) {
      localStorage.removeItem("vm_token");
      localStorage.removeItem("vm_user");
      window.dispatchEvent(new Event("vm:auth-expired"));
    }

    return Promise.reject({ status, message, retryAfter, raw: error });
  }
);

export default apiClient;
```

---

## 3. Core API Helper Snippets

```javascript
import apiClient from "./apiClient";

export const AI_LANGUAGES = [
  "English",
  "Marathi",
  "Hindi",
  "Gujarati",
  "Tamil",
  "Telugu",
];

// Onboarding & Unified Customer Dashboard
export const saveOnboarding = (payload) =>
  apiClient.put("/api/users/onboarding", payload).then((r) => r.data);

export const getWorkspace = () =>
  apiClient.get("/api/users/workspace").then((r) => r.data.workspace);

export const getCustomerDashboard = () =>
  apiClient.get("/api/users/dashboard").then((r) => r.data.dashboard);

// Password Reset
export const requestPasswordReset = (email) =>
  apiClient.post("/api/auth/forgot-password", { email }).then((r) => r.data);

export const confirmPasswordReset = (token, newPassword) =>
  apiClient.post("/api/auth/reset-password", { token, newPassword }).then((r) => r.data);

// Ideas & Conversion
export const generateIdeas = (payload) =>
  apiClient.post("/api/ideas/generate", payload, { timeout: 30000 }).then((r) => r.data);

export const evaluateIdea = (ideaId, payload) =>
  apiClient.post(`/api/ideas/${ideaId}/evaluate`, payload, { timeout: 30000 }).then((r) => r.data);

export const archiveIdea = (ideaId) =>
  apiClient.delete(`/api/ideas/${ideaId}`).then((r) => r.data);

export const deleteIdeaPermanently = (ideaId) =>
  apiClient
    .delete(`/api/ideas/${ideaId}/permanent`, {
      data: { confirmPermanentDelete: true },
    })
    .then((r) => r.data);

export const convertIdeaToBusiness = (ideaId, payload) =>
  apiClient.post(`/api/ideas/${ideaId}/convert-to-business`, payload).then((r) => r.data);

// Deterministic Forecast
export const getFinanceForecast = (businessId, months = 3) =>
  apiClient.get("/api/finance/forecast", { params: { businessId, months } }).then((r) => r.data);

// Scheme Eligibility (pass businessId OR ideaId, not both)
export const getRecommendedSchemes = (params = {}) =>
  apiClient.get("/api/schemes/recommended", { params }).then((r) => r.data);

// AI Conversations & Shared Memories
export const createConversation = (payload) =>
  apiClient.post("/api/ai/conversations", payload).then((r) => r.data.conversation);

export const askBusinessAdvisor = (payload) =>
  apiClient.post("/api/ai/ask", payload, { timeout: 30000 }).then((r) => r.data);

export const listMemories = (params = {}) =>
  apiClient.get("/api/ai/memories", { params }).then((r) => r.data);

export const confirmMemory = (id) =>
  apiClient.post(`/api/ai/memories/${id}/confirm`).then((r) => r.data.memory);

// Market Analysis (pass businessId OR ideaId, not both)
export const analyzeMarket = (payload) =>
  apiClient.post("/api/market/analyze", payload, { timeout: 30000 }).then((r) => r.data);

// Notifications
export const getNotifications = (params = {}) =>
  apiClient.get("/api/notifications", { params }).then((r) => r.data);

export const markAllNotificationsRead = () =>
  apiClient.patch("/api/notifications/read-all").then((r) => r.data);
```

---

## 4. Environment Variable Setup (Frontend)

```env
VITE_API_BASE_URL=http://localhost:8000
```
Ensure backend `.env` includes matching `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` (especially in production).
