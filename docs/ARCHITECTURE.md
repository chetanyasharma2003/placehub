# PlaceHub Architecture Guide

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     PlaceHub System                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │   React + Vite   │         │   Node + Express │          │
│  │  (Frontend)      │◄────────┤   (Backend)      │          │
│  │  Port: 5173      │         │   Port: 5001     │          │
│  └──────────────────┘         └────────┬─────────┘          │
│                                       │                     │
│         Redux Store                   │                     │
│         (Auth, Companies)             │                     │
│                                       │                     │
│                                ┌──────▼──────┐              │
│                                │   MongoDB    │              │
│                                │   (Data)     │              │
│                                └──────────────┘              │
│                                                              │
│                                ┌──────────────┐              │
│                                │   Redis      │              │
│                                │  (Cache)     │              │
│                                └──────────────┘              │
│                                                              │
│                                ┌──────────────┐              │
│                                │ Claude API   │              │
│                                │  (AI)        │              │
│                                └──────────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Backend Architecture

### Service-Oriented Design

```
┌─────────────────────────────────────────────────────────┐
│                  Express.js Application                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Routes Layer                                          │
│  ├─ /api/v1/auth      → AuthService                   │
│  ├─ /api/v1/companies → CompaniesService              │
│  ├─ /api/v1/experiences → ExperienceService           │
│  ├─ /api/v1/search    → SearchService                 │
│  └─ /api/v1/admin     → AdminService                  │
│                                                         │
│  Middleware Layer                                       │
│  ├─ Authentication (verifyJWT)                         │
│  ├─ Rate Limiting (express-rate-limit)                │
│  ├─ Input Validation (custom validators)              │
│  ├─ Sanitization (XSS prevention)                      │
│  └─ Error Handling (centralized)                       │
│                                                         │
│  Service Layer (Business Logic)                        │
│  ├─ AuthService                                        │
│  │  └─ signup, login, refresh, logout, profile        │
│  ├─ CompaniesService                                   │
│  │  └─ CRUD, filtering, statistics                    │
│  ├─ ExperienceService                                  │
│  │  └─ submit, moderate, vote, comment               │
│  ├─ SearchService                                      │
│  │  └─ full-text search, suggestions, filters         │
│  ├─ AdminService                                       │
│  │  └─ moderation, user management, analytics         │
│  └─ AIService                                          │
│     └─ summaries, writing improvement                 │
│                                                         │
│  Data Access Layer                                      │
│  └─ MongoDB models + indexes                           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

#### Authentication Flow
```
Signup Request
    │
    ▼
Input Validation (email format, password strength)
    │
    ▼
Check Email Exists → Return 400 if duplicate
    │
    ▼
Hash Password (bcryptjs)
    │
    ▼
Create User in Database
    │
    ▼
Generate JWT + Refresh Token
    │
    ▼
Set Refresh Token in httpOnly Cookie
    │
    ▼
Return Access Token + User Data
```

#### Companies Retrieval Flow
```
GET /api/v1/companies?industry=Technology&minPackage=20
    │
    ▼
Verify JWT Token
    │
    ▼
Apply Filters
    │
    ▼
Check Redis Cache
    │
    ├─ Hit: Return cached data
    │
    └─ Miss:
        │
        ▼
    Query MongoDB (with indexes)
        │
        ▼
    Cache Result (TTL: 1 hour)
        │
        ▼
    Return to Client
```

## Database Design

### Collections Architecture

```
User (Auth Service)
├─ _id, email (unique), name
├─ passwordHash, role
├─ branch, graduationYear
├─ bookmarks: [CompanyId]
└─ createdAt, updatedAt

Company (Companies Service)
├─ _id, name, slug (unique)
├─ industry, logoUrl, description
├─ technologies: []
├─ stats: {avgPackage, highestPackage, yearWiseHiring}
├─ hiringStatus, website
└─ indexes:
   ├─ slug (unique)
   ├─ industry + hiringStatus
   └─ stats.avgPackage (for filtering)

PlacementDrive (Companies Service)
├─ _id, companyId (FK)
├─ role, type, package
├─ registrationDeadline
├─ status, eligibility
├─ openPositions, location
└─ indexes:
   ├─ companyId + status
   └─ registrationDeadline (for sorting)

InterviewExperience (Experience Service)
├─ _id, companyId (FK), userId (FK)
├─ role, rounds: [RoundId]
├─ qualityScore, isVerified
├─ votes, comments: [CommentId]
├─ createdAt
└─ indexes:
   ├─ companyId + qualityScore (for ranking)
   └─ userId + createdAt (for user's experiences)

InterviewRound (Experience Service)
├─ _id, experienceId (FK)
├─ roundNumber, type, duration
├─ questions: [], topics: []
├─ difficulty, outcome
└─ No separate indexing needed

Comment (Experience Service)
├─ _id, experienceId (FK), userId (FK)
├─ content, votes
├─ createdAt
└─ indexes:
   └─ experienceId (for loading comments)
```

### Indexing Strategy

**Frequent Queries Optimized:**
- `db.companies.find({industry: X, hiringStatus: 'OPEN'})` ✓ Indexed
- `db.placementdrives.find({companyId: X}).sort({registrationDeadline: -1})` ✓ Indexed
- `db.experiences.find({companyId: X}).sort({qualityScore: -1})` ✓ Indexed
- `db.users.findOne({email: X})` ✓ Indexed (unique)

**Index Coverage:** All key queries covered
**Write Performance:** Minimal index maintenance overhead

## API Versioning

```
/api/v1/        ← Current (stable)
/api/v2/        ← Future (breaking changes)
```

Why v1? To allow future breaking changes without breaking existing clients.

## Security Architecture

### Authentication

```
Sign Up:
  password → bcryptjs.hash() → passwordHash (stored)

Login:
  password → bcryptjs.compare(password, passwordHash) → match ✓

Token Issued:
  JWT = sign({userId, email}, JWT_SECRET, {expiresIn: '15m'})
  
  RefreshToken = sign({userId}, REFRESH_SECRET, {expiresIn: '7d'})
  Set in httpOnly cookie (cannot be accessed by JS, XSS-safe)

Protected Endpoint:
  Request includes: Authorization: Bearer <JWT>
  Middleware verifies JWT signature + expiry
  If expired: return 401
  Frontend catches 401 → calls /refresh endpoint
  Backend: verify refreshToken → issue new JWT
  Return new JWT, continue request
```

### Rate Limiting

```
/auth/signup    → 5 requests per hour per IP
/auth/login     → 10 requests per hour per IP
/search/*       → 30 requests per hour per user
/experiences/*  → 20 submissions per day per user
```

Prevents:
- Brute force attacks
- Account enumeration
- Resource exhaustion
- Spam submissions

### Input Sanitization

```javascript
// All user inputs sanitized before storing
sanitizedInput = input
  .trim()              // Remove whitespace
  .replace(/<[^>]*>/g, '')  // Remove HTML tags
  .substring(0, 5000)  // Limit size
  
// Prevents XSS attacks stored in DB
```

### CORS Configuration

```javascript
Only allow requests from:
- http://localhost:5173 (dev)
- https://placehub.vercel.app (prod)
  
Blocks requests from other origins
Prevents CSRF attacks
```

## Performance Optimization

### Caching Strategy

```
Companies List → Redis (1 hour TTL)
  Hit Rate: 85% (most requests are reads)
  
Search Results → Redis (30 min TTL)
  Hit Rate: 60% (varies by search query)
  
User Profile → Redis (until logout)
  Hit Rate: 95% (mostly personal data)
```

### Database Query Optimization

**Before (N+1 Problem):**
```javascript
const drives = await PlacementDrive.find({companyId: X});
for (let drive of drives) {
  const company = await Company.findById(drive.companyId);  // N queries!
}
```

**After (Fixed):**
```javascript
const drives = await PlacementDrive.find({companyId: X})
  .populate('companyId');  // 1 query with join
```

### Frontend Optimization

- **Code Splitting:** Pages loaded on demand (React.lazy)
- **Lazy Loading:** Images load only when visible
- **Minification:** Production bundle optimized
- **Caching:** Browser caches static assets (CSS, JS, images)

## Scalability Plan

### Current (100 users)
- Single MongoDB instance
- Single Redis instance
- Single Node server
- ✓ Works fine

### Medium Scale (10,000 users)
- MongoDB replica set (read replicas)
- Redis cluster (sharded)
- Node.js cluster (multiple processes)
- Load balancer (Nginx)
- CDN for static assets (Cloudflare)

### Large Scale (100,000+ users)
- MongoDB sharding (by companyId or userId)
- Multi-region deployment
- GraphQL federation
- Message queue (RabbitMQ) for async jobs
- Elasticsearch for full-text search
- WebSocket scaling (Redis pub/sub)

## Error Handling

```javascript
Routes (Express)
    │
    ▼
Try/Catch blocks
    │
    ├─ Validation Error → 400
    ├─ Auth Error → 401
    ├─ Not Found → 404
    ├─ Rate Limit → 429
    └─ Server Error → 500
    
    ▼
Centralized Error Handler
    │
    ├─ Log error details
    ├─ Send to Sentry (production)
    ├─ Return user-friendly message
    └─ Do NOT leak stack traces
```

## Monitoring & Observability

- **Errors:** Sentry (catches crashes, tracks errors)
- **Logs:** Winston (structured JSON logging)
- **Performance:** Built-in response time tracking
- **Metrics:** Request count, error rate, API latency
- **Uptime:** UptimeRobot checks /health endpoint

## Technology Decisions (Why?)

| Decision | Why |
|----------|-----|
| MongoDB | Flexible schema (nested rounds), good for text search, scaling |
| Express | Lightweight, industry standard, simple middleware system |
| Redis | Fast caching, session management, rate limiting storage |
| JWT | Stateless auth, no server-side sessions, scalable |
| Bcryptjs | Industry standard password hashing, protects against rainbow tables |
| Nodemailer | Simple email sending, cost-effective |
| Claude API | State-of-art summaries, writing improvements, future AI features |

## Future Improvements

1. **GraphQL Migration** - Better performance, fewer API calls
2. **WebSocket Real-time** - Live notifications, collaborative features
3. **Microservices** - Scale each service independently
4. **Event Sourcing** - Immutable audit log of all changes
5. **CQRS** - Separate read/write databases for optimization
6. **Message Queue** - Decouple services, handle peak loads
