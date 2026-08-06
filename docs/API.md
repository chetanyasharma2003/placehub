# PlaceHub API Reference

**Base URL**: `http://localhost:5000/api/v1` (development)

**Authentication**: All endpoints except auth/login/signup require:
```
Authorization: Bearer <accessToken>
```

**Response Format**:
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... } // pagination info if applicable
}
```

Error response:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Detailed error message"
  }
}
```

---

## Authentication

### POST `/auth/signup`

Register a new user.

**Body**:
```json
{
  "name": "John Doe",
  "email": "john@skit.ac.in",
  "password": "SecurePass123",
  "branch": "CSE",
  "graduationYear": 2026
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "user": { "_id", "name", "email", "branch", ... },
    "accessToken": "eyJhbGc..."
  }
}
```

---

### POST `/auth/login`

Login and get tokens.

**Body**:
```json
{
  "email": "john@skit.ac.in",
  "password": "SecurePass123"
}
```

**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc..."
  }
}
```

Sets httpOnly cookie: `refreshToken`

---

### POST `/auth/refresh`

Refresh access token using refresh cookie.

**Response** (200):
```json
{
  "success": true,
  "data": { "accessToken": "eyJhbGc..." }
}
```

---

### GET `/auth/me`

Get current authenticated user.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@skit.ac.in",
      "branch": "CSE",
      "graduationYear": 2026,
      "verificationLevel": "UNVERIFIED",
      "reputation": 0
    }
  }
}
```

---

### PATCH `/auth/profile`

Update user profile.

**Body** (any subset):
```json
{
  "name": "Jane Doe",
  "branch": "ECE",
  "graduationYear": 2027,
  "cgpa": 8.5
}
```

**Response** (200): Updated user object

---

### POST `/auth/logout`

Logout (clears refresh token cookie).

---

## Companies

### GET `/companies`

List all companies with optional filters.

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 20)
- `search` - Search by name or aliases
- `industry` - Filter by industry
- `hiringStatus` - "OPEN", "CLOSED", "UPCOMING"
- `sort` - "-updatedAt" (default), "name", "-stats.avgPackage"

**Example**: `GET /companies?search=Microsoft&page=1&limit=10`

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "Microsoft",
      "slug": "microsoft",
      "industry": "Technology",
      "logoUrl": "...",
      "hiringStatus": "OPEN",
      "stats": {
        "avgPackage": 22,
        "highestPackage": 45,
        "yearWiseHiring": [
          { "year": 2024, "studentCount": 51, "avgPackage": 22 }
        ]
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 156,
    "pages": 16
  }
}
```

---

### GET `/companies/:id`

Get company details by ID.

**Response** (200): Company object (same as list)

---

### GET `/companies/slug/:slug`

Get company by URL-friendly slug.

**Example**: `GET /companies/slug/microsoft`

**Response** (200): Company object

---

### GET `/companies/:id/drives`

Get all hiring drives for a company.

**Query**: `page`, `limit`

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "companyId": "...",
      "role": "Software Engineer",
      "type": "FULL_TIME",
      "package": { "totalLPA": 22 },
      "registrationDeadline": "2026-08-31T23:59:00Z",
      "status": "REGISTRATION_OPEN"
    }
  ],
  "meta": { ... }
}
```

---

### GET `/companies/:id/statistics`

Get company hiring statistics.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "stats": {
      "avgPackage": 22,
      "highestPackage": 45,
      "yearWiseHiring": [
        { "year": 2024, "studentCount": 51, "avgPackage": 22 },
        { "year": 2023, "studentCount": 34, "avgPackage": 20 }
      ]
    }
  }
}
```

---

### GET `/companies/upcoming/drives`

Get upcoming drives personalized for current user.

**Query**:
- `page`, `limit` (pagination)
- `branch` - Optional branch filter
- `graduationYear` - Optional year filter
- `cgpa` - Optional CGPA filter

**Response** (200): Array of drives

---

### GET `/companies/search/suggestions`

Get autocomplete suggestions for company search.

**Query**: `q` (required, min 2 chars), `limit`

**Response** (200):
```json
{
  "success": true,
  "data": {
    "suggestions": [
      { "_id": "...", "name": "Microsoft", "slug": "microsoft" },
      { "_id": "...", "name": "Meta", "slug": "meta" }
    ]
  }
}
```

---

## Interview Experiences

### GET `/experiences`

List published interview experiences.

**Query**:
- `page`, `limit`
- `companyId` - Filter by company
- `role` - Filter by role
- `year` - Filter by year
- `difficulty` - 1-5

**Response** (200): Array of experiences with author and rounds populated

---

### GET `/experiences/:id`

Get experience details including comments.

**Response** (200):
```json
{
  "success": true,
  "data": {
    "experience": {
      "_id": "...",
      "companyId": "...",
      "authorId": { "name": "John", "verificationLevel": "PLACED_STUDENT" },
      "role": "Software Engineer",
      "year": 2024,
      "outcome": "SELECTED",
      "difficulty": 4,
      "rounds": [
        {
          "_id": "...",
          "type": "ONLINE_ASSESSMENT",
          "duration": "90 minutes",
          "codingQuestions": [
            {
              "title": "Two Sum",
              "difficulty": "MEDIUM",
              "topic": "Arrays",
              "solved": true
            }
          ]
        }
      ],
      "qualityScore": 87,
      "helpfulVotes": { "helpful": 42, "notHelpful": 3 },
      "views": 156
    }
  }
}
```

---

### POST `/experiences`

Create a new experience (draft).

**Body**:
```json
{
  "companyId": "...",
  "role": "Software Engineer",
  "year": 2024,
  "hiringType": "FULL_TIME",
  "outcome": "SELECTED",
  "difficulty": 4,
  "overallRating": 4
}
```

**Response** (201): Experience object with status "DRAFT"

---

### PATCH `/experiences/:id`

Update draft experience (only author).

**Body**: Any fields to update

**Response** (200): Updated experience

---

### POST `/experiences/:id/submit`

Submit draft for review/publication.

**Response** (200): Experience with status "SUBMITTED"

---

### POST `/experiences/:id/vote`

Vote on experience helpfulness.

**Body**:
```json
{
  "voteType": "helpful" // or "notHelpful", "appreciated", "usefulTip"
}
```

**Response** (200): Updated experience with new vote counts

---

### POST `/experiences/:id/comments`

Add comment to experience.

**Body**:
```json
{
  "text": "Great tips for system design round!"
}
```

**Response** (201):
```json
{
  "success": true,
  "data": {
    "comment": {
      "_id": "...",
      "experienceId": "...",
      "authorId": "...",
      "text": "Great tips...",
      "createdAt": "2026-08-07T10:30:00Z"
    }
  }
}
```

---

### GET `/experiences/:id/comments`

Get comments on an experience.

**Query**: `page`, `limit`

**Response** (200): Array of comments with author info

---

## Search

### GET `/search?q=query`

Global search across companies and experiences.

**Query**:
- `q` (required, min 2 chars) - Search term
- `limit` - Results per type (default 20)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "companies": [
      { "_id": "...", "name": "Microsoft", ... }
    ],
    "experiences": [
      { "_id": "...", "role": "Software Engineer", ... }
    ]
  }
}
```

---

### GET `/search/companies?q=query`

Search only companies.

**Response** (200): Array of companies

---

### GET `/search/experiences?q=query`

Search only experiences by role or topic.

**Response** (200): Array of experiences

---

### GET `/search/suggestions?q=query`

Get search suggestions for autocomplete.

**Response** (200): Array of company name suggestions

---

## Rate Limiting

All endpoints are rate limited:

- **General API**: 100 requests per 15 minutes (per IP)
- **Auth endpoints**: 5 attempts per 15 minutes (per IP)
- **Search**: 30 requests per minute (per IP)

When rate limited, receives 429 response with `Retry-After` header.

---

## Error Codes

- `VALIDATION_ERROR` - Input validation failed
- `UNAUTHORIZED` - Missing/invalid token
- `FORBIDDEN` - Access denied
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource already exists (e.g., email)
- `TOO_MANY_REQUESTS` - Rate limit exceeded
- `INVALID_TOKEN` - Token expired or malformed
- `LOGIN_ERROR` - Auth failed
- `INTERNAL_ERROR` - Server error

---

See `SETUP.md` for how to test these endpoints locally.
