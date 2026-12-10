## 2026-11-05T05:10:14Z
You are test_writer_e2e_1.
Your working directory is: c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\test_writer_e2e_1\
You MUST read ORIGINAL_REQUEST.md at c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\ORIGINAL_REQUEST.md before starting work.
You MUST read PROJECT.md at c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\orchestrator_1\PROJECT.md.
Project directory: c:\Users\hp\OneDrive\Desktop\WorkWala

Mission:
Design and build the opaque-box E2E test suite for WorkWala backend API according to requirements R1, R2, R3, R4.

Test Case Architecture (4 Tiers):
1. Tier 1 - Feature Coverage:
   - Health check endpoint GET /health returns HTTP 200 with status "ok" and schema fields.
   - Swagger docs endpoint GET /api/docs returns HTTP 200.
   - Request ID middleware: verifies X-Request-Id header is returned on responses.
   - Global exception filter: verifies unhandled route GET /non-existent-route returns HTTP 404 with standardized error JSON schema containing statusCode, message, error, timestamp, path, requestId.
   - Module Integrity: verifies all 14 modules (auth, users, workers, businesses, shifts, bookings, matching, attendance, payments, ratings, complaints, notifications, admin, health) exist in apps/api/src/modules/ with all 6 required files (*.module.ts, *.controller.ts, *.service.ts, *.dto.ts, *.entity.ts, *.spec.ts).
2. Tier 2 - Boundary & Corner Cases:
   - Verify incoming X-Request-Id header is forwarded unchanged if provided.
   - Verify newly generated X-Request-Id is valid UUID v4 if not provided.
   - Verify trailing slash and non-trailing slash behavior on /api/docs (both should return HTTP 200).
   - Verify exception filter response for different error types.
3. Tier 3 - Cross-Feature Combinations:
   - Verify X-Request-Id is included both in response header AND in the JSON error body of exception responses.
   - Verify Swagger OpenAPI document contains tags for all 14 core modules.
   - Standalone resilience test: verify server starts and answers health checks without any DB/Redis env vars or live services.
4. Tier 4 - Real-World Scenarios:
   - Concurrent requests test: fire multiple parallel HTTP requests to /health and verify each receives a distinct, unique X-Request-Id.
   - Build verification: verify `pnpm --filter @workwala/api build` exits with code 0.

Deliverables:
1. Create a standalone, self-contained test runner script in `c:\Users\hp\OneDrive\Desktop\WorkWala\tests\e2e-api.cjs` (or .js) that can be executed directly via `node tests/e2e-api.cjs` (assuming server running on port 3000, with optional auto-start capability or clear instructions).
2. Create `c:\Users\hp\OneDrive\Desktop\WorkWala\TEST_INFRA.md` documenting the test runner, tier breakdown, test cases, and invocation.
3. Create `c:\Users\hp\OneDrive\Desktop\WorkWala\TEST_READY.md` documenting test readiness and coverage summary.
4. Write your handoff to `c:\Users\hp\OneDrive\Desktop\app\.agents\teamwork\test_writer_e2e_1\handoff.md` and send a message upon completion.
