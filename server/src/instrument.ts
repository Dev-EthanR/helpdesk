import * as Sentry from '@sentry/node'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
  enabled: !!process.env.SENTRY_DSN,
  // Skips OpenTelemetry auto-instrumentation — avoids ESM import-hoisting
  // issues when running under Bun. Error capturing still works in full.
  skipOpenTelemetrySetup: true,
})
