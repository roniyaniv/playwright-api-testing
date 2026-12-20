---
name: add-schema-validation
description: Add JSON Schema validation to API test response assertions.
disable-model-invocation: true
---
# Custom Prompt: Add Schema Validation

Add response schema validation to API requests in the target test file.
Follow [schema-validation.instructions.md](../../instructions/schema-validation.instructions.md).

## Task

- Add `toMatchSchema()` validation to GET, POST, and PUT requests that have an intentional JSON response contract.
- Skip DELETE requests unless they return a documented response body.
- Check `response-schemas/` before adding or regenerating a schema.
- Omit the third argument for normal validation.
- Add the third argument as `true` only when creating or deliberately updating a schema.
- If a schema is generated, review it before keeping it.
- Skip requests that already contain `toMatchSchema()`.
- Follow the naming conventions from the schema-validation instruction.

## Example

```typescript
const response = await api
  .path('/articles')
  .getRequest(200)

await expect(response).toMatchSchema('articles', 'GET_articles')
```

Use this form only when intentionally generating or replacing a schema:

```typescript
await expect(response).toMatchSchema(
  'articles',
  'GET_articles',
  true
)
```
