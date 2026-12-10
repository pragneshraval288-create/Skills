---
name: backend-architecture
description: >
  Backend architecture skill for Codora. Covers Express.js API design, Prisma ORM with PostgreSQL,
  JWT authentication, bcrypt password hashing, Zod input validation, rate limiting, CORS/CSRF
  protection, request correlation IDs, structured error handling, and modular monolith patterns.
  Use when building, reviewing, or debugging backend APIs, database schemas, or authentication flows.
---

# Backend Architecture Skill

## Stack
- **Runtime**: Node.js 24.x LTS
- **Framework**: Express.js with modular router architecture
- **ORM**: Prisma 7.10 with PostgreSQL 16
- **Auth**: JWT (access + refresh tokens) with bcryptjs (cost ≥ 12)
- **Validation**: Zod schemas at every API boundary
- **Security**: Helmet, CORS, rate-limit, cookie-parser, compression

## API Design Rules
1. All routes under `/api/v1/` namespace
2. Every request gets a correlation ID (X-Request-ID)
3. Structured JSON error responses: `{ error: { code, message, details } }`
4. Input validation before any business logic
5. Parameterized queries only — no raw SQL
6. Never expose stack traces, secrets, or internal paths

## Auth Architecture
```
POST /api/v1/auth/register  → Create account, hash password, return JWT
POST /api/v1/auth/login     → Verify credentials, return access + refresh tokens
POST /api/v1/auth/refresh   → Rotate refresh token
POST /api/v1/auth/logout    → Invalidate session
GET  /api/v1/auth/me        → Get current user profile
```

## Middleware Stack Order
1. `helmet()` — Security headers
2. `cors()` — Cross-origin policy
3. `compression()` — Gzip responses
4. `express.json({ limit: '10kb' })` — Body parser with size limit
5. `morgan('combined')` — Request logging
6. `rateLimiter` — Per-IP rate limiting
7. `requestId` — Correlation ID injection
8. Route handlers
9. Error handler middleware

## Database Patterns
- Prisma schema with proper relations and indexes
- Soft deletes where appropriate (`deletedAt` timestamp)
- Immutable evidence tables (LearningEvidence, Certificate)
- Created/updated timestamps on all models
- UUID primary keys for security

## Error Handling
```javascript
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}
```

## Security Invariants
- Passwords: bcrypt, cost ≥ 12, never logged
- Tokens: JWT with expiry, refresh rotation
- Cookies: HttpOnly, Secure, SameSite=Lax
- Rate limit: 100 req/15min per IP (auth), 1000 req/15min (general)
- No secrets in client bundles or logs
- Server-side authorization at every endpoint
