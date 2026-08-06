# PlaceHub — Local Development Setup

## Prerequisites

- Node.js 18+ ([download](https://nodejs.org/))
- MongoDB ([local install](https://www.mongodb.com/docs/manual/installation/) or [Atlas cloud](https://www.mongodb.com/cloud/atlas))
- Redis ([local install](https://redis.io/docs/getting-started/) or [Docker](https://www.docker.com/))
- Git

## Quick Start

### 1. Clone & Navigate

```bash
cd ~/Documents/College_Placement_HUB
```

### 2. Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your local MongoDB + Redis URLs
# Default for local development:
# MONGODB_URI=mongodb://root:password@localhost:27017/placehub?authSource=admin
# REDIS_HOST=localhost
# REDIS_PORT=6379
```

### 3. Start Services (Docker)

```bash
# Start MongoDB, Redis, Meilisearch
cd server
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 4. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 5. Run Development Servers

```bash
# Terminal 1 — Backend (from server/)
npm run dev
# Server runs on http://localhost:5000
# API available at http://localhost:5000/api/v1

# Terminal 2 — Frontend (from client/)
npm run dev
# App runs on http://localhost:5173
```

### 6. Open Browser

```
http://localhost:5173
```

### 7. Test Signup

Create test user:

- Email: `test@skit.ac.in`
- Password: `TestPass123`
- Branch: `CSE`
- Graduation Year: `2026`

## API Documentation

All endpoints require `Authorization: Bearer <JWT_TOKEN>` header (except login/signup/public routes).

### Authentication

- `POST /api/v1/auth/signup` — Register
- `POST /api/v1/auth/login` — Login
- `POST /api/v1/auth/refresh` — Refresh token
- `GET /api/v1/auth/me` — Current user
- `PATCH /api/v1/auth/profile` — Update profile
- `POST /api/v1/auth/logout` — Logout

### Companies

- `GET /api/v1/companies` — List all companies
- `GET /api/v1/companies/:id` — Get company details
- `GET /api/v1/companies/slug/:slug` — Get by slug
- `GET /api/v1/companies/:id/drives` — Company's hiring drives
- `GET /api/v1/companies/:id/statistics` — Company statistics
- `GET /api/v1/companies/upcoming/drives` — Upcoming drives (personalized)
- `GET /api/v1/companies/search/suggestions` — Company search autocomplete

### Interview Experiences

- `GET /api/v1/experiences` — List published experiences
- `GET /api/v1/experiences/:id` — Get experience details
- `POST /api/v1/experiences` — Create new (draft)
- `PATCH /api/v1/experiences/:id` — Update draft
- `POST /api/v1/experiences/:id/submit` — Submit for review
- `POST /api/v1/experiences/:id/vote` — Vote helpful/not helpful
- `POST /api/v1/experiences/:id/comments` — Add comment
- `GET /api/v1/experiences/:id/comments` — Get comments

### Search

- `GET /api/v1/search?q=query` — Global search
- `GET /api/v1/search/companies?q=query` — Search companies
- `GET /api/v1/search/experiences?q=query` — Search experiences
- `GET /api/v1/search/suggestions?q=query` — Search suggestions

## Debugging

### Backend Logs

```bash
# See structured logs
cd server && npm run dev

# MongoDB connection issues? Check:
# 1. Docker container running: docker-compose ps
# 2. URI in .env is correct
# 3. Database name matches
```

### Frontend Errors

```bash
# Check browser console (F12)
# Check network tab for API responses
# Redux DevTools extension recommended
```

### Database

```bash
# Connect to MongoDB directly
mongosh

# List databases
show dbs

# Use PlaceHub database
use placehub

# View collections
show collections

# Sample query
db.users.find().pretty()
```

## Testing API with Postman

1. Install [Postman](https://www.postman.com/downloads/)
2. Import environment from `docs/postman_environment.json` (TBD)
3. Run requests with auto-token refresh

Or use curl:

```bash
# Signup
curl -X POST http://localhost:5000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@skit.ac.in",
    "password": "SecurePass123",
    "branch": "CSE",
    "graduationYear": 2026
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@skit.ac.in",
    "password": "SecurePass123"
  }'

# Get companies (with token)
curl -X GET http://localhost:5000/api/v1/companies \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Stopping Services

```bash
# Stop Docker containers
cd server
docker-compose down

# Stop Node servers
# Press Ctrl+C in respective terminals
```

## Troubleshooting

### "Cannot connect to MongoDB"

```bash
# Check Docker
docker-compose ps

# Restart if needed
docker-compose restart mongodb

# Check logs
docker-compose logs mongodb
```

### "Port already in use"

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

### "CORS errors"

Make sure `CLIENT_URL` in `.env` matches frontend URL (default http://localhost:5173)

### "JWT token expired"

The app auto-refreshes tokens. If you manually test, use refresh endpoint to get new token.

## Next Steps

1. Read API.md for complete endpoint documentation
2. Check CLAUDE.md for development roadmap
3. Explore the codebase structure in README.md
4. Start building features!
