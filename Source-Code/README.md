# Source Code

This directory contains the active **Backend** and separately developed **Frontend** applications for **Vyapaar Mitra**.

> **Integration Status:** The Frontend and Backend are currently developed independently. Frontend-to-backend integration has **not** started yet.

---

## Structure

```text
Source-Code/
├── Backend/                 # Node.js + Express 5 + Prisma 7 + Neon PostgreSQL + Groq AI
│   ├── config/              # prisma.js (shared lazy singleton pool) + legacy db.js
│   ├── controllers/         # Request handlers (auth, user, business, admin, finance, scheme, ai)
│   ├── middleware/          # JWT auth & role-based access middleware (protect, adminOnly)
│   ├── models/              # Legacy Mongoose models (retained temporarily until cleanup)
│   ├── prisma/              # schema.prisma and SQL migrations (20261225072130_init)
│   ├── routes/              # 7 Express route modules (34 /api/* endpoints)
│   ├── services/            # Groq AI service (geminiService.js), schemeService.js, emailService.js
│   ├── utils/               # validators.js, mappers.js, prismaError.js
│   ├── server.js            # Express app entry point (lazy DB boot + graceful shutdown)
│   ├── prisma7.config.ts    # Prisma 7 CLI config (uses DIRECT_URL)
│   ├── .env.example         # Placeholder environment variable template
│   ├── API_DOCUMENTATION.md
│   └── FRONTEND_INTEGRATION_GUIDE.md
└── Frontend/
    └── react/               # React 19 + Vite 8 application
        ├── src/             # React components, pages, styles
        ├── package.json     # Frontend dependencies and scripts
        └── vite.config.js
```

---

## Backend Setup

> Requirements: Node.js 20.19+ (project currently uses `v24.18.0`), npm, a Neon PostgreSQL database, and a valid Groq API key.

1. Navigate to the Backend folder:
   ```powershell
   cd C:\Capstone\Capstone-Project-VypaarMitra\Source-Code\Backend
   ```
2. Install dependencies:
   ```powershell
   npm.cmd install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env` (never commit `.env` to GitHub).
   - Fill in your actual values (see **Environment Configuration** below).
4. Validate schema / generate Prisma Client (offline — no DB wake-up):
   ```powershell
   npx.cmd prisma validate
   npx.cmd prisma generate
   ```
5. Check migration status (uses `DIRECT_URL`, wakes Neon briefly):
   ```powershell
   npx.cmd prisma migrate status
   ```
   *(Do **not** run repeated migrations or `migrate reset` unnecessarily on Neon Free Plan.)*
6. Start the backend server:
   ```powershell
   npm.cmd run dev     # development (nodemon)
   # or
   npm.cmd start       # standard run (node server.js)
   ```
   Default URL: `http://localhost:8000` (health check: `GET /`).

---

## Frontend Setup

> Requirements: Node.js and npm.

1. Navigate to the React app folder:
   ```powershell
   cd C:\Capstone\Capstone-Project-VypaarMitra\Source-Code\Frontend\react
   ```
2. Install dependencies:
   ```powershell
   npm.cmd install
   ```
3. Available scripts (from `Frontend/react/package.json`):
   ```powershell
   npm.cmd run dev      # Start Vite development server
   npm.cmd run build    # Production build
   npm.cmd run preview  # Preview production build
   npm.cmd run lint     # Run Oxlint checks
   ```
4. When frontend-backend integration begins later, configure `VITE_API_BASE_URL=http://localhost:8000` as documented in [Backend/FRONTEND_INTEGRATION_GUIDE.md](Backend/FRONTEND_INTEGRATION_GUIDE.md).

---

## Environment Configuration (Backend `.env`)

Copy [Backend/.env.example](Backend/.env.example) to `Backend/.env`. **Never commit `.env` or expose real credentials.**

| Variable | Purpose |
|---|---|
| `PORT` | Express server port (default: `8000`) |
| `NODE_ENV` | `development` or `production` |
| `DATABASE_URL` | Neon **pooled** connection string (`-pooler` host) used at runtime by `config/prisma.js` |
| `DIRECT_URL` | Neon **direct** unpooled connection string used by Prisma CLI via `prisma7.config.ts` |
| `PG_POOL_MAX` | Max runtime `pg.Pool` connections (default: `2`, kept small for Neon Free Plan) |
| `JWT_SECRET` | Strong random secret used to sign/verify JWT tokens |
| `JWT_EXPIRES_IN` | Token expiration window (default: `1d`) |
| `GROQ_API_KEY` | Valid Groq API key for `POST /api/ai/ask` |
| `EMAIL_USER`, `EMAIL_APP_PASSWORD` | Optional Gmail credentials referenced by unused `services/emailService.js` |

---

## API Documentation

- **Full Endpoint Reference (34 implemented endpoints + proposed notes):** [Backend/API_DOCUMENTATION.md](Backend/API_DOCUMENTATION.md)
- **React/Axios Integration Guide:** [Backend/FRONTEND_INTEGRATION_GUIDE.md](Backend/FRONTEND_INTEGRATION_GUIDE.md)
- **Architecture Details:** [../Design/TECHNICAL_ARCHITECTURE.md](../Design/TECHNICAL_ARCHITECTURE.md)
