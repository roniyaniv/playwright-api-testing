# Playwright API Testing

A TypeScript API test suite built with Playwright for the Conduit API.

This project demonstrates reusable fixtures, fluent API request helpers, custom Playwright assertions, generated test data, authentication, and JSON Schema response validation.

## What this project tests

The suite currently covers:

- Retrieving articles and tags
- Creating, updating, and deleting articles
- Validating response bodies against JSON Schemas
- Checking expected API status codes
- Negative registration validation

## Requirements

- Node.js
- npm

## Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a local environment file:

   ```bash
   cp .env.template .env
   ```

3. Update `.env` with your API credentials and configuration:

   ```dotenv
   ENV=prod
   BASE_URL=https://conduit-api.bondaracademy.com
   USER_EMAIL=your-email@example.com
   USER_PASSWORD=your-password

   BASE_URL_PROD=https://conduit-api.bondaracademy.com
   USER_EMAIL_PROD=your-email@example.com
   USER_PASSWORD_PROD=your-password
   ```

Keep real credentials only in `.env`. This file is ignored by Git.

## Running tests

Run the complete suite:

```bash
npx playwright test
```

Run a specific test file:

```bash
npx playwright test tests/smoke-test.spec.ts
```

Run tests matching a title:

```bash
npx playwright test -g "Get articles"
```

Run the configured API-testing project explicitly:

```bash
npx playwright test --project=api-testing
```

Type-check the project:

```bash
npx tsc --noEmit
```

## Test report

Playwright creates an HTML report and stores test artifacts after a run.

Open the report with:

```bash
npx playwright show-report
```

Generated reports and test artifacts are ignored by Git.

## Project structure

```text
tests/                 Playwright test specifications
utils/                 Fixtures, request helpers, logging, and matchers
helpers/               Authentication helpers
request-objects/       Reusable JSON request payload templates
response-schemas/      JSON Schemas organized by API resource
api-test.config.ts     Environment-specific API configuration
playwright.config.ts   Playwright configuration
```

## How tests work

Tests use a custom `api` fixture, which provides an authenticated `RequestHandler`.

Requests can be built fluently:

```ts
const response = await api
  .path('/articles')
  .params({ limit: 10, offset: 0 })
  .getRequest(200)
```

The terminal method defines the HTTP verb and expected status:

- `getRequest(status)`
- `postRequest(status)`
- `putRequest(status)`
- `deleteRequest(status)`

Unauthenticated tests can remove the default authentication header by calling `.clearAuth()` before the terminal request method.

## Assertions and schemas

Import the project expectation helpers from `utils/custom-expect`:

```ts
import { expect } from '../utils/custom-expect'
```

Available custom matchers include:

```ts
await expect(response).toMatchSchema('articles', 'GET_articles')
expect(response.articles.length).shouldBeLessThanOrEqual(10)
expect(response.article.title).shouldEqual(requestPayload.article.title)
```

Schemas are stored under `response-schemas/<resource>/` and named with a `_schema.json` suffix.
Generated schemas add AJV formats for known response properties: `createdAt` and `updatedAt` use `date-time`, while `image` uses `uri`.

For example:

```text
response-schemas/articles/GET_articles_schema.json
```

Schema generation is disabled by default. Pass `true` to `toMatchSchema` only when intentionally regenerating a schema, and review the generated file before committing it:

```ts
await expect(response).toMatchSchema('articles', 'POST_articles', true)
```
