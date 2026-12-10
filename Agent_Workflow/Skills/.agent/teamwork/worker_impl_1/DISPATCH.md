## 2026-11-05T05:10:30Z
You are worker_impl_1.
Your working directory is: c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\worker_impl_1\
You MUST read ORIGINAL_REQUEST.md at c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\ORIGINAL_REQUEST.md before starting work.
You MUST read PROJECT.md at c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\orchestrator_1\PROJECT.md.
Also review the survey reports:
- c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\spec_miner_survey_1\spec_report.md
- c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\explorer_survey_1\monorepo_survey.md
- c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\explorer_survey_2\api_survey.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Project directory: c:\Users\hp\OneDrive\Desktop\WorkWala

Scope of Implementation:
1. Dependencies in `apps/api/package.json`:
   - Add compatible Swagger and validation dependencies:
     - `@nestjs/swagger`: `^7.4.2` (CRITICAL: do NOT install version 12 as it is incompatible with NestJS 10)
     - `swagger-ui-express`: `^5.0.1`
     - `class-validator`: `^0.14.1`
     - `class-transformer`: `^0.5.1`
   - Add devDependencies:
     - `@nestjs/testing`: `^10.4.0`
     - `@types/jest`: `^29.5.12`
     - `@types/swagger-ui-express`: `^4.1.6`
   - Run `pnpm install` in `c:\Users\hp\OneDrive\Desktop\WorkWala` to ensure dependencies resolve cleanly.

2. TypeScript build config:
   - Create `apps/api/tsconfig.build.json` extending `./tsconfig.json` and excluding `["node_modules", "dist", "**/*spec.ts"]`.
   - Update `apps/api/package.json` build script if appropriate or ensure `tsc -p tsconfig.json` compiles with zero errors.

3. Middleware & Exception Filter:
   - Create `apps/api/src/common/middleware/request-id.middleware.ts`:
     - Uses standard Node 24 `crypto.randomUUID()`.
     - Checks incoming `req.headers['x-request-id']` or `req.headers['X-Request-Id']`; if present, forwards it, else generates new UUID v4.
     - Sets header `res.setHeader('X-Request-Id', requestId)` and attaches to `req['id']`.
   - Create `apps/api/src/common/filters/global-exception.filter.ts`:
     - Intercepts `HttpException` and generic unhandled `Error` exceptions.
     - Returns uniform envelope: `{ statusCode, message, error, details, timestamp, path, method, requestId }`.
     - Preserves `requestId` from request object.

4. 14 Core Modules Scaffolding:
   - Create all 14 modules in `apps/api/src/modules/`:
     `auth`, `users`, `workers`, `businesses`, `shifts`, `bookings`, `matching`, `attendance`, `payments`, `ratings`, `complaints`, `notifications`, `admin`, `health`.
   - For EACH module, create the 6 required files:
     - `<name>.module.ts` (with `@Module` decorator, importing controllers and providers)
     - `<name>.controller.ts` (with `@ApiTags('<name>')`, `@Controller('<name>')`, basic endpoint methods injecting service)
     - `<name>.service.ts` (with `@Injectable()`, placeholder business logic)
     - `<name>.dto.ts` (placeholder DTO classes)
     - `<name>.entity.ts` (placeholder entity class)
     - `<name>.spec.ts` (unit test checking controller & service compile and instantiate)
   - Note for `health` module:
     - Route should be `@Controller('health')` (mounted at `/health`).
     - Returns `{ status: "ok", database: "disconnected", redis: "disconnected", paymentProvider: "mock", uptime: process.uptime(), timestamp: new Date().toISOString() }` with HTTP 200.

5. AppModule Wiring (`apps/api/src/app.module.ts`):
   - Import and register all 14 modules.
   - Configure `RequestIdMiddleware` in `configure(consumer: MiddlewareConsumer)` to apply to all routes (`forRoutes('*')`).

6. Main Bootstrap (`apps/api/src/main.ts`):
   - Bootstrap standalone NestJS application listening on port `process.env.PORT || 3000`.
   - Apply `GlobalExceptionFilter` globally.
   - Setup Swagger at `api/docs` with `DocumentBuilder` describing WorkWala API and adding tags for all 14 modules.
   - Ensure `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/docs` returns HTTP 200 directly without getting stuck in a 301 redirect.

7. Verification:
   - Run `pnpm --filter @workwala/api build` and ensure exit code 0.
   - Start the server in background, run curl checks:
     - `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health` (must return 200)
     - `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/docs` (must return 200)
     - `curl -i http://localhost:3000/health` (verify X-Request-Id header)
     - `curl -i http://localhost:3000/non-existent-route` (verify global exception filter response)
   - Kill background server process cleanly after testing.
