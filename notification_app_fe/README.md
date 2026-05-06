# Notification Frontend

Responsive Next.js frontend for the campus notifications assignment.

## Highlights

- Runs on `http://localhost:3000`
- Uses Material UI for all interface styling
- Shows a Priority Inbox and a full notifications page
- Distinguishes unread vs viewed notifications with local persistence
- Uses the reusable logging middleware across hooks, pages, API access, state, and proxy handling
- Calls protected evaluation APIs through local Next.js route handlers instead of exposing secrets in the browser

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Important Files

- `src/app/page.tsx`: dashboard with priority notifications
- `src/app/notifications/page.tsx`: paginated notifications page
- `src/app/api/logs/route.ts`: protected logging proxy
- `src/app/api/notifications/route.ts`: protected notifications proxy
- `src/proxy.ts`: request-level frontend logging
- `../logging_middleware/src/client.ts`: reusable frontend logger
- `../logging_middleware/src/server.ts`: server-side auth and log transport
- `../notification_system_design.md`: Stage 1 explanation
