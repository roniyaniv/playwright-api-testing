const SENSITIVE_FIELD = /authorization|cookie|password|token|secret|api[-_]?key/i

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveData)
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key,
        SENSITIVE_FIELD.test(key) ? '[REDACTED]' : redactSensitiveData(nestedValue),
      ])
    )
  }

  return value
}

type LogEntry = {
  type: string
  data: unknown
}

export class APILogger {

  private recentLogs: LogEntry[] = []

  logRequest(method: string, url: string, headers: Record<string, string>, body?: unknown) {
    const logEntry = {
      method,
      url,
      headers: redactSensitiveData(headers),
      body: redactSensitiveData(body),
    }
    this.recentLogs.push({type: 'Request Details', data: logEntry})
  }

  logResponse(statusCode: number, body?: unknown) {
    const logEntry = {statusCode, body: redactSensitiveData(body)}
    this.recentLogs.push({type: 'Response Details', data: logEntry})    
  }

  getRecentLogs() {
    const logs = this.recentLogs.map(log => {
      return `======${log.type}======\n${JSON.stringify(log.data, null, 4)}`
    }).join('\n\n')
    return logs
  }

}