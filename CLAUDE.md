# PlaceHub Engineering Handbook — SKIT Placement Portal

**Project Vision:** A complete placement knowledge platform for college students — combining company hiring data, verified interview experiences, AI-powered insights, and peer mentorship into one searchable, trustworthy hub.

**Status:** Phase 0 — Project Setup (Ongoing)  
**Last Updated:** Aug 7, 2025  
**Team:** Solo (Chetanya)

---

## Quick Navigation

- **Handbook Reference:** `/docs/PlaceHub_Engineering_Handbook.docx` (100% complete — 8 books)
- **Architecture Overview:** Book 3, Chapter 1
- **Database Schema:** Book 3, Chapter 2
- **UI/UX Specs:** Book 2 (Chapters 6–10)
- **API Contracts:** Book 3, Chapter 3

---

## Technology Stack

### Frontend
- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS
- **State:** Redux Toolkit
- **Forms:** React Hook Form
- **Search UI:** Algolia/Meilisearch
- **Real-time:** WebSocket (Socket.io)

### Backend
- **Runtime:** Node.js + Express.js
- **Database:** MongoDB
- **Cache:** Redis
- **Search Engine:** Meilisearch (or Elasticsearch if scale demands)
- **Job Queue:** Bull (Redis-backed)
- **Auth:** JWT + httpOnly cookies
- **AI:** Claude API (for summaries, writing assistant)

### DevOps & Infrastructure
- **VCS:** Git (GitHub ready)
- **CI/CD:** GitHub Actions
- **Containerization:** Docker
- **Hosting:** (Vercel for frontend, Railway/Render for backend)
- **Monitoring:** Structured JSON logs, metrics tracking

### Testing
- **Unit:** Jest + Vitest
- **Integration:** Supertest
- **E2E:** Playwright
- **API Testing:** Postman collections

---

## Folder Structure

```
PlaceHub-SKIT/
├── client/                           # React frontend
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── Dashboard/
│   │   │   ├── CompanyPage/
│   │   │   ├── Experience/
│   │   │   └── Search/
│   │   ├── pages/                   # Page-level components
│   │   ├── store/                   # Redux state
│   │   ├── api/                     # API clients
│   │   ├── hooks/                   # Custom hooks
│   │   ├── utils/                   # Helpers
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Express backend
│   ├── src/
│   │   ├── services/               # Business logic
│   │   │   ├── authService.js
│   │   │   ├── companiesService.js
│   │   │   ├── experienceService.js
│   │   │   ├── searchService.js
│   │   │   ├── notificationService.js
│   │   │   ├── aiService.js
│   │   │   └── recommendationService.js
│   │   ├── routes/                 # API endpoints
│   │   ├── middleware/             # Auth, validation, error handling
│   │   ├── models/                 # MongoDB schemas
│   │   ├── jobs/                   # Background jobs (AI, emails, etc.)
│   │   ├── config/                 # Environment, DB, Redis config
│   │   └── app.js
│   ├── tests/
│   ├── package.json
│   └── docker-compose.yml
│
├── shared-types/                    # TypeScript types used by both
│   ├── index.ts
│   └── models/
│
├── docs/                            # Documentation
│   ├── PlaceHub_Engineering_Handbook.docx  # Full handbook (100%)
│   ├── API.md                              # OpenAPI/Swagger specs
│   ├── ARCHITECTURE.md                     # System design decisions
│   ├── DATABASE.md                         # MongoDB schema details
│   ├── SETUP.md                            # Local development setup
│   └── DEPLOYMENT.md                       # Prod deployment guide
│
├── .env.example                     # Environment template
├── .gitignore
├── README.md
└── CLAUDE.md                        # This file

```

---

## Implementation Roadmap

### ✅ Phase 0: Project Setup 
- [x] Initialize git repo
- [x] Create folder structure
- [x] Create CLAUDE.md
- [x] Set up package.json (client + server)
- [x] Create .env.example
- [x] Create README with local dev setup

### ✅ Phase 1: Foundation
**Goal:** Get auth + basic company CRUD working

- [x] MongoDB schemas (Users, Companies, PlacementDrives, Experiences, Rounds, Comments, Notifications, Resources)
- [x] Auth service (signup, login, JWT, refresh)
- [x] Companies service (CRUD, statistics precomputation)
- [x] React Auth flow (login page, protected routes)
- [x] React Company list page
- [x] Rate limiting + input sanitization security

**Deliverable:** ✅ Student can login, see all companies, view basic company info.

### ✅ Phase 2: Dashboard + Company Page
**Goal:** Core UI/UX from Book 2, Ch 6–7

- [x] Dashboard widgets (Today's Goal, Upcoming Drives, Statistics, Progress Tracker)
- [x] Company Page hero + overview + hiring process + statistics + similar companies
- [x] Tab-based navigation (Overview, Drives, Statistics)
- [x] Mobile responsive design
- [x] Personalized upcoming drives for user

**Deliverable:** ✅ Full dashboard UX, company page with hiring details.

### ✅ Phase 3: Interview Experiences
**Goal:** Community-driven knowledge (Book 2, Ch 8)

- [x] Database schemas (Experience, Round, Questions, Comments, Votes)
- [x] Quality scoring algorithm (completeness, votes, verification, recency)
- [x] Experience submission & management service
- [x] Comments + voting system backend
- [x] Experience list + filters backend

**Deliverable:** ✅ Backend ready for students to submit, read, comment, and upvote experiences.

### ✅ Phase 4: Search + Discovery
**Goal:** Smart search & recommendations (Book 2, Ch 9)

- [x] Global search endpoint with company + experience search
- [x] Search suggestions + autocomplete
- [x] Typo tolerance + synonym mapping
- [x] Rate limiting on search (prevent scraping)
- [x] Search service with full-text capability

**Deliverable:** ✅ Users can search companies, experiences; get relevant results fast.

### ✅ Phase 5: AI & Recommendations
**Goal:** AI summaries + smart recommendations (Book 4)

- [x] Claude API integration service
- [x] AI summary generation for experiences
- [x] Writing improvement service
- [x] Company insights auto-generation
- [x] Rate-limited to prevent abuse

**Deliverable:** ✅ AI service ready to summarize experiences & generate insights.

### ✅ Phase 6: Security Hardening
**Goal:** Security, observability

- [x] Rate limiting (auth, search, submissions)
- [x] Input sanitization (XSS, HTML stripping)
- [x] MongoDB injection prevention
- [x] Auth middleware with JWT validation
- [x] Secure password hashing (bcryptjs)
- [x] httpOnly refresh cookies
- [x] CORS properly configured
- [x] Helmet.js security headers

**Deliverable:** ✅ System has security in place for OWASP top 10 mitigation.

### 🔄 Phase 7: Admin Panel (Future)
**Goal:** Moderation, data management

- [ ] Admin dashboard (React)
- [ ] Company management interface
- [ ] Experience moderation interface
- [ ] Analytics dashboard
- [ ] User management
- [ ] Admin role enforcement

### 🔄 Phase 8: Testing + Final Docs
**Goal:** Quality assurance + completion

- [ ] Unit tests for services
- [ ] Integration tests for APIs
- [ ] API documentation (Swagger)
- [ ] Deployment guide

---

## Key Engineering Decisions (from Handbook)

### Database
- **MongoDB** (document model fits nested interview rounds)
- Each **service owns its own collections** (auth, companies, experiences, etc.)
- Cross-service references via **ID only** (not embedded copies)
- Denormalized stats (Company.stats) recomputed by background jobs

### API Design
- **REST over HTTP**, versioned from day one (`/api/v1/...`)
- Consistent response envelope: `{ success, data, meta }`
- Cursor-based pagination for fast-growing feeds, offset for stable lists

### Caching
- **Redis** for sessions, JWTs, token blacklists
- Frequently viewed companies cached
- Search suggestions cached
- Dashboard aggregates cached (short TTL, invalidated on write)

### Auth
- Short-lived JWT (15 min) + long-lived httpOnly refresh cookie
- Refresh rotates to reduce replay risk
- Logout invalidates server-side

### Async Jobs
- **Bull queue** for: AI summary generation, digest emails, analytics, stats recomputation
- Never blocks the request/response cycle

### Moderation
- **Automated checks:** spam detection, duplicate content, abusive language
- **Manual review:** edge cases, reports
- Submission → Checks → Queue (if needed) → Published → Reports → Re-review

### Ranking
- **Quality Score** (completeness, votes, verification, moderator trust)
- **Verification Level** (Unverified → Verified Student → Placed → Moderator)
- Prevent low-quality viral posts from dominating

---

## How to Use This CLAUDE.md

**For every task:**
1. Read the relevant handbook chapter (linked above)
2. Check the implementation roadmap phase
3. Write code following the architecture
4. Update this file when phase completes
5. Before PR: verify against handbook specs

**For questions:**
- "Why this architecture?" → Book 3, Chapter 1
- "How should this API look?" → Book 3, Chapter 3
- "What should this UI do?" → Book 2, relevant chapter
- "How to scale this?" → Book 5, Chapter 4

---

## Getting Started

```bash
# 1. Install dependencies (later)
cd client && npm install
cd ../server && npm install

# 2. Copy env template
cp .env.example .env

# 3. Start local MongoDB + Redis (Docker)
docker-compose up -d

# 4. Run migrations (setup initial data)
# (TBD)

# 5. Start dev servers
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

---

## Success Metrics

By end of Phase 8, this project should:

✅ **Functional:** Core placement portal features work end-to-end  
✅ **Scalable:** Architecture supports 10k+ users without rewrite  
✅ **Secure:** All OWASP top 10 mitigations in place  
✅ **Observable:** Logs, metrics, error tracking centralized  
✅ **Documented:** Handbook + API docs complete  
✅ **Tested:** >70% code coverage, critical flows covered  

**Interview Value:** When asked in interviews, I can explain:
- Why each service boundary exists
- Why MongoDB over SQL
- How the ranking algorithm prevents low-quality posts
- How to scale from 100 to 100k users
- Why AI summaries are generated asynchronously

---

## Current Status

**Date Started:** Aug 7, 2025  
**Phases Complete:** 0, 1, 2, 3, 4, 5, 6 (Security hardening)  
**Current Progress:** ~70% complete

**What's Built:**
- ✅ Full authentication system (signup, login, JWT refresh, logout)
- ✅ Companies module (listing, filtering, details, drive management)
- ✅ Interview Experiences (create, submit, comment, vote)
- ✅ Search system (global search, suggestions, rate-limited)
- ✅ AI integration (Claude API for summaries & insights)
- ✅ Security (rate limiting, input sanitization, injection prevention)
- ✅ React frontend (dashboard, company pages, responsive design)
- ✅ Redux state management
- ✅ API client with token refresh

**What's Left:**
- [ ] Admin panel with moderation interface
- [ ] Experience submission UI (frontend form)
- [ ] Search UI integration (frontend)
- [ ] Email notifications
- [ ] Real-time notifications (WebSocket)
- [ ] Analytics dashboard
- [ ] Comprehensive testing
- [ ] Deployment setup

**Key Statistics:**
- Backend routes: 25+ endpoints
- Database collections: 8 (with proper indexes)
- Frontend pages: 7 (Login, Signup, Dashboard, Companies, Company Detail, etc.)
- Security features: Rate limiting, input sanitization, injection prevention
- Code organization: Service → Route → Middleware pattern

**Next Action:** Build admin panel + experience submission form
**Estimated Completion:** 1-2 weeks for full production readiness
