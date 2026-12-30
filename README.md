# Vyapaar Mitra

**AI-Driven HyperLocal Rural Business Advisory System**

Vyapaar Mitra is a full-stack web platform built as a final-year Capstone project (Team CP08, A.Y. 2026–27) to help rural micro-entrepreneurs make better business decisions, track daily finances accurately, discover relevant government schemes, and receive practical AI-powered business advice in six Indian languages.

---

## Problem Statement

Rural micro-entrepreneurs frequently lack affordable access to business consultants, structured bookkeeping tools, and easy-to-understand government scheme information. Information is scattered across multiple portals and is often unavailable in local languages, making it difficult to track income/expenses, evaluate profit or loss, and identify growth opportunities.

---

## Project Objectives

1. Provide a simple, accessible platform for rural micro-entrepreneurs to register and manage their businesses.
2. Enable accurate digital tracking of income, expenses, daily summaries, and IST-based monthly financial reports.
3. Recommend and filter relevant government schemes based on business type, category, and state.
4. Deliver practical, plain-language AI business advice tailored to each entrepreneur's recorded financial data in six supported languages.
5. Provide an administrator dashboard for monitoring platform statistics, customer accounts, business verification, and government schemes.
6. Keep cloud database compute usage minimal on Neon PostgreSQL Free Plan through lazy pooling and efficient query design.

---

## Target Users

- **Rural Micro-Entrepreneurs (`customer`):** Small shopkeepers, dairy operators, traders, manufacturers, and rural service providers managing their business records, schemes, and AI guidance.
- **Platform Administrators (`admin`):** Authorized operators verifying registered businesses, managing government scheme listings, and monitoring platform metrics.

---

## Major Features & Modules

### Implemented (Backend — Migrated to PostgreSQL + Prisma 7)
- **Authentication & Authorization:** Registration, login, bcrypt password hashing (cost 12), JWT Bearer authentication, role-based access control (`customer` / `admin`), and inactive-account blocking.
- **User Dashboard:** Profile retrieval (reuses authenticated request context), profile update, and password change.
- **Business Management:** Registration with nested rural address (`village`, `taluka`, `district`, `state`, `pincode`), ownership-isolated CRUD, soft deletion (`isActive: false`), and admin verification (`Pending` → `Verified` / `Rejected`).
- **Finance Management:** Individual income/expense records, daily summaries (`createManyAndReturn`), `"Bank Transfer"` mapping, exact `Decimal(12,2)` precision serialized as JSON numbers, summary profit/loss/break-even aggregation, and **IST (`Asia/Kolkata`)** 12-month reports.
- **Government Schemes:** Listing, case-insensitive keyword search with PostgreSQL array filters, business-profile recommendation, idempotent save/remove, and admin CRUD.
- **AI Business Advisor:** Groq-powered advisory (`openai/gpt-oss-20b`) grounded in PostgreSQL `groupBy` financial summaries, supporting **English, Marathi, Hindi, Gujarati, Tamil, and Telugu**.
- **Admin Dashboard:** Single-query dashboard statistics, paginated customer listing, business listing, pending verification queue, and scheme management.

### Planned / Not Yet Implemented
- React frontend ↔ Express backend integration (frontend UI is developed separately and not yet connected).
- AI conversation history and shared memory architecture (including customer memory controls and cross-advisor retrieval).
- Expanded onboarding journeys and business lifecycle workflows.
- Hyperlocal external market-data API integration and financial prediction/forecasting modules.
- Updated master SRS incorporating the PostgreSQL/Prisma architecture and finalized future scope.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend (developed separately) | React 19, Vite 8, React Router 7, Axios, Recharts, MUI / Bootstrap |
| Backend | Node.js (v24 ESM), Express 5 |
| Database | Neon PostgreSQL (Free Plan — pooled runtime & direct migration URLs) |
| ORM & Driver | Prisma 7.10.1, `@prisma/adapter-pg`, `pg` |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| AI Advisory | Groq SDK (`groq-sdk`, model `openai/gpt-oss-20b`) |
| Tooling | Visual Studio Code, Git/GitHub, Postman |

> *Note:* A separate legacy MongoDB backup exists outside this active backend migration and legacy Mongoose files remain temporarily until final cleanup approval.

---

## High-Level System Architecture

```mermaid
flowchart LR
    U[Entrepreneur / Admin] --> FE["React Frontend\n(Separate — integration pending)"]
    FE -- "REST API / JSON\nJWT Bearer (planned)" --> BE["Node.js + Express 5\nBackend (34 endpoints)"]
    BE --> MW["Auth & Role Middleware\n+ Input Validation"]
    MW --> PR["Prisma 7 Client\n(@prisma/adapter-pg, pg Pool)"]
    PR -- "Pooled DATABASE_URL" --> DB[("Neon PostgreSQL\nneondb")]
    BE -- "Groq SDK\n6-language prompts" --> AI["Groq API\n(openai/gpt-oss-20b)"]
    CLI["Prisma CLI\n(prisma7.config.ts)"] -- "Direct DIRECT_URL" --> DB
```

---

## Project Directory Structure

```text
Capstone-Project-VypaarMitra/
├── README.md                                  # Project overview (this file)
├── Design/
│   ├── README.md                              # Design folder index
│   └── TECHNICAL_ARCHITECTURE.md              # Architecture, DB, AI, security & roadmap
├── Documentation/
│   ├── README.md                              # Documentation index
│   └── SRS.doc                                # Original SRS (retained pending update)
├── Testing/
│   └── README.md                              # Testing strategy & Stage 6 test report
├── Weekly-Progress-Reports/
│   ├── Week-01.md                             # Historical progress report
│   └── Week-02.md                             # Historical progress report
└── Source-Code/
    ├── README.md                              # Source-code setup & structure guide
    ├── Backend/
    │   ├── API_DOCUMENTATION.md               # All 34 implemented endpoints + proposed notes
    │   ├── FRONTEND_INTEGRATION_GUIDE.md      # React/Axios integration guide
    │   └── .env.example                       # Placeholder-only environment template
    └── Frontend/
        └── react/                             # React + Vite frontend (developed separately)
```

---

## Setup & Documentation References

- **Setup & Environment:** [Source-Code/README.md](Source-Code/README.md) and [Backend `.env.example`](Source-Code/Backend/.env.example)
- **Existing SRS (original, pre-migration):** [Documentation/SRS.doc](Documentation/SRS.doc) — see [Documentation/README.md](Documentation/README.md)
- **Technical Architecture:** [Design/TECHNICAL_ARCHITECTURE.md](Design/TECHNICAL_ARCHITECTURE.md)
- **Backend API Reference (34 endpoints):** [Source-Code/Backend/API_DOCUMENTATION.md](Source-Code/Backend/API_DOCUMENTATION.md)
- **Frontend Integration Guide:** [Source-Code/Backend/FRONTEND_INTEGRATION_GUIDE.md](Source-Code/Backend/FRONTEND_INTEGRATION_GUIDE.md)
- **Testing Plan & Results:** [Testing/README.md](Testing/README.md)

---

## Current Project Status

| Area | Status |
|---|---|
| Backend PostgreSQL + Prisma 7 migration | Completed & deployed to Neon (`20261225072130_init`) |
| Backend live API testing (Stage 6) | 74/75 passed in initial run; all 6 AI languages verified live after updating `GROQ_API_KEY` |
| API & integration documentation | Completed (`API_DOCUMENTATION.md`, `FRONTEND_INTEGRATION_GUIDE.md`) |
| Frontend ↔ Backend integration | Not started |
| Master SRS update | Pending (will be prepared after architecture & docs are finalized) |

*Computer Engineering Department | Capstone Project Team CP08 | A.Y. 2026–27*
