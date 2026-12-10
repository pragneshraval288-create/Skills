# NestJS API Architecture Survey & Implementation Guide

**Project:** WorkWala (@workwala/api)  
**Location:** `c:\Users\hp\OneDrive\Desktop\WorkWala\apps\api`  
**Monorepo Root:** `c:\Users\hp\OneDrive\Desktop\WorkWala`  
**Date:** 2026-11-05  
**Surveyor:** explorer_survey_2  

---

## Executive Summary

This survey provides the complete technical specifications, configuration files, dependency requirements, standalone startup design, and 14-module layout for scaffolding `@workwala/api` in accordance with `ORIGINAL_REQUEST.md` and `WorkWala_PROMPTS/05_TASK_01_ARCHITECTURE_STABILIZATION.md`.

Key Findings:
1. **NestJS 10 Toolchain:** The repo currently pins `@nestjs/core: ^10.4.0` and `@nestjs/common: ^10.4.0`. To maintain strict peer dependency compatibility with pnpm 12.16.1, `@nestjs/swagger` **must be pinned to `^7.4.2`** (installing latest v12 would trigger fatal `@nestjs/core@^12` peer conflicts).
2. **Zero-Dependency Request ID:** Node.js v24.19.0 provides native `crypto.randomUUID()`, eliminating runtime failure risks for unique request tracking.
3. **Standalone Boot Strategy:** No eager external database or Redis connections should be initialized during bootstrap. Controllers and services must provide clean placeholder implementations that satisfy TypeScript and Swagger doc generation without external network calls.
4. **Endpoint Nuances:** The health endpoint must be reachable directly at `http://localhost:3000/health` (not under a global prefix). Swagger UI at `http://localhost:3000/api/docs` must return HTTP 200 without getting trapped in Express's default `301 Moved Permanently` redirect to `/api/docs/` when tested with plain `curl`.
5. **Exact 14-Module Convention:** 14 modules (`auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, `health`), each strictly containing 6 files (`*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.entity.ts`, `*.spec.ts`), totaling 84 files.

---

## 1. NestJS Configuration Files Needed for `apps/api`

### 1.1 `apps/api/nest-cli.json`
Currently, `apps/api/nest-cli.json` is minimalist:
```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src"
}
```
**Recommended Enhancement:** Keep schema and sourceRoot, and ensure compiler options support clean builds:
```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

### 1.2 `apps/api/tsconfig.json`
Currently:
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "moduleResolution": "node",
    "declaration": false,
    "declarationMap": false,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2022",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./"
  },
  "include": ["src/**/*"]
}
```
**Recommended Status:** This file is already well-configured. It properly overrides `tsconfig.base.json` (which uses ESNext/bundler) with `commonjs` and `node` resolution, enables `emitDecoratorMetadata` and `experimentalDecorators`, and targets `ES2022`.

### 1.3 `apps/api/tsconfig.build.json` (New File to Create)
To ensure that production builds (`dist/`) contain only runtime code and exclude unit test specs, create `apps/api/tsconfig.build.json`:
```json
{
  "extends": "./tsconfig.json",
  "exclude": ["node_modules", "test", "dist", "**/*spec.ts"]
}
```

### 1.4 `apps/api/package.json`
**Current Content:**
```json
{
  "name": "@workwala/api",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "start": "node dist/main.js",
    "start:dev": "nest start --watch",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.0",
    "@nestjs/core": "^10.4.0",
    "@nestjs/platform-express": "^10.4.0",
    "@workwala/shared": "workspace:*",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.0",
    "@types/express": "^4.17.21",
    "@types/node": "^20.14.0",
    "typescript": "^5.5.4"
  }
}
```

**Recommended Update for Production Scaffold:**
```json
{
  "name": "@workwala/api",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "start": "node dist/main.js",
    "start:dev": "nest start --watch",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@nestjs/common": "^10.4.0",
    "@nestjs/core": "^10.4.0",
    "@nestjs/platform-express": "^10.4.0",
    "@nestjs/swagger": "^7.4.2",
    "@workwala/shared": "workspace:*",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "swagger-ui-express": "^5.0.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.0",
    "@nestjs/testing": "^10.4.0",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.12",
    "@types/node": "^20.14.0",
    "@types/swagger-ui-express": "^4.1.6",
    "typescript": "^5.5.4"
  }
}
```

---

## 2. Required Dependencies & Compatibility Matrix

| Package | Recommended Version | Type | Rationale & Compatibility Note |
|---|---|---|---|
| `@nestjs/core` | `^10.4.0` | `dependencies` | Existing in repo. Core NestJS runtime. |
| `@nestjs/common` | `^10.4.0` | `dependencies` | Existing in repo. NestJS decorators & utilities. |
| `@nestjs/platform-express` | `^10.4.0` | `dependencies` | Existing in repo. Express HTTP adapter. |
| `@workwala/shared` | `workspace:*` | `dependencies` | Existing monorepo package. Exports enums, constants, validators. |
| `reflect-metadata` | `^0.2.2` | `dependencies` | Existing in repo. TypeScript decorator metadata support. |
| `rxjs` | `^7.8.1` | `dependencies` | Existing in repo. Reactive extensions for NestJS. |
| `@nestjs/swagger` | `^7.4.2` | `dependencies` | **CRITICAL:** Must be 7.x. Version 12 requires `@nestjs/core@^12` and will break `pnpm install` peer validation. |
| `swagger-ui-express` | `^5.0.1` | `dependencies` | Serves OpenAPI UI at `/api/docs`. |
| `class-validator` | `^0.14.1` | `dependencies` | Enables DTO validation decorators (`@IsString`, `@IsNotEmpty`, etc.). |
| `class-transformer` | `^0.5.1` | `dependencies` | Companion to `class-validator` for DTO object transformations. |
| `@nestjs/testing` | `^10.4.0` | `devDependencies` | Enables `Test.createTestingModule` in `*.spec.ts` files. |
| `@types/jest` | `^29.5.12` | `devDependencies` | Provides typings for `describe`, `it`, `expect` in `*.spec.ts`. |
| `@types/swagger-ui-express`| `^4.1.6` | `devDependencies` | Type definitions for `swagger-ui-express`. |
| `@types/express` | `^4.17.21` | `devDependencies` | Existing in repo. |
| `@types/node` | `^20.14.0` | `devDependencies` | Existing in repo. |
| `typescript` | `^5.5.4` | `devDependencies` | Existing in repo. |

### Installation Command for Implementer:
From `c:\Users\hp\OneDrive\Desktop\WorkWala`:
```bash
pnpm --filter @workwala/api add @nestjs/swagger@^7.4.2 swagger-ui-express@^5.0.1 class-validator@^0.14.1 class-transformer@^0.5.1
pnpm --filter @workwala/api add -D @nestjs/testing@^10.4.0 @types/jest@^29.5.12 @types/swagger-ui-express@^4.1.6
```

---

## 3. Standalone Startup Architecture

### 3.1 Principle of Standalone Startup
The acceptance criteria state:
> "The application, health check, and Swagger documentation must be capable of starting and serving requests on port 3000 standalone without requiring live external database or Redis instances."

To achieve this:
1. **Zero Mandatory Network Connections on Boot:**
   - Do NOT invoke `TypeOrmModule.forRoot({ ... })` with an active database connection in `AppModule`.
   - Do NOT initialize BullMQ or `ioredis` connection in bootstrap.
   - Database entities will be defined as TypeScript classes in `*.entity.ts` matching the PostgreSQL schema from `05_TASK_01_ARCHITECTURE_STABILIZATION.md`.
2. **Graceful Environment Variable Fallbacks:**
   - `PORT`: default to `3000` (`process.env.PORT || 3000`)
   - `NODE_ENV`: default to `'development'`
   - `CORS_ORIGINS`: default to `['http://localhost:3001', 'http://localhost:3000']`
   - No crash or exception when `.env` is absent.
3. **Instant Startup Time:**
   - Standalone initialization boots in under 1 second.
   - Port 3000 binds immediately and responds to incoming requests.

### 3.2 Bootstrap Architecture (`main.ts`)
```typescript
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as swaggerUi from 'swagger-ui-express';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Global exception filter for consistent error envelope
  app.useGlobalFilters(new GlobalExceptionFilter());

  // CORS Configuration
  app.enableCors({
    origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*',
    credentials: true,
  });

  // Swagger OpenAPI Documentation
  const config = new DocumentBuilder()
    .setTitle('WorkWala API')
    .setDescription('Local Short-Shift Staffing Marketplace API for Ahmedabad & Gandhinagar')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Setup SwaggerModule at api/docs
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'WorkWala API Docs',
  });

  // Explicit route for GET /api/docs to return HTTP 200 directly
  // Prevents plain curl requests from returning 301 redirects
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/api/docs', (req: any, res: any) => {
    const html = swaggerUi.generateHTML(document);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`WorkWala API listening on port ${port}`);
  console.log(`Health Check: http://localhost:${port}/health`);
  console.log(`Swagger Docs: http://localhost:${port}/api/docs`);
}

bootstrap();
```

### 3.3 Request ID Middleware (`apps/api/src/common/middleware/request-id.middleware.ts`)
```typescript
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as crypto from 'crypto';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const headerName = 'x-request-id';
    const requestId = (req.headers[headerName] as string) || crypto.randomUUID();
    
    req.headers[headerName] = requestId;
    res.setHeader('X-Request-Id', requestId);
    (req as any).requestId = requestId;

    next();
  }
}
```

### 3.4 Global Exception Filter (`apps/api/src/common/filters/global-exception.filter.ts`)
```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let message = 'Internal server error';
    let details: any = null;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (exceptionResponse && typeof exceptionResponse === 'object') {
      const respObj = exceptionResponse as Record<string, any>;
      message = respObj.message || message;
      details = respObj.error || null;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const requestId = (request.headers['x-request-id'] as string) || '';

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      requestId,
      error: message,
      ...(details ? { details } : {}),
    };

    if (status >= 500) {
      this.logger.error(
        `[${requestId}] ${request.method} ${request.url} - ${status} - ${message}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json(errorResponse);
  }
}
```

---

## 4. Testing & Verification Environment

### 4.1 Monorepo & Toolchain Status
- **Node.js:** `v24.19.0`
- **pnpm:** `12.16.1`
- **TypeScript:** `5.5.4`
- **Shared Package:** `@workwala/shared` builds cleanly via `tsc`.

### 4.2 Exact Acceptance Verification Commands
1. **Build Step:**
   ```bash
   cd /d c:\Users\hp\OneDrive\Desktop\WorkWala
   pnpm --filter @workwala/api build
   ```
   *Expected Output:* Zero TypeScript or packaging errors, exits with code 0.

2. **Start Server:**
   ```bash
   node apps/api/dist/main.js
   ```
   *Expected Output:* `WorkWala API listening on port 3000`

3. **Verify Health Endpoint:**
   ```bash
   curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health
   ```
   *Expected Result:* `200`  
   *Expected Response Body:*
   ```json
   {
     "status": "ok",
     "timestamp": "...",
     "uptime": 1.23,
     "service": "@workwala/api",
     "version": "0.1.0"
   }
   ```

4. **Verify Swagger Documentation Endpoint:**
   ```bash
   curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/docs
   ```
   *Expected Result:* `200`  
   *Expected Content:* HTML containing Swagger UI assets and OpenAPI specification for all 14 modules.

5. **Verify Request ID Header:**
   ```bash
   curl -i http://localhost:3000/health
   ```
   *Expected Result:* Response headers include `X-Request-Id: <uuid>`.

6. **Verify Global Exception Filter:**
   ```bash
   curl -i http://localhost:3000/non-existent-route
   ```
   *Expected Result:* HTTP 404 with JSON containing `statusCode`, `timestamp`, `path`, `method`, `requestId`, and `error`.

---

## 5. Suggested File and Directory Layout for the 14 Modules

Every module resides under `apps/api/src/modules/<module-name>/` and adheres strictly to the 6-file convention:
1. `*.module.ts`
2. `*.controller.ts`
3. `*.service.ts`
4. `*.dto.ts`
5. `*.entity.ts`
6. `*.spec.ts`

### 5.1 Directory Tree
```
apps/api/src/
├── app.module.ts
├── main.ts
├── common/
│   ├── filters/
│   │   └── global-exception.filter.ts
│   └── middleware/
│       └── request-id.middleware.ts
└── modules/
    ├── admin/
    │   ├── admin.controller.ts
    │   ├── admin.dto.ts
    │   ├── admin.entity.ts
    │   ├── admin.module.ts
    │   ├── admin.service.ts
    │   └── admin.spec.ts
    ├── attendance/
    │   ├── attendance.controller.ts
    │   ├── attendance.dto.ts
    │   ├── attendance.entity.ts
    │   ├── attendance.module.ts
    │   ├── attendance.service.ts
    │   └── attendance.spec.ts
    ├── auth/
    │   ├── auth.controller.ts
    │   ├── auth.dto.ts
    │   ├── auth.entity.ts
    │   ├── auth.module.ts
    │   ├── auth.service.ts
    │   └── auth.spec.ts
    ├── bookings/
    │   ├── bookings.controller.ts
    │   ├── bookings.dto.ts
    │   ├── bookings.entity.ts
    │   ├── bookings.module.ts
    │   ├── bookings.service.ts
    │   └── bookings.spec.ts
    ├── businesses/
    │   ├── businesses.controller.ts
    │   ├── businesses.dto.ts
    │   ├── businesses.entity.ts
    │   ├── businesses.module.ts
    │   ├── businesses.service.ts
    │   └── businesses.spec.ts
    ├── complaints/
    │   ├── complaints.controller.ts
    │   ├── complaints.dto.ts
    │   ├── complaints.entity.ts
    │   ├── complaints.module.ts
    │   ├── complaints.service.ts
    │   └── complaints.spec.ts
    ├── health/
    │   ├── health.controller.ts
    │   ├── health.dto.ts
    │   ├── health.entity.ts
    │   ├── health.module.ts
    │   ├── health.service.ts
    │   └── health.spec.ts
    ├── matching/
    │   ├── matching.controller.ts
    │   ├── matching.dto.ts
    │   ├── matching.entity.ts
    │   ├── matching.module.ts
    │   ├── matching.service.ts
    │   └── matching.spec.ts
    ├── notifications/
    │   ├── notifications.controller.ts
    │   ├── notifications.dto.ts
    │   ├── notifications.entity.ts
    │   ├── notifications.module.ts
    │   ├── notifications.service.ts
    │   └── notifications.spec.ts
    ├── payments/
    │   ├── payments.controller.ts
    │   ├── payments.dto.ts
    │   ├── payments.entity.ts
    │   ├── payments.module.ts
    │   ├── payments.service.ts
    │   └── payments.spec.ts
    ├── ratings/
    │   ├── ratings.controller.ts
    │   ├── ratings.dto.ts
    │   ├── ratings.entity.ts
    │   ├── ratings.module.ts
    │   ├── ratings.service.ts
    │   └── ratings.spec.ts
    ├── shifts/
    │   ├── shifts.controller.ts
    │   ├── shifts.dto.ts
    │   ├── shifts.entity.ts
    │   ├── shifts.module.ts
    │   ├── shifts.service.ts
    │   └── shifts.spec.ts
    ├── users/
    │   ├── users.controller.ts
    │   ├── users.dto.ts
    │   ├── users.entity.ts
    │   ├── users.module.ts
    │   ├── users.service.ts
    │   └── users.spec.ts
    └── workers/
        ├── workers.controller.ts
        ├── workers.dto.ts
        ├── workers.entity.ts
        ├── workers.module.ts
        ├── workers.service.ts
        └── workers.spec.ts
```

### 5.2 Module Catalog & Database Schema Mapping

| # | Module | Scope & Core Purpose | Database Table Mappings (from `TASK_01`) | Primary Sample Endpoints |
|---|---|---|---|---|
| 1 | `auth` | OTP authentication, JWT issuing, auth guards | `verification_checks`, `users` | `POST /auth/otp/send`, `POST /auth/otp/verify` |
| 2 | `users` | User profile management, role assignment | `users` | `GET /users/me`, `PATCH /users/me` |
| 3 | `workers` | Worker profiles, skills, availability, max radius | `worker_profiles`, `worker_availability`, `worker_blocked_businesses` | `GET /workers/profile`, `PUT /workers/profile` |
| 4 | `businesses` | Business entity profiles, proof of registration, locations | `businesses`, `favourite_workers` | `GET /businesses/profile`, `POST /businesses` |
| 5 | `shifts` | Shift creation, service categories, shift templates | `shift_postings`, `shift_templates`, `service_categories` | `GET /shifts`, `POST /shifts`, `GET /shifts/:id` |
| 6 | `bookings` | Booking state machine, worker applications, confirmation | `bookings`, `applications` | `POST /bookings/apply`, `GET /bookings/:id` |
| 7 | `matching` | Rules-based worker-to-shift matching, geo radius | `service_zones`, `wage_config` | `GET /matching/candidates/:shiftId` |
| 8 | `attendance` | QR code generation, check-in, check-out, geo-fencing | `attendance_events` | `POST /attendance/check-in`, `POST /attendance/check-out` |
| 9 | `payments` | Razorpay orders, ledger transactions, worker payouts | `payments`, `payment_ledger` | `POST /payments/orders`, `GET /payments/ledger` |
| 10 | `ratings` | Two-way worker/employer ratings & reviews | `ratings` | `POST /ratings`, `GET /ratings/worker/:id` |
| 11 | `complaints` | Safety incidents, SOS triggers, police escalations | `complaints` | `POST /complaints`, `GET /complaints/:id` |
| 12 | `notifications`| Push notifications, SMS alerts, in-app feed | `notifications` | `GET /notifications`, `PATCH /notifications/:id/read` |
| 13 | `admin` | Ops dashboard, verification queue, append-only audit | `admin_audit_log` | `GET /admin/audit-logs`, `GET /admin/metrics` |
| 14 | `health` | System liveness, readiness, uptime probes | N/A (In-memory system checks) | `GET /health` |

---

## 6. Implementation Checklist for the Builder Agent

1. [ ] **Update `apps/api/package.json`**:
   Add `@nestjs/swagger@^7.4.2`, `swagger-ui-express@^5.0.1`, `class-validator@^0.14.1`, `class-transformer@^0.5.1` to `dependencies`. Add `@nestjs/testing@^10.4.0`, `@types/jest@^29.5.12`, `@types/swagger-ui-express@^4.1.6` to `devDependencies`. Run `pnpm install` in the monorepo root.
2. [ ] **Create `apps/api/tsconfig.build.json`**:
   Extend `./tsconfig.json` and exclude `**/*spec.ts`.
3. [ ] **Update `apps/api/package.json` build script**:
   Set `"build": "tsc -p tsconfig.build.json"`.
4. [ ] **Create Common Utilities**:
   - `apps/api/src/common/middleware/request-id.middleware.ts`
   - `apps/api/src/common/filters/global-exception.filter.ts`
5. [ ] **Create 14 Modules**:
   Generate 6 files for each of the 14 modules (84 files total) with Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiProperty`) and clean placeholder implementations.
6. [ ] **Update `app.module.ts`**:
   Import and register all 14 modules and apply `RequestIdMiddleware` to all routes.
7. [ ] **Update `main.ts`**:
   Wire `GlobalExceptionFilter`, `DocumentBuilder`, `SwaggerModule.setup('api/docs', ...)`, and explicit `GET /api/docs` route handler.
8. [ ] **Execute Verification Protocol**:
   - Run `pnpm --filter @workwala/api build`
   - Start `node apps/api/dist/main.js` in background
   - Test `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health` (must be 200)
   - Test `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/docs` (must be 200)
   - Test header `X-Request-Id`
   - Test 404 error envelope via `GlobalExceptionFilter`
