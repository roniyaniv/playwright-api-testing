# Copilot Instructions

## Project overview

This is a TypeScript Playwright API testing project for the Conduit API at `https://conduit-api.bondaracademy.com`.

- Tests use Playwright's API request context; there is no browser UI or web-server setup.
- The test suite is in `tests/`; shared Playwright fixtures and API helpers are in `utils/`.
- JSON request payload templates live in `request-objects/`.
- JSON response schemas live in `response-schemas/<resource>/`.
- Authentication and environment-specific configuration are in `helpers/createToken.ts` and `api-test.config.ts`.

## Setup and commands

- Install dependencies with `npm ci`.
- Run the full suite with `npx playwright test`.
- Run one file with `npx playwright test tests/smoke-test.spec.ts`.
- Run one test by title with `npx playwright test -g "Get articles"`.
- Use `npx playwright test --project=api-testing`.
- Open the generated report with `npx playwright show-report`.
- Type-check without emitting files with `npx tsc --noEmit`.

There are currently no npm scripts for test or build commands; invoke Playwright and TypeScript directly.

## Environment and secrets

- `playwright.config.ts` loads `.env` and uses the Conduit API as `baseURL`.
- `api-test.config.ts` reads `ENV`, `BASE_URL`, `USER_EMAIL`, `USER_PASSWORD`, `BASE_URL_PROD`, `USER_EMAIL_PROD`, and `USER_PASSWORD_PROD`.
- Set `ENV=prod` to select the production-prefixed variables.
- Never add `.env` values or credentials to source files, logs, fixtures, tests, or commit messages.
- `.env.template` uses the variable names expected by the runtime and contains placeholders only; never put real credentials in it.

## Architecture conventions

### Fixtures

- Import Playwright test and fixtures from `utils/fixtures`, not directly from `@playwright/test`, when a test needs `api` or `config`.
- `api` is a `RequestHandler` fixture configured with the base URL and an authenticated worker-scoped token.
- Use `config` only when a test must inspect environment configuration.
- Authentication is created once per worker. Negative tests that need an unauthenticated request must call `.clearAuth()` before sending.

### Request handling

- Build requests with the fluent `RequestHandler` API:

  ```ts
  const response = await api
    .path('/articles')
    .params({ limit: 10, offset: 0 })
    .getRequest(200)
  ```

- Chain `.path()`, `.params()`, `.headers()`, `.body()`, `.clearAuth()`, and one terminal method.
- Terminal methods are `getRequest()`, `postRequest()`, `putRequest()`, and `deleteRequest()`, and take the expected HTTP status.
- HTTP status mismatches, request details, and response details are reported by `RequestHandler` and `APILogger`.

### Custom expectations

- Import `expect` from `utils/custom-expect`, not from `@playwright/test`, to use project matchers.
- Available project matchers include:
  - `expect(response).toMatchSchema(dirName, fileName)`
  - `expect(value).shouldEqual(expected)`
  - `expect(value).shouldBeLessThanOrEqual(expected)`
- Keep standard Playwright matchers such as `toEqual`, `not.toHaveProperty`, and `toBe...` when they fit; custom matchers should be used consistently only where the project already uses them.
- Schema paths are resolved as `response-schemas/<dirName>/<fileName>_schema.json`.

### Schemas and data

- Validate successful response structures with `toMatchSchema`.
- Generate a schema only intentionally by passing `true` as the third argument to `toMatchSchema` or directly to `validateSchema`; the default is `false` so missing schemas cause an explicit failure rather than being silently created.
- Review generated schemas before keeping them. The generator may require manual format refinements such as `date-time`.
- Use `getRandomArticle()` for article payloads and random data. Use `structuredClone` or fixtures rather than mutating the shared request JSON object.
- Store reusable static payloads under `request-objects/`.

## Test conventions

- Use `test.describe` or table-driven tests when they improve organization, but follow the existing `*.spec.ts` naming and import style.
- Keep tests independent and deterministic. The suite is configured for full parallel execution.
- Clean up resources created during tests, for example delete articles created for update/delete scenarios.
- Assert both the HTTP contract (status and schema) and behavior relevant to the test.
- Avoid relying on console output for assertions. `console.log` exists in some current tests but should not be added for normal passing tests.
- Negative tests should explicitly clear authentication and validate the error schema and relevant error fields.
- Do not use `test.only` or static credentials.

## TypeScript conventions

- Keep strict TypeScript enabled. Avoid `any` in new code where a concrete response or request type can be defined.
- Preserve fluent-chain behavior and class field cleanup in `RequestHandler`.
- Be aware that `getHeaders()` mutates `apiHeaders` to add the default authorization token.
- Preserve `clearAuth()` behavior until request cleanup occurs.
- Use semicolon style consistently with the file being edited; the project is not uniformly formatted.

## Validation for changes

- For utility or fixture changes, run the smallest relevant spec and `npx tsc --noEmit`.
- For API contract or schema changes, run the relevant test and inspect `test-results/` or the HTML report for failures.
- Do not commit `test-results/`, `playwright-report/`, `.env`, or dependency directories; they are ignored or are generated output.
