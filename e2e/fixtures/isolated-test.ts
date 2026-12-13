import { test as base, expect } from '@playwright/test'

export interface BrowserDiagnostics {
  apiRequestsBlocked: string[]
  externalRequestsBlocked: string[]
  consoleErrors: string[]
  pageErrors: string[]
  failedRequests: string[]
  httpErrors: string[]
}

function safeUrl(rawUrl: string) {
  try {
    const url = new URL(rawUrl)
    return `${url.origin}${url.pathname}`
  } catch {
    return '[unparseable URL]'
  }
}

function safeMessage(message: string) {
  return message
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[REDACTED JWT]')
    .replace(/(https?:\/\/[^\s"'?#]+)\?[^\s"'#]*/gi, '$1?[REDACTED]')
}

export const test = base.extend<{ browserDiagnostics: BrowserDiagnostics }>({
  browserDiagnostics: [async ({ page, context }, use, testInfo) => {
    const diagnostics: BrowserDiagnostics = {
      apiRequestsBlocked: [],
      externalRequestsBlocked: [],
      consoleErrors: [],
      pageErrors: [],
      failedRequests: [],
      httpErrors: [],
    }
    const baseURL = String(testInfo.project.use.baseURL ?? 'http://127.0.0.1:5201')
    const localOrigin = new URL(baseURL).origin

    await context.route('**/*', async (route) => {
      const requestURL = new URL(route.request().url())
      if (requestURL.pathname.startsWith('/api/')) {
        diagnostics.apiRequestsBlocked.push(safeUrl(requestURL.toString()))
        await route.abort()
        return
      }
      if (requestURL.origin !== localOrigin) {
        diagnostics.externalRequestsBlocked.push(safeUrl(requestURL.toString()))
        await route.abort()
        return
      }
      await route.continue()
    })

    page.on('console', (message) => {
      if (message.type() === 'error') diagnostics.consoleErrors.push(safeMessage(message.text()))
    })
    page.on('pageerror', (error) => diagnostics.pageErrors.push(safeMessage(error.message)))
    page.on('requestfailed', (request) => {
      diagnostics.failedRequests.push(`${safeUrl(request.url())} (${safeMessage(request.failure()?.errorText ?? 'failed')})`)
    })
    page.on('response', (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === localOrigin) {
        diagnostics.httpErrors.push(`${response.status()} ${safeUrl(response.url())}`)
      }
    })

    await use(diagnostics)
    await testInfo.attach('browser-diagnostics.json', {
      body: Buffer.from(JSON.stringify(diagnostics, null, 2)),
      contentType: 'application/json',
    })
  }, { auto: true }],
})

export { expect }
