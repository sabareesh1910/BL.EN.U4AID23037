# Backend Integration Notes

This folder is included to match the required repository structure for the frontend track.

## Purpose

- Document the protected evaluation-service integration
- Keep backend-side request examples separate from the frontend app
- Show the auth and logging flow used by the frontend proxy routes

## Actual Runtime Integration

The live protected calls are handled by Next.js route handlers in `notification_app_fe/src/app/api`.

## Required Secrets

Store these in `notification_app_fe/.env.local`:

- `EVALUATION_EMAIL`
- `EVALUATION_NAME`
- `EVALUATION_ROLL_NO`
- `EVALUATION_ACCESS_CODE`
- `EVALUATION_CLIENT_ID`
- `EVALUATION_CLIENT_SECRET`
