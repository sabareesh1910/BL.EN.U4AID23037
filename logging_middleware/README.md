# Logging Middleware

Reusable logging helpers for the assignment.

## Exposed API

- `Log(stack, level, packageName, message)`: browser-safe logger entry point
- `createClientLogger(packageName)`: package-scoped frontend logger
- `sendEvaluationLog(payload)`: server-side function that calls the evaluation logs API
- `fetchEvaluationNotifications(params)`: server-side notification proxy helper

The frontend never stores the bearer token in client code. Next.js API routes obtain and refresh the token on the server using environment variables.
