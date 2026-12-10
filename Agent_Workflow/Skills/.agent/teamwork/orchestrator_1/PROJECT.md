# Project: WorkWala API Architecture Stabilization & Scaffolding

## Architecture
- **Framework**: NestJS v10 (`@nestjs/core@^10.4.0`, `@nestjs/common@^10.4.0`, `@nestjs/platform-express@^10.4.0`)
- **Documentation**: Swagger/OpenAPI (`@nestjs/swagger@^7.4.2`, `swagger-ui-express@^5.0.1`)
- **Monorepo Package**: `@workwala/api` in `apps/api`
- **Shared Dependencies**: `@workwala/shared` (workspace:*), native `crypto.randomUUID()` for request tracing
- **Standalone Capability**: Zero live DB/Redis requirement for boot, `/health` reports decoupled status, HTTP 200 on port 3000
- **Global Error Handling**: `GlobalExceptionFilter` producing `{ statusCode, message, error, details, timestamp, path, requestId }`
- **Request Tracing**: `RequestIdMiddleware` generating/forwarding `X-Request-Id`

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Monorepo & Dependencies Configuration | Configure `apps/api/package.json` with compatible `@nestjs/swagger@^7.4.2`, `swagger-ui-express`, `class-validator`, `class-transformer`, `tsconfig.json`, and `tsconfig.build.json` | M1 | Survey |
| 2 | Request ID Middleware | Express middleware attaching UUID v4 (`crypto.randomUUID()`) to incoming requests and setting `X-Request-Id` response header | M1 | Survey |
| 3 | Global Exception Filter | Filter intercepting all `HttpException` and unhandled exceptions to return standardized JSON error envelope with `requestId` | M1 | Survey |
| 4 | Standalone Boot Configuration | Bootstrap `NestFactory.create(AppModule)` on port 3000 without requiring live external DB/Redis | M1 | Survey |
| 5 | Swagger/OpenAPI Setup | SwaggerModule documentation mounted at `/api/docs` documenting all 14 modules, with explicit handler for direct `curl` HTTP 200 response | M2 | Survey |
| 6 | Health Module & Endpoint | Dedicated `HealthModule` exposing `GET /health` returning `{ status: "ok", database, redis, paymentProvider, uptime, timestamp }` with HTTP 200 | M2 | Survey |
| 7 | Core Module: Auth | `auth` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 8 | Core Module: Users | `users` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 9 | Core Module: Workers | `workers` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 10 | Core Module: Businesses | `businesses` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 11 | Core Module: Shifts | `shifts` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 12 | Core Module: Bookings | `bookings` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 13 | Core Module: Matching | `matching` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 14 | Core Module: Attendance | `attendance` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 15 | Core Module: Payments | `payments` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 16 | Core Module: Ratings | `ratings` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 17 | Core Module: Complaints | `complaints` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 18 | Core Module: Notifications | `notifications` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 19 | Core Module: Admin | `admin` module with module, controller, service, dto, entity, spec | M3 | Survey |
| 20 | Core Module: Health | `health` module with module, controller, service, dto, entity, spec | M2 | Survey |
| 21 | E2E Testing Suite | Comprehensive test suite for health, docs, request ID, global exception filter, and build verification | E2E | Survey |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| E2E | E2E Testing Suite | Requirements-driven test suite validating R1, R2, R3, R4 | none | PLANNED |
| M1 | Core API Scaffolding | package.json dependencies, tsconfigs, RequestIdMiddleware, GlobalExceptionFilter, main.ts standalone boot | none | PLANNED |
| M2 | Health Endpoint & Swagger UI | Health module (6 files), Swagger config on /api/docs, tags for all modules | M1 | PLANNED |
| M3 | 13 Business Core Modules | auth, users, workers, businesses, shifts, bookings, matching, attendance, payments, ratings, complaints, notifications, admin (6 files each = 78 files) + AppModule registration | M1, M2 | PLANNED |
| M4 | Final E2E Pass & Adversarial Hardening | Verification of 100% build & endpoint pass, adversarial edge-case stress testing, forensic integrity audit | E2E, M1, M2, M3 | PLANNED |

## Interface Contracts
### Global Error Response Schema
```typescript
interface GlobalErrorResponse {
  statusCode: number;
  message: string | string[];
  error: string;
  details?: any;
  timestamp: string;
  path: string;
  method: string;
  requestId: string;
}
```

### Health Check Response Schema
```typescript
interface HealthResponse {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  redis: 'connected' | 'disconnected';
  paymentProvider: 'active' | 'mock';
  uptime: number;
  timestamp: string;
}
```

### Request ID Middleware Contract
- Incoming header: `x-request-id` or `X-Request-Id` (preserved if provided)
- Generation: `crypto.randomUUID()` (Node.js standard library) if absent
- Outgoing header: `X-Request-Id: <uuid>` set on every response
- Context: attached to `req['id']` and `req.headers['x-request-id']`

### Module Layout Contract (84 files total)
For every module `<name>` in `{auth, users, workers, businesses, shifts, bookings, matching, attendance, payments, ratings, complaints, notifications, admin, health}`:
- `apps/api/src/modules/<name>/<name>.module.ts`
- `apps/api/src/modules/<name>/<name>.controller.ts`
- `apps/api/src/modules/<name>/<name>.service.ts`
- `apps/api/src/modules/<name>/dto/<name>.dto.ts` (or `<name>.dto.ts`)
- `apps/api/src/modules/<name>/entities/<name>.entity.ts` (or `<name>.entity.ts`)
- `apps/api/src/modules/<name>/<name>.spec.ts`

## Code Layout
```
apps/api/
├── package.json
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
└── src/
    ├── common/
    │   ├── filters/global-exception.filter.ts
    │   └── middleware/request-id.middleware.ts
    ├── modules/
    │   ├── admin/
    │   ├── attendance/
    │   ├── auth/
    │   ├── bookings/
    │   ├── businesses/
    │   ├── complaints/
    │   ├── health/
    │   ├── matching/
    │   ├── notifications/
    │   ├── payments/
    │   ├── ratings/
    │   ├── shifts/
    │   ├── users/
    │   └── workers/
    ├── app.module.ts
    └── main.ts
```
