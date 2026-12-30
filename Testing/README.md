# Testing Plan & Results

This folder tracks testing strategy, verification status, and test evidence for **Vyapaar Mitra**.

---

## 1. Implementation & Verification Stages

| Stage | Scope | Status |
|---|---|---|
| Stage 1 | Backend inspection (legacy Mongoose codebase & Prisma schema) | Completed |
| Stage 2 | Neon reliability, `config/prisma.js` (`pg.Pool` `max: 2`), `prisma7.config.ts` (`DIRECT_URL`), `.env.example` | Completed |
| Stage 3 | Initial PostgreSQL migration SQL generated offline & deployed (`20261225072130_init`) | Completed |
| Stage 4 | Backend migration from Mongoose to Prisma 7 (34 `/api/*` endpoints) | Completed |
| Stage 5 | Offline security, IST timezone, precision, idempotency & bounded-query audit | Completed |
| Stage 6 | Live backend API testing against Neon + temporary test-data cleanup | Completed (`74/75` initial; Groq re-verified across all 6 languages after key update) |
| Stage 7 | API documentation, React integration guide, technical architecture & README updates | Completed |
| Future | Frontend ↔ Backend integration testing, end-to-end UI testing, performance & security testing | Not started |

---

## 2. Stage 6 Live Backend API Test Summary

Executed against the deployed Neon PostgreSQL database (`neondb`) with temporary `@test.vyapaar.local` records (subsequently removed in FK-safe order; all 5 application tables verified back at `0` rows).

| Test Group | Coverage | Result |
|---|---|---|
| System (`SYS`) | Server health `GET /`, unknown route `404`, malformed JSON `400` | **3 / 3 PASS** |
| Group A — Auth & Users | Validation, registration, email normalization, duplicate email `409`, login, wrong password `401`, inactive login `403`, missing/malformed/expired/inactive JWT `401`, profile read/update, password change, admin RBAC `403`/`200` | **22 / 22 PASS** |
| Group B — Business | Short name `400`, register (nested `address`, default state), list, invalid UUID `400`, ownership isolation `404`, partial `address` update, soft delete & repeat soft delete `404`, admin pending list & verification | **16 / 16 PASS** |
| Group C — Finance | Ownership isolation `404`, amount validation `400`, `"Bank Transfer"` mapping, `Decimal(12,2)` → JS `number` math (`300.3 - 60.3 = 240`), daily summary (`DailySummary`), blocked edits/deletes on `DailySummary`, all 6 inactive-business rejections `404`, pagination (`hasMore`), **IST monthly report boundaries** (`2025-12-31T19:00:00Z` in Jan 2026; `2025-12-31T18:00:00Z` in Dec 2025) | **22 / 22 PASS** |
| Group D — Schemes | Admin-only CRUD, listing, pagination, search with array filters, business-based recommendation, save & idempotent repeat save, get saved, remove & idempotent repeat/nonexistent removal | **15 / 15 PASS** |
| Group E — Admin & AI | Single-SQL dashboard stats, paginated admin users/businesses (no passwords), AI ownership isolation `404`, AI unavailable fallback `500` (no secret leaked), live Groq test | **6 / 7 PASS** (initial run failed due to invalid `GROQ_API_KEY` `401`) |

### Six-Language AI Advisor Verification (Post-Key Update)
- **Controller validation (0 DB/Groq calls):** `French`, `""`, `"   "`, `null`, `123`, `["Hindi"]` → **6 / 6 PASS** (HTTP `400`).
- **Live Groq responses (0 Neon DB queries):** `English` (omitted default), `English`, `Marathi` (Devanagari), `Hindi` (Devanagari), `Gujarati`, `Tamil`, and `Telugu` → **7 / 7 PASS** (native scripts verified).
- **Remaining gap:** A full end-to-end HTTP `POST /api/ai/ask` call combining Neon lookup + Groq with the updated key has not yet been re-run (to avoid inserting/deleting extra test records on Neon).

---

## 3. Planned Testing Strategy (Future Phases)

1. **Frontend–Backend Integration Testing:** Verify React UI forms, Axios JWT interceptors, `401`/`403`/`503` handling, pagination (`hasMore`), nested `address` display, currency formatting, and 6-language AI rendering.
2. **End-to-End Regression Testing:** Full customer and admin user journeys across connected React + Express + Neon + Groq.
3. **Security Hardening Testing:** Verify restricted CORS origin in production, rate limiting, password-change re-login UX, and HTTPS.
4. **Performance & Neon CU Monitoring:** Track actual CU-hours in Neon Console during integration testing; ensure no accidental polling or duplicate `useEffect` requests.
5. **Proposed Features Testing (when built):** Conversation history, shared memory controls, cross-advisor retrieval, and onboarding lifecycle workflows.
