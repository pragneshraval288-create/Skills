# Specification Mining Report — WorkWala API Architecture Stabilization

**Author:** `spec_miner_survey_1`  
**Date:** 2026-11-05  
**Integrity Mode:** Development  
**Subject Repository:** `c:\Users\hp\OneDrive\Desktop\WorkWala`  
**Primary Authoritative Sources:**
- `WorkWala_PROMPTS/05_TASK_01_ARCHITECTURE_STABILIZATION.md`
- `WorkWala_PROMPTS/18_TASK_14_API_DATABASE_RELIABILITY.md`
- `WorkWala_PROMPTS/04_TASK_00_PREFLIGHT_AND_BASELINE_AUDIT.md`
- `WorkWala_PROMPTS/06_TASK_02_AUTH_IDENTITY_SECURITY.md`
- `WorkWala_PROMPTS/08_TASK_04_WORKER_ONBOARDING_DASHBOARD.md`
- `WorkWala_PROMPTS/09_TASK_05_BUSINESS_ONBOARDING_DASHBOARD.md`
- `WorkWala_PROMPTS/10_TASK_06_BOOKING_LIFECYCLE_ENGINE.md`
- `WorkWala_PROMPTS/11_TASK_07_MATCHING_ENGINE.md`
- `WorkWala_PROMPTS/12_TASK_08_ATTENDANCE_SYSTEM.md`
- `WorkWala_PROMPTS/13_TASK_09_PAYMENT_PAYOUT_ENGINE.md`
- `WorkWala_PROMPTS/14_TASK_10_RATINGS_REVIEWS_SYSTEM.md`
- `WorkWala_PROMPTS/15_TASK_11_SAFETY_INCIDENT_REPORTING.md`
- `WorkWala_PROMPTS/16_TASK_12_NOTIFICATIONS_COMMUNICATIONS.md`
- `WorkWala_PROMPTS/17_TASK_13_ADMIN_OPS_PANEL.md`
- `WorkWala_PROMPTS/01_MASTER_AGENT_RULES.md`
- `WorkWala_PROMPTS/ARCHITECTURE.md`
- `WorkWala_MASTER_40_PHASES.md`
- `packages/shared/src/` (enums, types, constants, validators)
- `ORIGINAL_REQUEST.md`

---

## 1. Executive Summary

This report delivers the comprehensive architectural specification for scaffolding the production NestJS backend application `@workwala/api` in the WorkWala monorepo. It details all requirements for:
1. The 14 core modules (`auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, `health`) and their exact file structures (`*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.entity.ts`, `*.spec.ts`), contracts, schemas, and DI wiring.
2. The `/health` endpoint and Swagger/OpenAPI documentation at `/api/docs`.
3. The Global Exception Filter standardizing error responses across all routes.
4. The Request ID Middleware handling `X-Request-Id` tracing.
5. Standalone startup capability guaranteeing clean boot on port 3000 without requiring live external PostgreSQL or Redis instances.
6. Integration with `@workwala/shared` and monorepo conventions.

---

## 2. Features Discovered

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Architecture | 14 Core Modules Scaffolding | Implementation of 14 modular sub-domains in `apps/api/src/modules/` | NestJS module imports in `AppModule` | Registered controllers, providers, exports | Circular dependency or missing provider error | `05_TASK_01`, `ARCHITECTURE.md` |
| 2 | Architecture | Six-File Module Convention | Every module must possess exactly 6 standardized files: `.module.ts`, `.controller.ts`, `.service.ts`, `.dto.ts`, `.entity.ts`, `.spec.ts` | TypeScript classes and interfaces | Modular separation of concerns | Compile-time validation failure | `05_TASK_01:515` |
| 3 | Observability | `/health` Endpoint | Endpoint reporting system operational readiness and dependency connectivity | HTTP GET `/health` | JSON: `status`, `database`, `redis`, `paymentProvider`, `uptime`, `timestamp` | HTTP 200 with degraded/disconnected status if dependencies offline | `18_TASK_14:38`, `ORIGINAL_REQUEST.md` |
| 4 | Documentation | Swagger/OpenAPI at `/api/docs` | Auto-generated interactive API specification and UI | HTTP GET `/api/docs` | HTML Swagger UI & OpenAPI v3 JSON spec | HTTP 404 if misconfigured | `18_TASK_14:70`, `ORIGINAL_REQUEST.md` |
| 5 | Resilience | Global Exception Filter | Uniform JSON error response handler intercepting all HttpExceptions and unhandled runtime exceptions | Any thrown exception | `{ statusCode, message, error, details, timestamp, path, requestId }` | Fallback 500 Internal Server Error without leaking PII | `18_TASK_14:22`, `ORIGINAL_REQUEST.md` |
| 6 | Tracing | Request ID Middleware | Assigns or forwards unique UUID for request tracing via `X-Request-Id` | HTTP Header `X-Request-Id` (optional) | Attaches `requestId` to req/res and response header `X-Request-Id` | Generates new UUID v4 if missing | `ORIGINAL_REQUEST.md:20`, `18_TASK_14:31` |
| 7 | Deployment | Standalone Startup Mode | Ability to start on port 3000 and serve requests without live Postgres or Redis | `node dist/main.js` or `pnpm start` | Listening on port 3000 | Fails with ECONNREFUSED if hard-coded DB connection is blocking | `ORIGINAL_REQUEST.md:23` |
| 8 | Shared Lib | `@workwala/shared` Integration | Workspace package integration for enums, constants, types, and phone validators | Workspace import `@workwala/shared` | Types, enums, constants available across API | Module resolution error if shared package not built | `packages/shared`, `05_TASK_01` |
| 9 | Core Module | `auth` Module | Phone OTP auth, JWT access/refresh token management, session invalidation | Phone (+91), OTP (6-digit) | Access token (15m), refresh token (30d), user info | Rate limit (5 OTP/hr), max 5 attempts lockout | `06_TASK_02:18`, `05_TASK_01:17` |
| 10 | Core Module | `users` Module | User profile CRUD, role management (7 roles), language preference | Profile updates, role queries | User profile, language preference (Gujarati, Hindi, English) | 404 User Not Found, 400 Invalid Input | `05_TASK_01:17`, `06_TASK_02:99` |
| 11 | Core Module | `workers` Module | Worker profile, skills, weekly availability, max travel distance, orientation | Worker onboarding data, availability matrix | Worker profile, verification status | Age < 18 rejection, invalid location | `05_TASK_01:43`, `08_TASK_04` |
| 12 | Core Module | `businesses` Module | Business profiles, address, premises photo, supervisors, conduct/safety terms | Business details, proof docs, terms acceptance | Business profile, verification status | Unverified business posting block | `05_TASK_01:109`, `09_TASK_05` |
| 13 | Core Module | `shifts` Module | Shift posting, templates, headcount, wage calculation, prohibited tasks | Shift specs, dates, hours, pay | Shift posting entity, cost breakdown | Wage below minimum wage config warning | `05_TASK_01:160`, `09_TASK_05:58` |
| 14 | Core Module | `bookings` Module | Booking state machine (15 states), transitions, cancellations, replacements | Status transition triggers, cancellation reasons | Updated booking entity, audit entry | Invalid transition throws BadRequestException | `10_TASK_06:14`, `05_TASK_01:222` |
| 15 | Core Module | `matching` Module | Rules-based worker-shift matching by distance, availability, skills, scoring | Shift details, worker pool | Ranked eligible workers list, match scores | Exclusion of blocked businesses/conflicts | `11_TASK_07:13`, `05_TASK_01:461` |
| 16 | Core Module | `attendance` Module | Time-limited signed QR tokens (5m), supporting PostGIS geofence, check-in/out | QR scan payload, worker coordinates, PIN | Attendance verification event, booking status update | Expired token / replayed nonce rejection | `12_TASK_08:13`, `05_TASK_01:262` |
| 17 | Core Module | `payments` Module | Split payment hold/capture, worker payouts (24h SLA), append-only ledger | Payment intent, gateway webhooks, payouts | Payment record, ledger entries, settlement status | Idempotency key conflict, webhook signature fail | `13_TASK_09:13`, `05_TASK_01:286` |
| 18 | Core Module | `ratings` Module | Two-way ratings (punctuality, tasks, professionalism, safety), dispute flow | Rating dimensions (1-5), comments, private feedback | Rating record, updated average score | 72h window expiry, duplicate rating block | `14_TASK_10:13`, `05_TASK_01:333` |
| 19 | Core Module | `complaints` Module | Safety incidents & harassment reporting, severity levels, emergency panic | Complaint payload, evidence URLs, panic trigger | Incident case number, emergency alert dispatch | Unauthorized evidence access block | `15_TASK_11:13`, `05_TASK_01:359` |
| 20 | Core Module | `notifications` Module | Push (FCM), SMS (MSG91/Twilio), in-app notifications, BullMQ queues | Notification event, user ID, channel, template | Dispatched notification, read status | Failure retries with exponential backoff | `16_TASK_12:13`, `05_TASK_01:392` |
| 21 | Core Module | `admin` Module | Operations dashboard, verification queue, wage config, audit log | Review actions, wage adjustments, zone definitions | Admin KPIs, immutable audit log entries | Unauthorized role access (RBAC) rejection | `17_TASK_13:13`, `05_TASK_01:417` |

---

## 3. Edge Cases & Invariant Matrix

| # | Feature | Input / Condition | Observed / Documented Behavior | Authoritative Spec |
|---|---------|-------------------|--------------------------------|-------------------|
| 1 | Standalone Startup | PostgreSQL or Redis daemon offline at boot | API server boots successfully on port 3000 without crashing; `/health` returns HTTP 200 with `"database": "disconnected"`, `"redis": "disconnected"`. | `ORIGINAL_REQUEST.md:23-25` |
| 2 | Request ID Middleware | Incoming request has header `X-Request-Id: client-uuid-123` | Middleware preserves and forwards `client-uuid-123` on `req` and sets header in `res`; does NOT generate a new UUID. | `18_TASK_14:31`, `ORIGINAL_REQUEST.md:21` |
| 3 | Request ID Middleware | Incoming request lacks `X-Request-Id` | Middleware generates a new valid UUID v4 (via `crypto.randomUUID()`), attaches to `req`, and sets `res.setHeader('X-Request-Id', uuid)`. | `ORIGINAL_REQUEST.md:21` |
| 4 | Global Exception Filter | Thrown exception is an unhandled `Error('Database failure')` | Filter intercepts error, logs it, redacts sensitive details, returns HTTP 500 with `{ statusCode: 500, message: "Internal server error", error: "InternalServerError", details: null, timestamp, path, requestId }`. | `18_TASK_14:15, 23-34` |
| 5 | Global Exception Filter | Thrown exception is `HttpException` (e.g. `BadRequestException(['phone is invalid'])`) | Filter extracts status 400, parses response object, populates `message`, `error`, `path`, and attaches `requestId`. | `18_TASK_14:15` |
| 6 | Privacy Invariant | Error details contain PII (Aadhaar, phone number, password) | Filter logs structured error but scrubs PII; never returns credentials or sensitive personal information in response payload. | `01_MASTER_AGENT_RULES.md:A4` |
| 7 | Booking State Machine | Invalid state transition (e.g. `confirmed` directly to `closed`) | Throws `BadRequestException` (`Cannot transition from confirmed to closed`); booking state unchanged. | `10_TASK_06:198-200` |
| 8 | Shift Visibility | Worker browses unconfirmed shift | Shift details display locality and distance only; exact address and contact details hidden until booking is confirmed. | `08_TASK_04:132` |
| 9 | Attendance QR Code | Scanned QR code older than 5 minutes or nonce already used | Verification fails; attendance rejected with replay/expired token error. | `12_TASK_08:28, 39` |
| 10 | Attendance Geofence | Geofence check fails (> 200m) but QR signature and employer confirmation valid | Check-in is NOT blocked; succeeds with `geofence_verified: false` and audit flag for ops review. | `12_TASK_08:57, 102` |
| 11 | Financial Ledger | Request to update or delete a payment ledger row | Prohibited; database schema and application contracts enforce APPEND-ONLY ledger entries. | `05_TASK_01:327`, `13_TASK_09:68` |
| 12 | Worker Rating | Worker receives low rating (< 3.0) | System triggers coaching notification; NEVER causes automatic account deactivation. | `14_TASK_10:47-49` |
| 13 | TypeScript Build | `tsc -p tsconfig.json` compiles `src/modules/*/*.spec.ts` | If Jest global types (`describe`, `it`, `expect`) are referenced without `@types/jest`, `tsc` fails. `apps/api` must either include `@types/jest` in devDependencies or exclude `**/*.spec.ts` from compilation. | Observed in TypeScript compiler check |

---

## 4. Deep-Dive Specifications by Core Area

### 4.1 The 14 Core Modules Specification

Directory layout: `apps/api/src/modules/`

Every module folder must contain:
1. `<module>.module.ts`: NestJS Module declaration
2. `<module>.controller.ts`: NestJS Controller with REST routes and `@ApiTags()`
3. `<module>.service.ts`: NestJS `@Injectable()` service
4. `<module>.dto.ts`: TypeScript classes/interfaces for DTOs
5. `<module>.entity.ts`: Domain models mapping PostgreSQL schema
6. `<module>.spec.ts`: Unit test file verifying controller and service instantiation

#### Module 1: `auth`
- **Location:** `src/modules/auth/`
- **Responsibilities:** Phone OTP generation, sending (Twilio/MSG91/Gupshup placeholder), verification, JWT token issuance (15-minute access, 30-day refresh), token rotation, session revocation, admin TOTP MFA.
- **Routes:**
  - `POST /api/v1/auth/otp/send` — Request OTP (Body: `SendOtpDto { phone: string }`)
  - `POST /api/v1/auth/otp/verify` — Verify OTP (Body: `VerifyOtpDto { phone: string, otp: string }`)
  - `POST /api/v1/auth/token/refresh` — Refresh access token (Body: `RefreshTokenDto { refreshToken: string }`)
  - `POST /api/v1/auth/logout` — Revoke session
  - `GET /api/v1/auth/me` — Current authenticated user
- **Entities:** `AuthSession`, `OtpVerification`
- **DTOs:** `SendOtpDto`, `VerifyOtpDto`, `RefreshTokenDto`, `AuthResponseDto`

#### Module 2: `users`
- **Location:** `src/modules/users/`
- **Responsibilities:** User entity lifecycle, profile retrieval, role management (`UserRole`: worker, business, household_customer, driver_partner, ops_support, safety_manager, super_admin), language preference (`gujarati`, `hindi`, `english`).
- **Routes:**
  - `GET /api/v1/users/profile` — Get current user
  - `PUT /api/v1/users/profile` — Update user profile
  - `GET /api/v1/users/:id` — Admin get user by ID
- **Entities:** `User`
- **DTOs:** `UpdateUserProfileDto`, `UserResponseDto`

#### Module 3: `workers`
- **Location:** `src/modules/workers/`
- **Responsibilities:** Worker profiles, verification status (`VerificationLevel`), skills array, availability calendar, maximum travel distance (2–20 km), orientation module completion flag.
- **Routes:**
  - `POST /api/v1/workers/profile` — Initialize worker profile
  - `GET /api/v1/workers/profile` — Get worker profile
  - `PUT /api/v1/workers/profile` — Update skills and preferences
  - `PUT /api/v1/workers/availability` — Update weekly availability matrix
  - `POST /api/v1/workers/orientation/complete` — Mark orientation completed
- **Entities:** `WorkerProfile`, `WorkerAvailability`, `VerificationCheck`
- **DTOs:** `CreateWorkerProfileDto`, `UpdateWorkerProfileDto`, `WorkerAvailabilityDto`

#### Module 4: `businesses`
- **Location:** `src/modules/businesses/`
- **Responsibilities:** Business entity management, establishment address, premises photo URL, supervisor and emergency contacts, terms of conduct and safety acceptance.
- **Routes:**
  - `POST /api/v1/businesses` — Register business profile
  - `GET /api/v1/businesses/me` — Get current business profile
  - `PUT /api/v1/businesses/me` — Update business profile
  - `POST /api/v1/businesses/terms/accept` — Accept conduct and safety terms
- **Entities:** `Business`
- **DTOs:** `CreateBusinessDto`, `UpdateBusinessDto`, `BusinessResponseDto`

#### Module 5: `shifts`
- **Location:** `src/modules/shifts/`
- **Responsibilities:** Shift posting lifecycle, shift templates, duties and prohibited tasks, wage calculation (worker pay, platform fee 15%, GST 18%), headcount tracking.
- **Routes:**
  - `POST /api/v1/shifts` — Create new shift posting
  - `GET /api/v1/shifts` — Query/filter shifts (by location, date, category)
  - `GET /api/v1/shifts/:id` — Get shift details
  - `PUT /api/v1/shifts/:id` — Update draft shift
  - `DELETE /api/v1/shifts/:id` — Cancel shift
- **Entities:** `ShiftPosting`, `ShiftTemplate`, `ServiceCategory`
- **DTOs:** `CreateShiftDto`, `UpdateShiftDto`, `ShiftQueryDto`, `ShiftResponseDto`

#### Module 6: `bookings`
- **Location:** `src/modules/bookings/`
- **Responsibilities:** Core 15-state booking engine state machine (`confirmed`, `worker_en_route`, `checked_in`, `in_progress`, `checked_out`, `employer_confirmed`, `payment_settled`, `closed`, `cancelled_by_employer`, `cancelled_by_worker`, `worker_no_show`, `replacement_requested`, `disputed`, `safety_hold`, `refund_pending`), cancellation refunds/worker travel compensation, early checkout with reason codes.
- **Routes:**
  - `POST /api/v1/bookings` — Create booking
  - `GET /api/v1/bookings` — List user's bookings
  - `GET /api/v1/bookings/:id` — Get booking detail
  - `POST /api/v1/bookings/:id/status` — State machine transition
  - `POST /api/v1/bookings/:id/cancel` — Cancel booking
  - `POST /api/v1/bookings/:id/checkout` — Early checkout with reason
- **Entities:** `Booking`, `Application`
- **DTOs:** `CreateBookingDto`, `TransitionBookingDto`, `CancelBookingDto`, `CheckoutDto`

#### Module 7: `matching`
- **Location:** `src/modules/matching/`
- **Responsibilities:** Rules-based worker-shift matching (PostGIS distance filter within worker's travel radius, weekly availability check, skills match, booking conflict exclusion, score calculation up to 100 points, standby pool prioritization).
- **Routes:**
  - `GET /api/v1/matching/feed` — Get personalized matching shift feed for worker
  - `GET /api/v1/matching/shifts/:id/workers` — Get ranked matching workers for shift
- **Entities:** `MatchingScore`, `WorkerBlockedBusiness`, `FavouriteWorker`
- **DTOs:** `MatchingQueryDto`, `RankedWorkerDto`

#### Module 8: `attendance`
- **Location:** `src/modules/attendance/`
- **Responsibilities:** Multi-factor attendance verification: 5-minute time-limited HMAC-signed QR tokens, supporting PostGIS geofence (200m radius), employer confirmation, manual exception PIN fallback.
- **Routes:**
  - `POST /api/v1/attendance/qr/generate` — Generate signed QR token
  - `POST /api/v1/attendance/check-in` — Worker QR scan check-in
  - `POST /api/v1/attendance/check-out` — Worker check-out
  - `POST /api/v1/attendance/override` — Manual attendance override
- **Entities:** `AttendanceEvent`
- **DTOs:** `GenerateQrDto`, `CheckInDto`, `CheckOutDto`, `AttendanceOverrideDto`

#### Module 9: `payments`
- **Location:** `src/modules/payments/`
- **Responsibilities:** Split settlement payment lifecycle (Razorpay Route / Cashfree Easy Split), authorized hold on shift confirmation, split payout to worker linked account within 24 hours, append-only financial ledger (`payment_ledger`).
- **Routes:**
  - `POST /api/v1/payments/intent` — Create payment order / authorization
  - `POST /api/v1/payments/webhook` — Gateway webhook handler (idempotent)
  - `GET /api/v1/payments/ledger` — Query append-only ledger entries
- **Entities:** `Payment`, `PaymentLedger`
- **DTOs:** `CreatePaymentIntentDto`, `PaymentWebhookDto`, `LedgerResponseDto`

#### Module 10: `ratings`
- **Location:** `src/modules/ratings/`
- **Responsibilities:** Two-way 72-hour rating system (employer rates worker on punctuality, tasks, professionalism; worker rates employer on clarity, safety, respect, payment behavior), private feedback, review disputes, coaching triggers.
- **Routes:**
  - `POST /api/v1/ratings` — Submit two-way rating
  - `GET /api/v1/ratings/user/:userId` — Fetch user rating summary
  - `POST /api/v1/ratings/:id/dispute` — Dispute unfair review
- **Entities:** `Rating`
- **DTOs:** `CreateRatingDto`, `DisputeRatingDto`, `RatingSummaryDto`

#### Module 11: `complaints`
- **Location:** `src/modules/complaints/`
- **Responsibilities:** Safety incident & harassment reporting, severity classification (`critical`, `high`, `medium`, `low`), 112 emergency panic trigger, confidential reporting without notifying the accused, POSH statutory info linking.
- **Routes:**
  - `POST /api/v1/complaints` — Submit safety incident report
  - `GET /api/v1/complaints/my` — Get user reported incidents
  - `POST /api/v1/complaints/emergency` — Trigger panic / emergency alert
- **Entities:** `Complaint`
- **DTOs:** `CreateComplaintDto`, `EmergencyAlertDto`, `ComplaintResponseDto`

#### Module 12: `notifications`
- **Location:** `src/modules/notifications/`
- **Responsibilities:** Multi-channel notifications (Push via FCM, SMS via MSG91/Twilio for critical alerts, in-app notification center), BullMQ queues integration, unread tracking, multilingual delivery.
- **Routes:**
  - `GET /api/v1/notifications` — List notifications for user
  - `PUT /api/v1/notifications/:id/read` — Mark notification read
- **Entities:** `Notification`
- **DTOs:** `NotificationResponseDto`, `SendNotificationDto`

#### Module 13: `admin`
- **Location:** `src/modules/admin/`
- **Responsibilities:** Admin & operations dashboard KPIs, worker and business verification queue, wage configuration (`wage_config`), service zone polygons (`service_zones`), append-only admin audit log (`admin_audit_log`).
- **Routes:**
  - `GET /api/v1/admin/dashboard` — High-level operational metrics
  - `GET /api/v1/admin/audit-log` — Query audit logs
  - `GET /api/v1/admin/wage-config` — Minimum wage table
  - `POST /api/v1/admin/wage-config` — Update wage config
  - `GET /api/v1/admin/service-zones` — Service zones polygons
- **Entities:** `AdminAuditLog`, `WageConfig`, `ServiceZone`
- **DTOs:** `AdminDashboardDto`, `WageConfigDto`, `ServiceZoneDto`

#### Module 14: `health`
- **Location:** `src/modules/health/`
- **Responsibilities:** Health check and readiness verification endpoint. Must return operational status of API, database connectivity, and Redis connectivity.
- **Routes:**
  - `GET /health` — Health check endpoint returning HTTP 200 OK
- **Entities:** `HealthStatus`
- **DTOs:** `HealthResponseDto`

---

### 4.2 Health Check & Swagger Documentation Specifications

#### Health Check (`/health`)
- **HTTP Path:** `GET /health` (accessible at root without `/api/v1` prefix requirement)
- **Response Status:** HTTP 200 OK
- **Response Format:** JSON
  ```json
  {
    "status": "ok",
    "database": "connected",
    "redis": "connected",
    "paymentProvider": "standalone",
    "uptime": 12.34,
    "timestamp": "2026-11-05T05:00:00.000Z"
  }
  ```
- **Fallback Rule:** When running standalone without live Postgres or Redis, status remains `"ok"` (or `"degraded"`), reporting `"database": "disconnected"`, `"redis": "disconnected"`, and MUST return HTTP 200 so that monitoring probes and `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health` succeed with `200`.

#### Swagger/OpenAPI (`/api/docs`)
- **HTTP Path:** `GET /api/docs` (and `/api/docs/`)
- **Response Status:** HTTP 200 OK
- **Configuration (NestJS `DocumentBuilder`):**
  - Title: `WorkWala API`
  - Description: `WorkWala - Local Short-Shift Staffing Marketplace API Documentation`
  - Version: `0.1.0`
  - Bearer Authentication enabled: `.addBearerAuth()`
  - Explicit tags registered for all 14 modules:
    `auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, `health`.
- **Dependencies required:** `@nestjs/swagger` and `swagger-ui-express`.

---

### 4.3 Global Exception Filter Specifications

- **Class Name:** `GlobalExceptionFilter`
- **Decorator:** `@Catch()`
- **Implements:** `ExceptionFilter`
- **Standard Error Response Payload Schema:**
  ```json
  {
    "statusCode": 400,
    "message": "Validation failed",
    "error": "Bad Request",
    "details": null,
    "timestamp": "2026-11-05T05:00:00.000Z",
    "path": "/api/v1/auth/otp/send",
    "requestId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
  }
  ```
- **Exception Resolution Logic:**
  1. Check if `exception instanceof HttpException`:
     - `statusCode = exception.getStatus()`
     - Extract response via `exception.getResponse()`
     - If response is string: `message = response`
     - If response is object: parse `message`, `error`, and optional `details`
  2. If exception is generic / unhandled:
     - `statusCode = HttpStatus.INTERNAL_SERVER_ERROR` (500)
     - `message = 'Internal server error'`
     - `error = 'InternalServerError'`
     - `details = null`
  3. Extract `requestId` from `request['id']` or `request.headers['x-request-id']` or fallback to generated UUID.
  4. Redact/scrub all sensitive information (passwords, tokens, Aadhaar, account details) from logs.
  5. Send JSON response with `response.status(statusCode).json(payload)`.

---

### 4.4 Request ID Middleware Specifications

- **Header Name:** `X-Request-Id`
- **Implementation Pattern:** `RequestIdMiddleware implements NestMiddleware` (or functional middleware)
- **Execution Flow:**
  1. Inspect incoming request header: `const existingId = req.headers['x-request-id'];`
  2. If `existingId` is present and non-empty:
     - Use `existingId`
  3. Else:
     - Generate a new UUID v4 using Node.js standard `crypto.randomUUID()`
  4. Attach to request:
     - `req['id'] = requestId;`
     - `req.headers['x-request-id'] = requestId;`
  5. Set response header:
     - `res.setHeader('X-Request-Id', requestId);`
  6. Execute `next()`.

---

### 4.5 Standalone Startup Capability

To guarantee that the application starts cleanly on port 3000 standalone without requiring live external PostgreSQL, PostGIS, or Redis instances:
1. **No Blocking Connections in Boot:** The application bootstrap (`main.ts` and module initializations) must NOT perform blocking `await db.connect()` or `redis.ping()` that throw unhandled exceptions if the external socket is unreachable.
2. **Lazy or Graceful Connection Providers:** Database and Redis services must catch connection errors, log a warning, and set an internal status flag `isConnected = false`.
3. **In-Memory Fallbacks for Scaffolding:** For architecture stabilization, mock or in-memory repositories provide standard operational responses.
4. **Health Check Gracefulness:** `/health` checks connection status with a `try/catch` or timeout; if offline, reports `"database": "disconnected"`, `"redis": "disconnected"`, and returns HTTP 200 OK.
5. **Port Binding:** Defaults to `process.env.PORT || 3000`.

---

### 4.6 Integration with `@workwala/shared` and Monorepo Conventions

1. **Workspace Protocol:** `@workwala/shared` is declared as a workspace dependency in `apps/api/package.json`:
   `"@workwala/shared": "workspace:*"`
2. **Path Resolution:**
   - In `tsconfig.base.json`:
     `"@workwala/shared": ["packages/shared/src/index.ts"]`
   - In `apps/api/tsconfig.json`:
     `"baseUrl": "./"`
     To ensure `tsc -p tsconfig.json` compiles seamlessly, `@workwala/shared`'s built output (`packages/shared/dist/index.d.ts` and `index.js`) is symlinked in `node_modules/@workwala/shared` by pnpm, allowing direct imports:
     ```typescript
     import { UserRole, BookingStatus, ShiftStatus, ServiceCategory, isValidIndianPhone } from '@workwala/shared';
     ```
3. **Shared Assets Utilized by `@workwala/api`:**
   - `UserRole`: `worker`, `business`, `household_customer`, `driver_partner`, `ops_support`, `safety_manager`, `super_admin`
   - `BookingStatus`: 15 states including `CONFIRMED`, `WORKER_EN_ROUTE`, `CHECKED_IN`, `IN_PROGRESS`, `CHECKED_OUT`, `EMPLOYER_CONFIRMED`, `PAYMENT_SETTLED`, `CLOSED`, `CANCELLED`, `DISPUTED`
   - `ShiftStatus`: `DRAFT`, `OPEN`, `FILLED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`
   - `ServiceCategory`: `retail_assistant`, `cafe_restaurant_helper`, `event_support`
   - `VerificationStatus`: `unverified`, `pending`, `verified`, `rejected`
   - `PaymentStatus`: `pending`, `authorized`, `captured`, `refunded`, `failed`
   - `OTP_CONFIG`: 6 digits, 300s expiry, 5 max attempts, 60s resend cooldown
   - `isValidIndianPhone`: regex validation for Indian phone numbers (+91)

---

## 5. Verification & Testing Matrix

| Verifiable Requirement | Verification Command | Expected Outcome |
|---|---|---|
| Zero TypeScript or build errors | `pnpm --filter @workwala/api build` | Exits with code 0 |
| Server standalone startup | `node apps/api/dist/main.js` | Server listens on port 3000 |
| Operational health probe | `curl -i http://localhost:3000/health` | HTTP 200 OK, JSON status payload |
| Interactive Swagger documentation | `curl -i http://localhost:3000/api/docs` | HTTP 200 OK, renders Swagger UI HTML |
| Request ID propagation | `curl -i -H "X-Request-Id: test-req-123" http://localhost:3000/health` | Response header contains `X-Request-Id: test-req-123` |
| Request ID generation | `curl -i http://localhost:3000/health` | Response header contains newly generated `X-Request-Id` UUID |
| Global exception structure | `curl -i http://localhost:3000/non-existent-route` | HTTP 404, JSON containing `statusCode`, `message`, `error`, `timestamp`, `path`, `requestId` |
| 14 modules registration | Code inspection of `apps/api/src/app.module.ts` | All 14 modules imported in `@Module({ imports: [...] })` |
| Module file integrity | File check across all 14 modules | Each module directory contains `.module.ts`, `.controller.ts`, `.service.ts`, `.dto.ts`, `.entity.ts`, `.spec.ts` |
