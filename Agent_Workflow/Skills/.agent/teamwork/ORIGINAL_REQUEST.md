# Original User Request

## Initial Request — 2026-11-05T04:44:00Z

Scaffold the production NestJS backend application with TypeScript for WorkWala (@workwala/api) in the monorepo, establishing the 14 core modules, health check endpoint, Swagger/OpenAPI documentation, global exception filter, and request ID middleware.

Working directory: c:\Users\hp\OneDrive\Desktop\WorkWala
Integrity mode: development

Reference material: `SHIFTKARO_PROMPTS/05_TASK_01_ARCHITECTURE_STABILIZATION.md`

## Requirements

### R1. NestJS Scaffolding & 14 Core Modules
Scaffold the NestJS backend in `apps/api` with TypeScript, integrating with the monorepo structure and `@workwala/shared`. Create all 14 modules specified in architecture stabilization: `auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, and `health`. Each module must include its `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.entity.ts`, and `*.spec.ts` files with clean placeholder definitions. Implement with smallest necessary code without over-engineering (`ponytail`).

### R2. Health Check & Swagger Documentation
Provide a `/health` endpoint returning system operational status. Configure Swagger/OpenAPI documentation accessible at `/api/docs` documenting all exposed routes and modules.

### R3. Middleware & Global Exception Filter
Implement a global exception filter that standardizes error response formatting across the entire API. Implement a request ID middleware that assigns or forwards unique request identifiers on every incoming request.

### R4. Standalone Startup Capability
The application, health check, and Swagger documentation must be capable of starting and serving requests on port 3000 standalone without requiring live external database or Redis instances.

## Acceptance Criteria

### Build & Verification
- [ ] Running `pnpm --filter @workwala/api build` completes with zero TypeScript or packaging errors.
- [ ] API server starts and listens on port 3000.

### Endpoints & Documentation
- [ ] HTTP GET to `http://localhost:3000/health` returns HTTP 200 with OK status.
- [ ] HTTP GET to `http://localhost:3000/api/docs` returns HTTP 200 and renders the Swagger UI / OpenAPI documentation.

### Architecture & Module Integrity
- [ ] All 14 modules (`auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, `health`) are created with `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.entity.ts`, and `*.spec.ts`, and are registered in `AppModule`.
- [ ] Global exception filter catches unhandled exceptions and outputs consistent error structure.
- [ ] Request ID middleware attaches a unique request ID to incoming requests and response headers.

## Verification Resources
- Verification commands:
  - `pnpm --filter @workwala/api build`
  - Start server: `node apps/api/dist/main.js` (or `pnpm --filter @workwala/api start`)
  - Health check: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health` (must return 200)
  - Docs check: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/docs` (must return 200)
