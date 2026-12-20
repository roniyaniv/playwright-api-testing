import { expect, test } from '@playwright/test'
import { APILogger } from '../utils/logger'

test('redacts sensitive values from API logs', () => {
  const logger = new APILogger()
  logger.logRequest(
    'POST',
    'https://example.test/users/login',
    { Authorization: 'Bearer request-token' },
    { user: { email: 'user@example.test', password: 'plain-password' } }
  )
  logger.logResponse(200, { user: { token: 'response-token' } })

  const logs = logger.getRecentLogs()

  expect(logs).not.toContain('request-token')
  expect(logs).not.toContain('plain-password')
  expect(logs).not.toContain('response-token')
  expect(logs).toContain('[REDACTED]')
  expect(logs).toContain('user@example.test')
})
