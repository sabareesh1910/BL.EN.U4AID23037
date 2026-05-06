# Backend Integration Notes

This folder is included to match the required repository structure for the frontend track.

## Purpose

- Document the protected evaluation-service integration
- Keep backend-side request examples separate from the frontend app
- Show the auth and logging flow used by the frontend proxy routes
- Provide the Stage 1 runnable script that fetches notifications and computes the top 10

## Actual Runtime Integration

The live protected calls are handled by Next.js route handlers in `notification_app_fe/src/app/api`.

## Stage 1 Script

Run the protected Stage 1 script from this folder:

```bash
npm install
npm run stage1
```

Create a local `.env` file from `.env.example` or set the same variables in your shell before running the script.

## Required Secrets

Store these in `notification_app_fe/.env.local`:

- `EVALUATION_EMAIL`
- `EVALUATION_NAME`
- `EVALUATION_ROLL_NO`
- `EVALUATION_ACCESS_CODE`
- `EVALUATION_CLIENT_ID`
- `EVALUATION_CLIENT_SECRET`
