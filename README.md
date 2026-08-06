# 🎓 PlaceHub — College Placement Intelligence Platform

A complete, open-source placement portal for college students built with React, Express, MongoDB, and AI.

**Built for SKIT. Scalable to any college.**

---

## What is PlaceHub?

PlaceHub transforms placement preparation from guesswork into data-driven decisions.

✅ **Company Knowledge Base**  
Every company that visited campus, their hiring process, package, eligibility.

✅ **Interview Experiences**  
Verified student interviews — what questions were asked, what mistakes students made, what worked.

✅ **AI-Powered Summaries**  
Read 300+ interview experiences in 2 minutes via AI.

✅ **Smart Search**  
Find "Companies asking Graphs" or "Remote jobs with no CGPA restriction."

✅ **Personalized Dashboard**  
See what you should prepare today, upcoming deadlines, recommended companies.

✅ **Community Mentorship**  
Placed students guide juniors. Reputation system rewards helpful contributions.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Redis (for caching + job queue)
- npm or yarn

### Local Development Setup

```bash
# 1. Clone repo
cd ~/Documents/College_Placement_HUB

# 2. Copy env template
cp .env.example .env
# Edit .env with your local MongoDB + Redis URLs

# 3. Install dependencies
cd client && npm install
cd ../server && npm install

# 4. Start MongoDB + Redis (Docker)
docker-compose up -d

# 5. Run migrations (TBD)
cd server && npm run migrate

# 6. Start dev servers (two terminals)

# Terminal 1 — Backend
cd server && npm run dev
# Runs on http://localhost:5000

# Terminal 2 — Frontend
cd client && npm run dev
# Runs on http://localhost:5173

# 7. Open browser
# http://localhost:5173
```

---

## Project Structure

```
PlaceHub-SKIT/
├── client/                  # React frontend (Vite)
├── server/                  # Express backend
├── shared-types/            # Shared TypeScript types
├── docs/                    # Full engineering handbook + guides
├── CLAUDE.md                # Project vision + roadmap
├── .env.example             # Environment template
└── README.md                # This file
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite + Redux + Tailwind |
| **Backend** | Node.js + Express |
| **Database** | MongoDB |
| **Cache** | Redis |
| **Search** | Meilisearch |
| **Async Jobs** | Bull |
| **Auth** | JWT + refresh tokens |
| **AI** | Claude API |
| **Hosting** | (Vercel/Railway - TBD) |

---

## Feature Roadmap

See [CLAUDE.md](./CLAUDE.md) for detailed 10-week roadmap.

### Phase 1: Foundation (Week 1–2)
Auth + Company CRUD + basic API

### Phase 2: Dashboard + Company Page (Week 3–4)
Core UI/UX, personalization, notifications

### Phase 3: Interview Experiences (Week 5–6)
Structured submissions, moderation, community voting

### Phase 4: Search + Discovery (Week 7)
Full-text search, filters, recommendations

### Phase 5: AI + Recommendations (Week 8)
Claude summaries, insight generation, personalized suggestions

### Phase 6: Admin Panel (Week 9)
Moderation tools, analytics, content management

### Phase 7: Production Hardening (Week 10)
Security, performance, observability, caching

### Phase 8: Testing + Deploy (Week 11)
Comprehensive test coverage, documentation

---

## Key Concepts

### Service-Oriented Architecture
Each service owns its own data:
- **Auth Service** → Users, Sessions
- **Companies Service** → Company data, Hiring info
- **Experience Service** → Interview submissions, Comments, Votes
- **Search Service** → Indexing, Query handling
- **Notification Service** → Delivery, Preferences
- **AI Service** → Summaries, Insights
- **Recommendation Service** → Personalized suggestions

### Database Design
- **MongoDB** for flexibility of interview-round data
- **Services own collections** (no cross-service direct DB queries)
- **Denormalized stats** recomputed via background jobs
- **Structured data** (not free text) for AI + analytics

### API Contracts
- REST, versioned (`/api/v1/...`)
- Consistent response envelope
- Rate limiting per endpoint
- Pagination (cursor-based for feeds, offset for lists)

### Caching Strategy
- **Redis** for sessions, JWTs, frequently viewed companies
- Dashboard aggregates cached (short TTL)
- Search suggestions cached
- Invalidated on writes

---

## Documentation

Full 100% engineering handbook included:

- **Book 1:** Foundation & Information Architecture
- **Book 2:** UI/UX Engineering (Dashboard, Company Page, Experiences, Search, Notifications)
- **Book 3:** Backend Architecture (System Design, Database, APIs)
- **Book 4:** AI & Recommendation Systems
- **Book 5:** DevOps & Infrastructure (CI/CD, Monitoring, IaC)
- **Book 6:** Security & Compliance
- **Book 7:** Testing Strategy
- **Book 8:** Interview Preparation (How to present this in interviews)

→ See [docs/PlaceHub_Engineering_Handbook.docx](./docs/PlaceHub_Engineering_Handbook.docx)

---

## Development Workflow

For each feature:

1. **Read the handbook** (find relevant chapter)
2. **Check roadmap** (see CLAUDE.md for phase)
3. **Write code** (following architecture)
4. **Test** (unit + integration)
5. **Submit PR** (with handbook specs reference)
6. **Update CLAUDE.md** (mark phase complete)

---

## Contributing

This is a solo project for now. All code follows the patterns in the engineering handbook.

**Before you code:**
- Read CLAUDE.md for the current phase
- Read the relevant handbook chapter
- Follow the API contracts (Book 3, Ch 3)
- Follow the database schema (Book 3, Ch 2)

---

## Testing

```bash
# Unit tests
npm test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch

# Integration tests (server)
cd server && npm run test:integration
```

---

## Deployment

(To be documented in Week 11)

---

## License

MIT

---

## Questions?

Every design decision is documented in the engineering handbook.

Not sure why something is architected a certain way? Check the handbook.

Need to add a feature? Follow the roadmap in CLAUDE.md.

---

**Built with 📚 Handbook-Driven Development**  
This project was designed using a complete engineering handbook first, then implemented to spec.
