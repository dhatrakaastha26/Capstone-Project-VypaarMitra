# Vyapaar Mitra — Technical Architecture

> **Status Legend:** Every section in this document clearly distinguishes between **Implemented** (verified in the active Backend codebase and Neon PostgreSQL database) and **Planned / Proposed** (not yet implemented — no tables, APIs, or frontend integration claimed as complete).

---

## 1. High-Level System Architecture

Vyapaar Mitra follows a layered client–server architecture with an external LLM inference integration (Groq API) and serverless PostgreSQL (Neon).

```mermaid
flowchart TB
    subgraph Client["Presentation Layer (Developed Separately — Integration Pending)"]
        FE["React 19 + Vite 8\n(Source-Code/Frontend/react)"]
    end

    subgraph Backend["Application Layer (Implemented — Node.js v24 + Express 5)"]
        APP["server.js\nCORS + JSON + Error Handlers\nGraceful Shutdown"]
        ROUTES["routes/*.js\n(7 route modules, 34 endpoints)"]
        MW["middleware/authMiddleware.js\n(protect, adminOnly)"]
        VAL["utils/\nvalidators.js | mappers.js | prismaError.js"]
        CTRL["controllers/*.js\nauth | user | business | admin\nfinance | scheme | ai"]
        SVC["services/\ngeminiService.js (Groq)\nschemeService.js"]
        PRISMA["config/prisma.js\nShared lazy PrismaClient\n@prisma/adapter-pg + pg.Pool (max: 2)"]
    end

    subgraph Data["Data & External Services"]
        NEON[("Neon PostgreSQL 18.7\nneondb (public schema)\nPooled: DATABASE_URL\nDirect CLI: DIRECT_URL")]
        GROQ["Groq API\nopenai/gpt-oss-20b"]
    end

    FE -. "REST / JSON + JWT Bearer\n(integration pending)" .-> APP
    APP --> ROUTES --> MW --> CTRL
    CTRL --> VAL
    CTRL --> SVC
    CTRL --> PRISMA
    SVC --> PRISMA
    PRISMA -- "Pooled runtime URL" --> NEON
    SVC -- "GROQ_API_KEY" --> GROQ
```

---

## 2. Technology Stack & Component Responsibilities

| Layer | Component | Status | Responsibility |
|---|---|---|---|
| Frontend | React 19, Vite 8, React Router 7, Axios, Recharts, MUI/Bootstrap | Developed separately (not integrated) | UI rendering, forms, dashboards, API consumption |
| API Server | Node.js `v24.18.0` (ESM), Express `5.3.0` | Implemented | HTTP routing, JSON parsing, centralized `400`/`404`/`500` handling, graceful shutdown |
| Security Middleware | `jsonwebtoken`, `bcryptjs` (cost 12), `protect`, `adminOnly` | Implemented | JWT verification, UUID pre-check, inactive-user blocking, RBAC |
| Utilities | `utils/validators.js`, `utils/mappers.js`, `utils/prismaError.js` | Implemented | Input validation, nested `address` mapping, `Decimal`→`Number`, `"Bank Transfer"` mapping, Prisma error mapping |
| ORM & Driver | Prisma `7.10.1`, `@prisma/adapter-pg`, `pg` `8.23.1` | Implemented | Type-safe queries, lazy connection pool (`max: 2`, `min: 0`), global `omit: { user: { password: true } }` |
| Database | Neon PostgreSQL `18.7` (`neondb`) | Deployed (`20261225072130_init`) | Persistent storage using pooled `DATABASE_URL` (runtime) and direct `DIRECT_URL` (CLI migrations) |
| AI Advisory | `groq-sdk` (`openai/gpt-oss-20b`) in `services/geminiService.js` | Implemented | Contextual 6-language business advice grounded in PostgreSQL financial aggregates |
| Legacy MongoDB | `models/*.js`, `config/db.js`, `mongoose` dep | Retained temporarily | Kept untouched until final cleanup approval; no longer imported by active backend code |
| Email Service | `services/emailService.js` (`nodemailer`) | Unused / Not wired | Present in repository; no active forgot-password/OTP route exists |

---

## 3. Database Entities & Relationships (Implemented)

Source of truth: [../Source-Code/Backend/prisma/schema.prisma](../Source-Code/Backend/prisma/schema.prisma)  
Deployed migration: `prisma/migrations/20261225072130_init/migration.sql`

```mermaid
erDiagram
    User ||--o{ Business : "owns (ownerId, RESTRICT)"
    User ||--o{ Finance : "records (ownerId, RESTRICT)"
    Business ||--o{ Finance : "tracks (businessId, RESTRICT)"
    User }o--o{ Scheme : "saves (_SavedSchemes, CASCADE)"

    User {
        UUID id PK
        VARCHAR_50 name
        VARCHAR_254 email UK
        VARCHAR_128 password
        VARCHAR_10 phone
        UserRole role "customer | admin"
        BOOLEAN isActive
        TIMESTAMP createdAt
        TIMESTAMP updatedAt
    }

    Business {
        UUID id PK
        UUID ownerId FK
        VARCHAR_100 businessName
        TEXT category
        VARCHAR_500 description
        BusinessType businessType
        TEXT village
        TEXT taluka
        TEXT district
        TEXT state "default Maharashtra"
        VARCHAR_6 pincode
        VARCHAR_10 contactNumber
        VerificationStatus verificationStatus "Pending | Verified | Rejected"
        BOOLEAN isActive
        TIMESTAMP createdAt
        TIMESTAMP updatedAt
    }

    Finance {
        UUID id PK
        UUID businessId FK
        UUID ownerId FK
        EntryType entryType "Individual | DailySummary"
        TransactionType transactionType "Income | Expense"
        TEXT category
        DECIMAL_12_2 amount
        VARCHAR_300 description
        TIMESTAMP transactionDate
        PaymentMethod paymentMethod "Cash | UPI | Bank Transfer | Other"
        TIMESTAMP createdAt
        TIMESTAMP updatedAt
    }

    Scheme {
        UUID id PK
        TEXT schemeName
        TEXT description
        TEXT benefits
        TEXT_ARRAY eligibility
        TEXT_ARRAY applicableBusinessTypes
        TEXT_ARRAY applicableCategories
        TEXT_ARRAY applicableStates
        TEXT officialWebsite
        TEXT applicationUrl
        BOOLEAN isActive
        TIMESTAMP createdAt
        TIMESTAMP updatedAt
    }
```

### Indexes Implemented
- `User_email_key` (unique on `User.email`)
- `Business_ownerId_idx` on `Business(ownerId)`
- `Finance_ownerId_transactionDate_idx` on `Finance(ownerId, transactionDate DESC)`
- `Finance_businessId_transactionDate_idx` on `Finance(businessId, transactionDate DESC)`
- `_SavedSchemes_AB_pkey` (`("A", "B")`) and `_SavedSchemes_B_index` on `("B")`

### Key Data Mapping Decisions
- **UUIDs everywhere:** All models use client-generated Prisma UUIDs (`id`, not MongoDB `_id`).
- **Address flattening/re-nesting:** `Business` stores `village`, `taluka`, `district`, `state`, and `pincode` as PostgreSQL columns, while `utils/mappers.js` exposes them as a nested `address` object in API requests/responses.
- **Exact money representation:** `Finance.amount` uses `DECIMAL(12,2)`. Writes pass `.toFixed(2)` strings; reads convert to JS `number`; summations use integer-paise arithmetic in Node.js and `SUM("amount")` in PostgreSQL.
- **Enum spacing:** PostgreSQL enum `"PaymentMethod"` stores `'Bank Transfer'`; Prisma maps it to `BankTransfer`; `utils/mappers.js` translates seamlessly at the API boundary.

---

## 4. Authentication & Authorization Flow (Implemented)

```mermaid
sequenceDiagram
    participant C as Client
    participant E as Express Route
    participant P as protect Middleware
    participant A as adminOnly Middleware
    participant DB as Neon PostgreSQL

    C->>E: POST /api/auth/login (email, password)
    E->>DB: findUnique(email lowercased, select +password)
    DB-->>E: User record
    E->>E: Check isActive + bcrypt.compare()
    E-->>C: 200 { token (JWT), user (no password) }

    C->>E: Protected Request (Authorization: Bearer <token>)
    E->>P: Verify JWT_SECRET exists & jwt.verify()
    P->>P: Validate decoded.id UUID format
    P->>DB: findUnique(id, non-sensitive select)
    DB-->>P: User (must exist & isActive === true)
    P-->>E: Attach req.user
    opt Admin-only route
        E->>A: Check req.user.role === "admin"
        A-->>C: 403 if not admin
    end
    E-->>C: 200 / 201 Response (or 503 if DB unreachable)
```

---

## 5. AI Advisor Flow & Six-Language Support (Implemented)

Endpoint: `POST /api/ai/ask`  
Implementation: `controllers/aiController.js` + `services/geminiService.js`

```mermaid
sequenceDiagram
    participant C as Client
    participant AI as aiController.js
    participant DB as Neon PostgreSQL
    participant G as geminiService.js (Groq)

    C->>AI: POST /api/ai/ask { businessId, question, language? }
    AI->>AI: Validate UUID, question (<=1000 chars), language whitelist
    AI-->>C: 400 if invalid/unsupported language
    AI->>DB: findFirst Business (ownerId, isActive: true, minimal select)
    AI-->>C: 404 if not found/inactive/not owned
    AI->>DB: finance.groupBy([transactionType, category], _sum.amount)
    DB-->>AI: Aggregated rows (small payload, not all transactions)
    AI->>AI: Compute exact totals (integer-paise) & expenseRatio
    AI->>G: generateAIResponse(prompt, selectedLanguage)
    G->>G: Inject SELECTED RESPONSE LANGUAGE & script into Groq system message
    G-->>AI: Plain-text advice (3 recommendations, 250-350 words)
    AI-->>C: 200 { success, business, financialSummary, answer }
```

### Supported Languages (Validated Whitelist)
| Language | Script | Default / Validation |
|---|---|---|
| `English` | Latin | Default when `language` is omitted (`undefined`) |
| `Marathi` | Devanagari | Case-insensitive, trimmed |
| `Hindi` | Devanagari | Case-insensitive, trimmed |
| `Gujarati` | Gujarati | Case-insensitive, trimmed |
| `Tamil` | Tamil | Case-insensitive, trimmed |
| `Telugu` | Telugu | Case-insensitive, trimmed |

Unsupported, empty, whitespace-only, `null`, numeric, or array values return HTTP `400`. The selected `language` overrides the language of the user's question via the Groq system prompt. Financial figures, percentages, dates, and business names are explicitly instructed to remain exact; JSON `business` and `financialSummary` fields are always returned unaltered by the backend.

---

## 6. Module Workflows (Implemented)

### 6.1 Financial Management & Reporting
- **Active-business enforcement:** `add`, `daily-summary`, `summary`, `monthly-report`, `update`, and `delete` all enforce `ownerId === req.user.id` and `business.isActive === true`.
- **Entry types:** `Individual` (editable/deletable) and `DailySummary` (created via `createManyAndReturn`; edits/deletes rejected with `404`).
- **Summaries:** PostgreSQL `groupBy` computes `totalIncome`, `totalExpenses`, `netProfit`, and `status` (`Profit` / `Loss` / `Break-even`).
- **IST Monthly Report:** Uses exact `UTC+05:30` year bounds (`Date.UTC(year, 0, 1, -5, -30)` to `Date.UTC(year + 1, 0, 1, -5, -30)`) — keeping the composite index range scan sargable — and extracts months via `EXTRACT(MONTH FROM (("transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int`.
- **Financial prediction / forecasting:** **Not yet implemented** *(planned enhancement; current backend computes deterministic historical totals and monthly reports only)*.

### 6.2 Government Schemes
- **Search & Recommendation:** Uses PostgreSQL `TEXT[]` filters (`has`, `hasSome`, `equals: []`) and case-insensitive `contains` search rather than loading all schemes into memory.
- **Saved Schemes:** Implicit M:N `_SavedSchemes` table. Save uses `connect` (no duplicates); remove uses parameterized `DELETE FROM "_SavedSchemes"` for full idempotency (returns `200` even if already unsaved or deleted).
- **Admin CRUD:** Create, update, and hard-delete (`ON DELETE CASCADE` removes saved-scheme links automatically).

### 6.3 Admin & Customer Workflows
- **Customer:** Register → Login → Manage profile/password → Register business (starts `Pending`) → Track finance & monthly reports → Browse/save schemes → Ask AI Advisor.
- **Admin:** Login (`role: "admin"`) → View single-SQL dashboard stats (`totalUsers`, `totalBusinesses`, `pendingBusinesses`, `totalSchemes`) → Inspect customers & businesses (paginated) → Verify/reject active pending businesses (`Verified` / `Rejected`) → Manage government schemes.

---

## 7. Neon Compute & Groq Token Efficiency

### Neon PostgreSQL Efficiency (Implemented)
- **Pooled runtime / Direct CLI split:** `DATABASE_URL` (`-pooler`) for runtime via `pg.Pool`; `DIRECT_URL` (unpooled) for Prisma CLI migrations/status.
- **Lazy initialization:** `server.js` runs **no** startup DB query; `pg.Pool` uses `max: 2`, `min: 0`, `idleTimeoutMillis: 10000`, `connectionTimeoutMillis: 15000`, `allowExitOnIdle: true`.
- **Reduced round trips:** Single-query `getDashboardStats`, zero extra DB query in `getMyProfile` (reuses `req.user`), single-query `registerUser` (catches `P2002`), single-query business/finance updates and soft deletes, `createManyAndReturn` for daily summaries.
- **Bounded reads:** Every `findMany` uses `take` (optional `?page=&limit=` pagination with `hasMore`, default cap `100`).
- **Aggregation in PostgreSQL:** `groupBy` and parameterized `$queryRaw` prevent loading raw transaction tables into Node.js.
- *Important:* Code optimizations reduce unnecessary database activity, but monthly CU-hour consumption depends on Neon compute size, autosuspend delay, traffic, and dev activity (monitor in Neon Console; no fixed CU saving is guaranteed).

### Groq Token Efficiency
- **Implemented:** `aiController.js` sends compact aggregated financial summaries (`totalIncome`, `totalExpenses`, `netProfit`, `expenseRatio`, category totals) instead of raw transaction lists; response target is capped at 250–350 words (`max_completion_tokens: 1500`); singleton Groq client reused across requests.
- **Planned / Proposed:** Compact conversation-memory injection, token budgeting per request, and caching/summarization once conversation history is designed.

---

## 8. Error Handling & Security Considerations

- **Password protection:** `bcryptjs` (cost 12); global `omit: { user: { password: true } }` in `config/prisma.js`; explicit `select` in controllers; password selected only during login and password change.
- **Input validation:** Explicit UUID regex, email normalization (`trim().toLowerCase()`), phone/pincode regex, business name (`6–100`), finite decimal amounts (`>= 0.01`, max 2 decimals), strict enum whitelists, and 6-language whitelist.
- **SQL injection defense:** Parameterized Prisma queries and tagged `$queryRaw` / `$executeRaw` templates only (`0` unsafe raw SQL calls).
- **Safe error mapping:** `utils/prismaError.js` maps `P2002`→`409`, `P2025`→`404`, `P2003`→`409`, `P2023`→`400`, connectivity errors→`503`. No credentials, stack traces, or `.env` values are returned in HTTP responses.
- **Secrets management:** `.env` ignored by Git; `.env.example` holds placeholders only.
- **Current security gaps to address before production:**
  - `cors()` currently allows all origins (restrict to deployed frontend URL in production).
  - `PUT /api/users/change-password` does not revoke existing JWTs server-side.
  - Rate limiting and HTTPS termination must be configured at deployment/reverse-proxy level.
  - Future `pg v9` SSL note: switch `sslmode=require` to `sslmode=verify-full` when updating deployment configuration.

---

## 9. Deployment Considerations

- Use separate `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) environment variables in hosting.
- Run `npx.cmd prisma migrate deploy` (via `DIRECT_URL`) only when new migrations are introduced — never run `db push`, `migrate dev`, or `migrate reset` against production.
- Keep `PG_POOL_MAX` small (`2–5`) for serverless PostgreSQL compatibility.
- Configure `NODE_ENV=production`, a strong random `JWT_SECRET`, a valid `GROQ_API_KEY`, HTTPS, and restricted CORS origin.
- Handle graceful shutdown (`SIGINT` / `SIGTERM` already call `disconnectPrisma()` in `server.js`).

---

## 10. Planned / Proposed Architecture Components (NOT Implemented)

The following items are **proposed for future design and development**. They do **not** exist in the current Prisma schema, Neon database, or Express APIs yet:

1. **AI Conversation History & Shared Memory:** Persistent conversation threads, message history, structured shared memory across advisory sessions, and customer controls to view/edit/delete stored memories (exact memory categories and database schema to be finalized in the next design phase).
2. **Cross-Advisor Memory Retrieval:** Retrieving only relevant, consented memory snippets when generating advice across specialized advisory flows.
3. **Business Lifecycle & Onboarding Journeys:** Expanded onboarding flows and lifecycle stages beyond the current `Pending` → `Verified` / `Rejected` verification status and `isActive` soft-delete flag.
4. **Hyperlocal Market Data & Financial Prediction:** External market-data API integration (with source/timestamp attribution) and predictive financial forecasting models.
5. **Frontend–Backend Integration:** Connecting the separate React + Vite UI to the 34 implemented endpoints using [../Source-Code/Backend/FRONTEND_INTEGRATION_GUIDE.md](../Source-Code/Backend/FRONTEND_INTEGRATION_GUIDE.md).
6. **Legacy Cleanup:** Removing legacy `models/*.js`, `config/db.js`, and unused packages (`mongoose`, `@google/genai`, `multer`, `nodemailer`) once explicitly approved after full integration testing.
7. **Master SRS Update:** Preparing the updated master SRS after this architecture and planned scope are finalized.
