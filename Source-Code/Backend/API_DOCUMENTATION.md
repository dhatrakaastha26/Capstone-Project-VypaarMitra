# Vyapaar Mitra — Complete Backend API Documentation (v2)

> **Base URL (local dev):** `http://localhost:8000` (configured via `PORT`)  
> **Database:** Neon PostgreSQL via Prisma `7.10.1` (`@prisma/adapter-pg` + `pg`)  
> **Auth:** JWT Bearer token (`Authorization: Bearer <token>`) with `tokenVersion` revocation  
> **Total `/api/*` endpoints:** **71** *(plus `GET /` plain-text check)*  
> **ID format:** Standard UUID strings (`id` — never `_id`)  
> **Deployment status:** Code implemented & offline-verified. Consolidated migration `20261225100700_full_v2_architecture` is prepared locally and **not yet deployed** to Neon.

---

## Global Conventions

- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <jwt_token>` (protected routes).
- **Responses:** Success `{ "success": true, ... }` | Error `{ "success": false, "message": "<reason>" }`.
- **Status Codes:** `400` (validation/bad UUID/invalid enum/malformed JSON/archived thread/invalid pagination), `401` (missing/invalid/expired/revoked JWT or inactive user), `403` (missing `admin` role, inactive user login, or disallowed CORS origin), `404` (not found, not owned, or inactive business), `409` (duplicate email / already converted idea / FK conflict), `429` (rate limit exceeded + `Retry-After` header), `500` (unexpected/AI upstream error), `503` (DB or SMTP unavailable).
- **Rate Limiting (in-memory single-instance defaults, configurable via env):**
  - Auth (`/register`, `/login`): `RATE_LIMIT_AUTH_MAX=20` per `RATE_LIMIT_WINDOW_MS=900000` (15 min)
  - Password Reset (`/forgot-password`, `/reset-password`): `RATE_LIMIT_RESET_MAX=5` per 15 min
  - AI/Groq (`/api/ai/ask`, `/api/ideas/generate`, `/api/ideas/:id/evaluate`, `/api/market/analyze`): `RATE_LIMIT_AI_MAX=15` per 15 min
- **CORS:** Restricted to `CORS_ALLOWED_ORIGINS` / `FRONTEND_URL` in production (never `*`). In development, localhost/127.0.0.1 ports `5173` and `3000` are also allowed.
- **Optional Pagination:** `?page=1&limit=20` (`limit` `1–100`, default cap `100` when omitted). Adds `pagination: { page, limit, hasMore }`.
- **Six Supported Languages:** `English` (default when omitted), `Marathi`, `Hindi`, `Gujarati`, `Tamil`, `Telugu`. Case-insensitive & trimmed; invalid/empty/`null`/non-string returns `400`.
- **Non-API Root:** `GET /` (Public) → `200 OK` plain text `"Vyapaar Mitra Backend is Running!"`.

---

## 1. Authentication (`/api/auth`) — 4 Endpoints (Public)

| Method & Path | Rate Limit | Request Body / Notes | Success Response |
|---|---|---|---|
| `POST /api/auth/register` | Auth | `{ name (2–50), email (normalized), password (8–128), phone (Indian 10-digit) }`. Creates `customer` only; embeds `tokenVersion` in JWT. | `201` `{ success, message, token, user }` |
| `POST /api/auth/login` | Auth | `{ email, password }`. Blocks inactive accounts (`403`); embeds `tokenVersion` in JWT. | `200` `{ success, message, token, user }` |
| `POST /api/auth/forgot-password` | Reset | `{ email }`. Checks SMTP first (`503` if unconfigured). Stores SHA-256 hash only; invalidates prior unused tokens; emails single-use link; generic response prevents account enumeration. | `200` `{ success, message }` |
| `POST /api/auth/reset-password` | Reset | `{ token, newPassword (8–128) }`. Atomically claims single-use unexpired token in `$transaction`, updates password, increments `tokenVersion` (revokes old JWTs). | `200` `{ success, message }` |

---

## 2. Users, Onboarding & Customer Dashboard (`/api/users`) — 7 Endpoints

| Method & Path | Auth | Request / Response |
|---|---|---|
| `GET /api/users/profile` | Protected | Reuses `req.user` (0 extra DB queries). Returns `200` `{ success, user }`. Never includes `password` or `tokenVersion`. |
| `PUT /api/users/profile` | Protected | `{ name?, phone? }`. Returns `200` `{ success, message, user }`. |
| `PUT /api/users/change-password` | Protected | `{ currentPassword, newPassword }`. Increments `tokenVersion` (revokes old JWTs). Frontend must clear token & redirect to login. `200` `{ success, message }`. |
| `PUT /api/users/onboarding` | Protected | `{ onboardingJourney?: "ExistingBusiness" \| "HasIdea" \| "NeedIdea", preferredLanguage?: SupportedLanguage }`. Preference only — never gates access. Sets `onboardingCompletedAt` once. `200` `{ success, message, onboarding }`. |
| `GET /api/users/workspace` | Protected | Single SQL query returning `{ hasActiveBusiness, activeBusinessCount, ideaCount, unreadNotificationCount, onboardingJourney, preferredLanguage }`. |
| `GET /api/users/dashboard` | Protected | Full customer dashboard tailored to all 3 journeys (`ExistingBusiness`, `HasIdea`, `NeedIdea`). Returns `{ profile, journeyContext, overview, ideas (top 5 w/ latestEvaluation), businesses (top 5), financialSummary (null if no active business; { status: "no_data" } if 0 Finance rows; actual IST totals + 6-mo monthlyPerformance otherwise), marketAnalyses (top 5), governmentSchemes (top 5 saved), notifications ({ unreadCount, items }), recentAdvisorActivity (top 5, no transcripts) }`. Uses `req.user.id` only; zero Groq calls. |
| `GET /api/users/admin-test` | Admin | `200` `{ success, message }`. |

---

## 3. Business Management (`/api/business`) — 5 Endpoints (Protected)

> Nested `address: { village, taluka, district, state (default "Maharashtra"), pincode (6-digit) }`. `businessType`: `Retail` | `Wholesale` | `Manufacturing` | `Service` | `Other`. `verificationStatus`: `Pending` | `Verified` | `Rejected`. `businessName`: `6–100` chars.

| Method & Path | Notes |
|---|---|
| `POST /api/business/register` | Creates active business in `Pending` state. `201` `{ success, message, business }`. |
| `GET /api/business/my-businesses` | Active owned businesses (optional `?page=&limit=`). `200` `{ success, count, businesses, pagination? }`. |
| `GET /api/business/:id` | Active owned business only (`404` otherwise). `200` `{ success, business }`. |
| `PUT /api/business/:id` | Partial updates including partial `address` (preserves untouched fields). Cannot spoof `ownerId`/`verificationStatus`/`isActive`. `200` `{ success, message, business }`. |
| `DELETE /api/business/:id` | Soft delete (`isActive: false`). Repeat delete returns `404`. `200` `{ success, message }`. |

---

## 4. Admin Dashboard (`/api/admin`) — 6 Endpoints (Protected + Admin Only)

| Method & Path | Notes |
|---|---|
| `GET /api/admin/dashboard-stats` | **Single SQL query** returning DB-wide totals: `totalUsers`, `totalCustomers`, `activeCustomers`, `inactiveCustomers`, `aspiringEntrepreneurs`, `totalBusinesses`, `activeBusinesses`, `inactiveBusinesses`, `pendingBusinesses`, `savedIdeas`, `archivedIdeas`, `totalEvaluations`, `totalMarketAnalyses`, `totalSchemes`, `totalNotifications`, `unreadNotifications`, `totalConversations`. |
| `GET /api/admin/users` | Paginated customers (`role = customer`). `totalCustomers` is the **DB-wide customer total** (not page length). Includes `onboardingJourney`, `preferredLanguage`. Never returns `password`/`tokenVersion`. |
| `PATCH /api/admin/users/:id/status` | `{ isActive: boolean }`. Customer accounts only; rejects `role` edits (`400`) and self-deactivation (`400`). Increments `tokenVersion` on deactivation. |
| `GET /api/admin/businesses` | All businesses (active + inactive) with populated `owner: { id, name, email, phone }`. Paginated. |
| `GET /api/admin/businesses/pending` | Active `Pending` businesses with `owner`. Paginated. |
| `PUT /api/admin/businesses/:id/verification` | `{ verificationStatus: "Verified" \| "Rejected" }`. Active businesses only. Emits `BusinessVerified` / `BusinessRejected` notification safely after commit. |

---

## 5. Finance Management & Deterministic Forecast (`/api/finance`) — 8 Endpoints (Protected)

> Amounts stored as `DECIMAL(12,2)` and returned as JSON **numbers**. `paymentMethod`: `"Cash"` | `"UPI"` | `"Bank Transfer"` | `"Other"`. Monthly reports & forecasts use **IST (`Asia/Kolkata`, UTC+05:30)** calendar months. `add`, `daily-summary`, `summary`, `monthly-report`, `forecast`, `update`, and `delete` strictly require `ownerId === req.user.id` **and** `business.isActive === true`.

| Method & Path | Notes |
|---|---|
| `POST /api/finance/add` | `{ businessId, transactionType: "Income"\|"Expense", category, amount (>=0.01, <=2 decimals), description?, transactionDate?, paymentMethod? }`. `201` `{ success, message, record }`. |
| `POST /api/finance/daily-summary` | `{ businessId, date, totalIncome (>=0), totalExpenses (>=0) }` (at least one `>0`). Creates 1–2 `DailySummary` rows via `createManyAndReturn`. `201` `{ success, message, records }`. |
| `GET /api/finance/records` | User's financial records (paginated), including `business: { id, businessName, isActive }` and `businessStatus: "Active" \| "Inactive"` to clearly distinguish historical records from deactivated businesses. |
| `GET /api/finance/summary?businessId=<uuid>` | Active owned business. `{ totalIncome, totalExpenses, netProfit, status: "Profit" \| "Loss" \| "Break-even" }`. |
| `GET /api/finance/monthly-report?businessId=<uuid>&year=2026` | Active owned business. Year `2000–2100`. 12 IST-bucketed months. |
| `GET /api/finance/forecast?businessId=<uuid>&months=3` | Active owned business. Horizon `1–12` months. **Deterministic (zero Groq):** `insufficient_data` (<2 recorded months), `moving_average` (2 months), or `linear_trend_and_moving_average` (3+ months). Returns `isEstimate: true`, `formula`, `sampleSize`, `missingMonthsCount`, `historicalData`, `forecast`, `limitations`, `disclaimer`. |
| `PUT /api/finance/:id` | Individual records on active owned business only (`DailySummary` rejected `404`). |
| `DELETE /api/finance/:id` | Individual records on active owned business only (`DailySummary` rejected `404`). |

---

## 6. Government Schemes & Eligibility (`/api/schemes`) — 10 Endpoints

| Method & Path | Auth | Notes |
|---|---|---|
| `GET /api/schemes` | Protected | Active schemes (paginated). |
| `GET /api/schemes/recommended` | Protected | Optional `?businessId=` **or** `?ideaId=` (rejects both `400`; keeps first-active-business fallback when omitted; optional `?includeIneligible=true`). Attaches `requiredDocuments` & `eligibilityAssessment` (`"Appears eligible"` \| `"Appears ineligible"` \| `"More information required"`, non-guarantee disclaimer). |
| `GET /api/schemes/search` | Protected | `?keyword=&state=&businessType=&category=&page=&limit=`. |
| `GET /api/schemes/saved` | Protected | Active saved schemes (paginated). |
| `POST /api/schemes/save/:id` | Protected | Idempotent save. Returns `savedSchemes` UUID array. |
| `DELETE /api/schemes/saved/:id` | Protected | Idempotent remove (returns `200` even if unsaved/deleted). Returns `savedSchemes` UUID array (capped at 100). |
| `GET /api/schemes/:id` | Protected | Active scheme details. |
| `POST /api/schemes` | Admin | Create scheme (includes optional `requiredDocuments: string[]`). |
| `PUT /api/schemes/:id` | Admin | Update scheme (includes optional `requiredDocuments`, `isActive`). |
| `DELETE /api/schemes/:id` | Admin | Hard delete (cascades `_SavedSchemes`). |

---

## 7. AI Advisor, Conversations & Shared Memory (`/api/ai`) — 13 Endpoints (Protected)

> Four separate advisor types: `BusinessAdvisor`, `IdeaGenerator`, `IdeaEvaluator`, `MarketAnalyst`.  
> Six memory categories: `UserProfile`, `GoalsAndPlanning`, `Conversation`, `DecisionAndPreference`, `ProgressAndTask`, `BusinessContext`.  
> Provenance: `UserConfirmed` / `UserEdited` (always `confidence: "High"`) vs `AIInferred` (`Low` \| `Medium` \| `High`).  
> Archived conversations reject new messages (`400`). Shared memory retrieval is capped at `8` items per AI request, prioritizing confirmed/edited over inferred. Passwords, tokens, secrets, and authoritative financial totals are blocked from `UserMemory`.

| Method & Path | Rate Limit | Notes |
|---|---|---|
| `POST /api/ai/ask` | AI | `{ businessId, question (<=1000), language?, conversationId? }`. Grounded in authoritative DB `groupBy` finance totals; injects rolling summary + last `8` messages + max `8` shared memories; saves turn & updates summary when `conversationId` supplied; non-blocking optional memory/summary errors. |
| `POST /api/ai/conversations` | — | `{ advisorType, title?, language?, businessId?, ideaId? }`. Verifies ownership of optional links. `201`. |
| `GET /api/ai/conversations` | — | Paginated. Filters: `?advisorType=`, `?isArchived=`, `?includeArchived=true`. |
| `GET /api/ai/conversations/:id/messages` | — | Paginated chronological messages for owned conversation. |
| `GET /api/ai/conversations/:id` | — | Single owned conversation metadata + rolling `summary`. |
| `PATCH /api/ai/conversations/:id` | — | `{ title?, isArchived? }` (rename or archive/unarchive). |
| `DELETE /api/ai/conversations/:id` | — | Deletes owned conversation and cascades `AIMessage`. |
| `GET /api/ai/memories` | — | Paginated. Filters: `?category=`, `?source=`. Includes computed `isConfirmed`. |
| `POST /api/ai/memories` | — | `{ category, label (<=80), content (<=500), sourceAdvisor?, sourceConversationId?, businessId?, ideaId? }`. Saved as `UserConfirmed` (`High`). |
| `GET /api/ai/memories/:id` | — | Single owned memory. |
| `PUT /api/ai/memories/:id` | — | Updates owned memory; sets `UserEdited` (`High`). |
| `POST /api/ai/memories/:id/confirm` | — | Promotes `AIInferred` memory to `UserConfirmed` (`High`). |
| `DELETE /api/ai/memories/:id` | — | **Hard `DELETE`** (no tombstone or history retention). |

---

## 8. Business Ideas & Evaluations (`/api/ideas`) — 10 Endpoints (Protected)

> `status`: `Draft` | `Saved` | `Evaluated` | `Refined` | `ReadyToStart` | `Converted` | `Archived`. Single archive strategy: `status = "Archived"`.

| Method & Path | Rate Limit | Notes |
|---|---|---|
| `POST /api/ideas/generate` | AI | `{ skills?, interests?, budget?, district?, state?, village?, count (1–5), language?, saveIdeas? (default false), conversationId? }`. Supports `IdeaGenerator` conversation persistence + shared memories. |
| `POST /api/ideas` | — | Create manual idea (`estimatedBudget >= 0` optional). `201`. |
| `GET /api/ideas` | — | Paginated. Filters: `?status=`, `?category=`, `?source=Manual\|AIGenerated`, `?includeArchived=true`. |
| `GET /api/ideas/:id/evaluations` | — | Paginated `IdeaEvaluation` history for owned idea. |
| `POST /api/ideas/:id/evaluate` | AI | `{ language?, conversationId? }`. Saves new `IdeaEvaluation` row inside `$transaction` (updates `Draft`/`Saved` → `Evaluated`), supports `IdeaEvaluator` conversation linking + shared memories, emits `IdeaEvaluated` notification. |
| `POST /api/ideas/:id/convert-to-business` | — | Atomic `$transaction` creating `Business` (`Pending`) and setting `convertedBusinessId` + `status: "Converted"`. Guarded `updateMany` + `@unique` prevents duplicate concurrent conversion. Preserves original idea & evaluation history. |
| `DELETE /api/ideas/:id/permanent` | — | **Explicit hard delete** requiring `{ "confirmPermanentDelete": true }`. Cascades evaluations & idea market analyses; leaves any converted `Business` intact. |
| `GET /api/ideas/:id` | — | Owned idea (including archived). |
| `PUT /api/ideas/:id` | — | Update owned idea (blocks direct `status: "Converted"` / `convertedBusinessId` tampering). |
| `DELETE /api/ideas/:id` | — | **Archive only** (`status = "Archived"`, preserves history). |

---

## 9. Market Analysis (`/api/market`) — 3 Endpoints (Protected)

| Method & Path | Rate Limit | Notes |
|---|---|---|
| `POST /api/market/analyze` | AI | `{ businessId? \| ideaId? (strict XOR), language?, includeQualitativeGuidance?, forceRefresh?, conversationId? }`. Checks 24h cache matching `ownerId + targetType + targetId + category + district + state`. Identical cache hit with matching language & no `conversationId` returns `200` without duplicating DB rows. Marks availability strictly as `LiveData` \| `CachedData` \| `PartialData` \| `Unavailable`. Never invents metrics. Supports `MarketAnalyst` conversation persistence + shared memories. |
| `GET /api/market/analyses` | — | Paginated. Optional `?businessId=` or `?ideaId=` (rejects both `400`). |
| `GET /api/market/analyses/:id` | — | Owned single analysis. |

---

## 10. In-App Notifications (`/api/notifications`) — 5 Endpoints (Protected)

| Method & Path | Notes |
|---|---|
| `GET /api/notifications/unread-count` | Indexed unread count. |
| `PATCH /api/notifications/read-all` | Marks all caller's unread notifications read. |
| `GET /api/notifications` | Paginated list (`?isRead=true\|false`) + `unreadCount`. |
| `PATCH /api/notifications/:id/read` | Owner-scoped mark read (idempotent). |
| `DELETE /api/notifications/:id` | Owner-scoped delete. |

*Automatic triggers (non-blocking, duplicate-unread safe):* `BusinessVerified`, `BusinessRejected`, `IdeaEvaluated`, `MarketAnalysisReady`.

---

## 11. Environment Variable Names (No Secret Values)

`PORT`, `NODE_ENV`, `DATABASE_URL` (pooled Neon URL), `DIRECT_URL` (direct unpooled Neon URL), `PG_POOL_MAX`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `GROQ_API_KEY`, `EMAIL_USER`, `EMAIL_APP_PASSWORD`, `PASSWORD_RESET_TOKEN_EXPIRES_MINUTES`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_AUTH_MAX`, `RATE_LIMIT_RESET_MAX`, `RATE_LIMIT_AI_MAX`, `MARKET_DATA_API_URL`, `MARKET_DATA_API_KEY`.

## 12. Setup & Migration Commands

```powershell
cd C:\Capstone\Capstone-Project-VypaarMitra\Source-Code\Backend
npm.cmd install
# Copy .env.example to .env and fill real values (never commit .env)
npx.cmd prisma validate
npx.cmd prisma generate
# When approved to deploy v2 migration (uses DIRECT_URL):
npx.cmd prisma migrate status
npx.cmd prisma migrate deploy
npm.cmd run dev
```
