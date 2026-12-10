# Monorepo Survey & Baseline Audit Report

**Date**: 2026-11-05  
**Surveyed Directory**: `c:\Users\hp\OneDrive\Desktop\WorkWala`  
**Investigating Agent**: `explorer_survey_1`  
**Purpose**: Comprehensive audit of repository structure, monorepo configuration, packages, applications, dependencies, and build pipeline prior to scaffolding `@workwala/api` (Task 01).

---

## Executive Summary

The repository `c:\Users\hp\OneDrive\Desktop\WorkWala` is an active pnpm-managed monorepo (`pnpm@12.16.1`, `node v24.19.0`) structured for the WorkWala local short-shift staffing marketplace. It currently contains:
1. **Root configuration**: Strict TypeScript, ESLint 9 flat config, Prettier, Docker Compose (PostgreSQL+PostGIS and Redis), and pnpm workspace setup (no Turbo/Nx).
2. **`packages/shared` (`@workwala/shared`)**: Fully functional and pre-built package exporting domain enums, constants, interfaces, and phone validation utilities.
3. **`apps/api` (`@workwala/api`)**: Minimal baseline NestJS v10 application containing only `main.ts` and `app.module.ts`. None of the 14 core business modules, Swagger docs, global filters, or middleware have been scaffolded yet. It compiles cleanly with `tsc` and starts up standalone on port 3000 without requiring live databases.
4. **Key Finding / Blocker Prevention**: `apps/api` runs `@nestjs/core@^10.4.0`. When installing Swagger for OpenAPI documentation, **`@nestjs/swagger@^7.4.2`** (and `swagger-ui-express@^5.0.1`) must be used. Installing latest `@nestjs/swagger` (v12) will trigger peer dependency incompatibilities with NestJS 10.

---

## 1. Monorepo Root Configuration

| File | Status | Description |
|---|---|---|
| `package.json` | Present | Root package `workwala` (v0.1.0, private). Declares `packageManager: "pnpm@12.16.1"`. Root devDependencies include `typescript@^5.5.4`, `eslint@^9.10.0`, `@types/node@^20.14.0`, `ioredis@^5.4.1`, `pg@^8.12.0`. |
| `pnpm-workspace.yaml` | Present | Defines workspaces: `apps/*` and `packages/*`. Defines `allowBuilds: { "@nestjs/core": true }` for pnpm v10+ build-script execution. |
| `tsconfig.base.json` | Present | Target `ES2022`, module `ESNext`, `moduleResolution: "bundler"`, `strict: true`. Configures path aliases: `"@workwala/shared": ["packages/shared/src/index.ts"]`, `"@workwala/shared/*": ["packages/shared/src/*"]`. |
| `tsconfig.json` | Present | Extends `./tsconfig.base.json`, sets `"noEmit": true`, includes `packages/*/src/**/*` and `apps/*/src/**/*`. |
| `pnpm-lock.yaml` | Present | Locked dependency tree using pnpm lockfile format. |
| `eslint.config.mjs` | Present | ESLint 9 flat config ignoring `dist`, `node_modules`, `.agents`, `SHIFTKARO_PROMPTS`. Disables `no-undef` and `no-console`. |
| `docker-compose.yml` | Present | Defines local `postgres` (PostGIS enabled) and `redis` services. |
| `.env.example` | Present | Documents all configuration variables (PostgreSQL, Redis, JWT, OTP, Razorpay, FCM, Sentry, Port 3000). |
| Turbo / Nx | **Absent** | Not used. Repository relies strictly on pnpm workspace filter syntax and recursive commands. |

### Monorepo Scripts (`package.json`)
```json
"scripts": {
  "dev:web": "pnpm --filter @workwala/web dev",
  "dev:api": "pnpm --filter @workwala/api start:dev",
  "dev:mobile": "pnpm --filter @workwala/mobile start",
  "build": "pnpm --filter @workwala/shared build && pnpm --recursive --filter \"!@workwala/shared\" run build",
  "typecheck": "pnpm --recursive run typecheck",
  "lint": "eslint .",
  "format": "prettier --write \"apps/**/*.{ts,tsx,js,jsx,json}\" \"packages/**/*.{ts,tsx,js,jsx,json}\"",
  "format:check": "prettier --check \"apps/**/*.{ts,tsx,js,jsx,json}\" \"packages/**/*.{ts,tsx,js,jsx,json}\"",
  "docker:up": "docker compose up -d",
  "docker:down": "docker compose down",
  "docker:logs": "docker compose logs -f",
  "test:db": "node scripts/test-db.js",
  "test:redis": "node scripts/test-redis.js",
  "test:services": "node scripts/test-db.js && node scripts/test-redis.js"
}
```

---

## 2. Packages Under `packages/`

Only one package exists under `packages/`: **`@workwala/shared`** (`packages/shared`).

### Package Metadata
- **Name**: `@workwala/shared` (version `0.1.0`, private)
- **Main**: `./dist/index.js`
- **Types**: `./dist/index.d.ts`
- **Exports**:
  ```json
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  }
  ```
- **Scripts**: `"build": "tsc"`, `"typecheck": "tsc --noEmit"`
- **DevDependencies**: `"typescript": "^5.5.4"`

### Internal Code Structure (`packages/shared/src`)
- `index.ts` — Main barrel export re-exporting `./enums`, `./constants`, `./types`, `./validators`.
- `enums/index.ts`:
  - `UserRole`: `worker`, `business`, `household_customer`, `driver_partner`, `ops_support`, `safety_manager`, `super_admin`
  - `BookingStatus`: `DRAFT`, `POSTED`, `APPLICANTS_RECEIVED`, `WORKER_SELECTED`, `CONFIRMED`, `WORKER_EN_ROUTE`, `CHECKED_IN`, `IN_PROGRESS`, `CHECKED_OUT`, `EMPLOYER_CONFIRMED`, `PAYMENT_SETTLED`, `CLOSED`, `CANCELLED`, `DISPUTED`
  - `ShiftStatus`: `DRAFT`, `OPEN`, `FILLED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`
  - `ServiceCategory`: `retail_assistant`, `cafe_restaurant_helper`, `event_support`
  - `VerificationStatus`: `unverified`, `pending`, `verified`, `rejected`
  - `PaymentStatus`: `pending`, `authorized`, `captured`, `refunded`, `failed`
- `constants/index.ts`:
  - `APP_NAME = 'WorkWala'`, `APP_VERSION = '0.1.0'`, `TARGET_CITIES = ['Ahmedabad', 'Gandhinagar']`
  - `OTP_CONFIG` (length 6, expiry 300s, max attempts 5, cooldown 60s)
  - `MARKETPLACE_FEE_PERCENTAGE = 15`, `WORKER_COMMISSION_PERCENTAGE = 0`
- `types/index.ts`:
  - `UserSummary`, `Coordinates`, `ShiftWage`
- `validators/index.ts`:
  - `isValidIndianPhone(phone: string): boolean`
  - `normalizeIndianPhone(phone: string): string`

### Build & Resolution Status
- Pre-built into `packages/shared/dist/`.
- Verified build via `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/shared build` (`tsc`) exits with code 0.
- Referenced across monorepo as `"@workwala/shared": "workspace:*"`.
- Verified runtime module resolution: node in `apps/api` successfully requires `@workwala/shared` and accesses all exports without error.

---

## 3. Applications Under `apps/`

The `apps/` directory contains three sub-projects:
1. `apps/web`: Next.js 14 web app (`@workwala/web`)
2. `apps/mobile`: React Native / Expo 51 app (`@workwala/mobile`)
3. `apps/api`: NestJS backend application (`@workwala/api`)

### Detailed Audit of `apps/api`
Currently in a **barebones placeholder state**:
```
apps/api/
├── nest-cli.json
├── package.json
├── tsconfig.json
└── src/
    ├── app.module.ts
    └── main.ts
```

#### File Details
- **`nest-cli.json`**:
  ```json
  {
    "$schema": "https://json.schemastore.org/nest-cli",
    "collection": "@nestjs/schematics",
    "sourceRoot": "src"
  }
  ```
- **`package.json`**:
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
- **`tsconfig.json`**:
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
- **`src/main.ts`**:
  ```typescript
  import 'reflect-metadata';
  import { NestFactory } from '@nestjs/core';
  import { AppModule } from './app.module';

  async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`WorkWala API listening on port ${port}`);
  }

  bootstrap();
  ```
- **`src/app.module.ts`**:
  ```typescript
  import { Module } from '@nestjs/common';

  @Module({
    imports: [],
    controllers: [],
    providers: [],
  })
  export class AppModule {}
  ```

#### Missing Components (Required for Task 01 Scaffolding)
- **14 Core Modules**: All missing. Need to create `auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, and `health`.
  - Each must contain: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.entity.ts`, `*.spec.ts`.
- **Health Check**: No `/health` endpoint exists (returns 404).
- **Swagger / OpenAPI Documentation**: No Swagger module or UI configured at `/api/docs`.
- **Global Exception Filter**: No unified exception filter exists.
- **Request ID Middleware**: No request ID middleware attached to Express pipeline.

---

## 4. Package Manager & Toolchain Details

- **Package Manager**: `pnpm@12.16.1`
- **Node.js**: `v24.19.0`
- **Monorepo Workspace Filter Commands**:
  - Filter specific package: `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/api <command>`
  - Run build on API: `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/api build`
  - Start API server: `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/api start`
  - Run all typechecks: `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" typecheck`
- **Build Tooling**: Direct `tsc` invocations via project tsconfigs. No Nx or Turborepo orchestrator.

---

## 5. Verification & Runtime Findings

1. **Compilation Test**:
   - `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/shared build` completed with code 0.
   - `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/api build` completed with code 0 (`tsc -p tsconfig.json`).
2. **Standalone Execution Test**:
   - Executed `pnpm --dir "c:\Users\hp\OneDrive\Desktop\WorkWala" --filter @workwala/api start`.
   - NestJS application successfully booted and printed:
     ```
     [Nest] LOG [NestFactory] Starting Nest application...
     [Nest] LOG [InstanceLoader] AppModule dependencies initialized +75ms
     [Nest] LOG [NestApplication] Nest application successfully started +64ms
     WorkWala API listening on port 3000
     ```
   - Sent HTTP request to `http://localhost:3000/`. Received HTTP 404 Not Found response (proving NestJS Express listener is active on port 3000 standalone without database or Redis).
   - Terminated cleanly and released port 3000.

---

## 6. Critical Technical Constraints & Implementation Guidance

### A. Swagger Package Version Compatibility
- NestJS packages in `apps/api` are version **`^10.4.0`**.
- Installing the unconstrained `@nestjs/swagger` package will fetch version 12 (`@nestjs/swagger@12.x`), which has a hard peer dependency on `@nestjs/core@^12.0.0` and will fail or cause runtime errors.
- **Action Required**: The implementer must install:
  - `@nestjs/swagger@^7.4.2`
  - `swagger-ui-express@^5.0.1`

### B. Request ID Middleware Implementation
- Node.js `v24.19.0` provides `crypto.randomUUID()` natively in the standard library.
- No external `uuid` npm package needs to be added, keeping dependency footprint minimal.
- Middleware should attach `x-request-id` to both the request object and response header.

### C. TypeScript & Spec File Compilation Safety
- `apps/api/package.json` specifies `"build": "tsc -p tsconfig.json"`.
- `apps/api/tsconfig.json` includes `["src/**/*"]`.
- Currently, neither `jest` nor `@types/jest` is installed in `apps/api`.
- When creating `*.spec.ts` files for all 14 modules, if `tsc -p tsconfig.json` compiles them and they use Jest globals (`describe`, `it`, `expect`), `tsc` will fail with missing symbol errors (`TS2304: Cannot find name 'describe'`).
- **Action Required**:
  1. Add `@types/jest` (and `jest` / `ts-jest` if needed) to `apps/api/package.json` devDependencies, OR
  2. In `apps/api/tsconfig.json`, add `"exclude": ["node_modules", "dist", "**/*.spec.ts"]` so that production build `tsc -p tsconfig.json` only compiles non-spec files, while tests or IDE can use a dedicated test tsconfig or self-contained spec definitions.
  3. Having both `@types/jest` devDependency AND a clean exclude/type definition guarantees `pnpm --filter @workwala/api build` will complete with 0 errors under all conditions.

### D. Architectural Alignment with Task 01 Specification
From `WorkWala_PROMPTS/05_TASK_01_ARCHITECTURE_STABILIZATION.md`, the 14 modules must be organized under `src/modules/`:
```
src/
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
Each module must have:
- `*.module.ts`
- `*.controller.ts`
- `*.service.ts`
- `*.dto.ts`
- `*.entity.ts`
- `*.spec.ts`
All registered into `AppModule`.
In accordance with "ponytail" principle (smallest necessary code without over-engineering), controllers and services should contain clean placeholder implementations that satisfy TypeScript typing and demonstrate route availability in Swagger.
