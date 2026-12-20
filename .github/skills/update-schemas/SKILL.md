---
name: update-schemas
description: Investigate and update failed Playwright JSON Schema validations.
disable-model-invocation: true
---
# Custom Prompt: Update Failed Schema Validations

Investigate and fix failed JSON Schema validations in the Playwright API test suite.
Follow [schema-validation.instructions.md](../../instructions/schema-validation.instructions.md).

## Task

1. Run `npx playwright test`.
2. Identify failures involving `Schema validation failed`.
3. Confirm whether each failure is caused by:
   - an outdated checked-in schema,
   - an invalid API response,
   - or an incorrect test/request.
4. Fix only the test or schema associated with the actual failure.
5. Update a schema only when the API contract intentionally changed.
6. For intentional contract updates, add `true` as the third argument to the relevant `toMatchSchema()` call, run the targeted test to regenerate the schema, review the generated JSON, and remove `true` after the reviewed update is complete.
7. If the response is incorrect, fix the test or implementation instead of regenerating the schema.
8. Run targeted tests, then run `npx tsc --noEmit` and the relevant Playwright suite.

## Pattern Recognition

Look for output containing:

- `Schema validation failed: <fileName>_schema.json`
- `Failed to read schema file at:`
- The test file and failing `toMatchSchema()` call

## Implementation

Normal validation:

```typescript
await expect(response).toMatchSchema('articles', 'GET_articles')
```

Intentional schema regeneration:

```typescript
await expect(response).toMatchSchema(
  'articles',
  'GET_articles',
  true
)
```

After regeneration, review `response-schemas/articles/GET_articles_schema.json` and remove `true` unless future intentional updates require it.

## Requirements

- Read the complete failure output.
- Do not silently regenerate schemas for unrelated or unexpected failures.
- Only modify the failed contract and its associated test when needed.
- Leave successful schema validations unchanged.
- Review generated schemas for manually required formats such as `date-time`.
