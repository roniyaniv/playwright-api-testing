---
applyTo: "**/*.spec.ts"
---

# Custom Instruction: Schema Validation for API Testing

## Overview

Use the project's custom `toMatchSchema()` matcher to validate JSON response bodies against checked-in JSON Schemas.

## Schema Validation Rules

- Validate API responses that return a body and have a schema under `response-schemas/`.
- Do not validate DELETE requests that have no response body.
- Add the schema assertion immediately after the API request and before other response assertions.
- Use `async/await` for schema assertions.

## Method Usage

```typescript
await expect(response).toMatchSchema(
  dirName,
  fileName,
  shouldCreateSchema
)
```

### Argument 1: Directory Name

Pass the resource directory under `response-schemas/` as a string.

Examples:

- `/articles` -> `"articles"`
- `/tags` -> `"tags"`
- `/users/login` -> `"users"`

### Argument 2: File Name

Pass the schema name without the `_schema.json` suffix.

Use `"[HTTP_METHOD]_[endpoint]"`, with:

- HTTP method in uppercase
- endpoint names matching the current project convention

Examples:

- `GET /articles` -> `"GET_articles"`
- `POST /articles` -> `"POST_articles"`
- `PUT /articles/{slug}` -> `"PUT_articles"`
- `POST /users/login` -> `"POST_users"`
- `POST /users` -> `"POST_users_422"` for a specific error contract

Create a schema file name such as `GET_articles_schema.json` under `response-schemas/articles/` only when that endpoint contract is intentional.

### Argument 3: Generate Schema Flag

The optional third argument defaults to `false`.

- Omit it for normal validation.
- Pass `true` only when intentionally creating or overwriting a schema.
- Review generated schemas, including formats such as `date-time`, before committing them.

## Implementation Pattern

```typescript
const response = await api
  .path('/articles')
  .getRequest(200)

await expect(response).toMatchSchema('articles', 'GET_articles')
```

## Examples

```typescript
// GET request
const getResponse = await api
  .path('/articles')
  .getRequest(200)

await expect(getResponse).toMatchSchema('articles', 'GET_articles')

// POST request
const postResponse = await api
  .path('/articles')
  .body({ article: getRandomArticle().article })
  .postRequest(201)

await expect(postResponse).toMatchSchema('articles', 'POST_articles')

// PUT request
const putResponse = await api
  .path('/articles/example-slug')
  .body({ article: { title: 'Updated Title' } })
  .putRequest(200)

await expect(putResponse).toMatchSchema('articles', 'PUT_articles')

// DELETE request: no response-body schema validation
await api
  .path('/articles/example-slug')
  .deleteRequest(204)
```

## Generating a Schema

Generate a schema only for an intentional contract update:

```typescript
await expect(response).toMatchSchema(
  'articles',
  'POST_articles',
  true
)
```

This overwrites the existing JSON Schema through `validateSchema()`. Do not pass `true` to normal test assertions unless updating that contract is the goal.
