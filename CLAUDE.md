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

### ✅ Phase 0: Project Setup (This Week)
- [x] Initialize git repo
- [x] Create folder structure
- [x] Create CLAUDE.md
- [ ] Set up package.json (client + server)
- [ ] Create .env.example
- [ ] Create README with local dev setup

### 🔄 Phase 1: Foundation (Week 1–2)
**Goal:** Get auth + basic company CRUD working

- [ ] MongoDB schema (Users, Companies, PlacementDrives)
- [ ] Auth service (signup, login, JWT, refresh)
- [ ] Companies service (CRUD, statistics precomputation)
- [ ] React Auth flow (login page, protected routes)
- [ ] React Company list page
- [ ] Basic API tests

**Deliverable:** Student can login, see all companies, view basic company info.

### 🔄 Phase 2: Dashboard + Company Page (Week 3–4)
**Goal:** Core UI/UX from Book 2, Ch 6–7

- [ ] Dashboard widgets (Today's Goal, Upcoming Drives, Recommended Companies, Progress)
- [ ] Company Page hero + overview + hiring process timeline
- [ ] Bookmarking system (company-level)
- [ ] Notifications collection setup
- [ ] Real-time notification delivery (WebSocket)
- [ ] Mobile responsive design

**Deliverable:** Full dashboard UX, company page with hiring details.

### 🔄 Phase 3: Interview Experiences (Week 5–6)
**Goal:** Community-driven knowledge (Book 2, Ch 8)

- [ ] Experience submission form (structured, stepped)
- [ ] Database schema (Experience, Round, Questions, Comments, Votes)
- [ ] Quality scoring algorithm
- [ ] Moderation pipeline (automated + manual)
- [ ] Experience list + filters
- [ ] Comments + voting system
- [ ] AI Writing Assistant (grammar, missing sections)

**Deliverable:** Students can submit, read, comment, and upvote interview experiences.

### 🔄 Phase 4: Search + Discovery (Week 7)
**Goal:** Smart search & recommendations (Book 2, Ch 9)

- [ ] Full-text indexing setup (Meilisearch or Elasticsearch)
- [ ] Global search endpoint
- [ ] Scoped search (within company, within experiences)
- [ ] Search suggestions + autocomplete
- [ ] Filters (company, role, year, difficulty, verified)
- [ ] Typo tolerance + synonym mapping
- [ ] Ranking algorithm

**Deliverable:** Users can search companies, experiences, resources; get relevant results fast.

### 🔄 Phase 5: AI & Recommendations (Week 8)
**Goal:** AI summaries + smart recommendations (Book 4)

- [ ] AI summary generation pipeline (queued job)
- [ ] Claude API integration
- [ ] Company insights auto-generation
- [ ] Recommendation engine (rule-based scoring)
- [ ] Personalized dashboard suggestions
- [ ] Related experiences + similar companies

**Deliverable:** AI summarizes 100+ experiences → students read 1 summary instead.

### 🔄 Phase 6: Admin Panel + Analytics (Week 9)
**Goal:** Moderation, data management, insights

- [ ] Admin dashboard
- [ ] Company management (add/edit/delete)
- [ ] Experience moderation interface
- [ ] Analytics: placement year-wise, company-wise, branch-wise
- [ ] User management
- [ ] Notification templates

**Deliverable:** Admins can manage content, approve experiences, view analytics.

### 🔄 Phase 7: Production Hardening (Week 10)
**Goal:** Security, performance, observability

- [ ] Rate limiting
- [ ] Input sanitization (XSS, injection prevention)
- [ ] Structured logging + centralized aggregation
- [ ] Error tracking (Sentry or similar)
- [ ] Performance monitoring (latency, error rate)
- [ ] Caching strategy (Redis)
- [ ] Database indexing optimization

**Deliverable:** System is secure, observable, and performant.

### 🔄 Phase 8: Testing + Documentation (Week 11)
**Goal:** Quality assurance + handbook completion

- [ ] Unit tests (scoring, ranking, business logic)
- [ ] Integration tests (API endpoints)
- [ ] E2E tests (critical flows: signup, submit experience, search)
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Deployment guide
- [ ] Local dev setup guide

**Deliverable:** Test coverage >70%, all APIs documented, deployment ready.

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
**Next Action:** Phase 0 completion (package.json setup, .env.example)  
**Estimated Completion:** ~10 weeks from start
