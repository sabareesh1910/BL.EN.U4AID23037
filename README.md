# Campus Notifications Microservice & Frontend

A production-quality campus notification platform built with Next.js and Material UI. This solution features a highly efficient Priority Inbox maintained via a Min-Heap algorithm, real-time logging, and a responsive modern UI.

## 🚀 Key Features

### Stage 1: Priority Logic (Business Logic)
- **Min-Heap Algorithm**: Maintains Top N notifications in $O(log N)$ time.
- **Scoring System**: Combines Type Weight (Placement > Result > Event) with Recency.
- **Bounded Memory**: Space complexity of $O(N)$, where N is the configurable limit.
- **Unit Tested**: Core logic verified via standalone test suite.

### Stage 2: Frontend Application
- **Material UI Only**: Zero Tailwind/Bootstrap. Built using the latest MUI v9 components.
- **Priority Inbox**: Visual dashboard for critical unread notifications.
- **All Notifications**: Paginated and filterable list with search integration.
- **Custom Logger**: Centralized middleware for INFO, WARN, ERROR, and DEBUG logs.
- **Persistence**: Read/Unread state persisted via `localStorage`.
- **UX Highlights**: Loading skeletons, snackbar feedback, debounced search, and auto-refresh.
- **Dark Mode**: Complete theme support with localStorage persistence.
- **Mobile Responsive**: Adaptive layout with temporary drawer and responsive grids.

## 🛠️ Technology Stack
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **UI Library**: Material UI (MUI) v9
- **State**: React Hooks + Context API
- **HTTP**: Axios with centralized interceptors
- **Utilities**: Date-fns, UUID

## 📦 Project Structure
```
src/
 ├── app/               # Next.js Pages & Layouts
 ├── components/        # Reusable MUI Components
 ├── constants/         # Centralized Magic Strings & Config
 ├── context/           # Theme & UI Context Providers
 ├── hooks/             # Custom Logic Hooks (useNotifications)
 ├── lib/               # Third-party Config (apiClient)
 ├── middleware.ts      # Edge Request Logging Middleware
 ├── services/          # Algorithm & API Logic
 ├── tests/             # Unit Tests for Priority Logic
 ├── types/             # TypeScript Definitions
 └── utils/             # Cross-environment Logging Utility
```

## 🚀 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000)

3. **Run Unit Tests**:
   ```bash
   npx tsx src/tests/priority.test.ts
   ```

## 📄 Documentation
- [System Design & Algorithm Analysis](Notification_System_Design.md)

## 📸 Sample Execution Output
```text
[TEST SUITE] Priority Score Formula
  ✅ PASS — Placement always beats Result regardless of recency
  ✅ PASS — Result always beats Event regardless of recency
  ✅ PASS — Newer Result beats older Result

[TEST SUITE] Min-Heap Top-N Maintenance
  ✅ PASS — Heap size is bounded to N=3
  ✅ PASS — First result is a Placement
  ✅ PASS — Second result is a Placement
  ✅ PASS — No Event notifications in Top 3 when higher-priority items exist
  ✅ PASS — Heap returns only existing items when below capacity
  ✅ PASS — Newer event ranked higher than older event
  ✅ PASS — Empty heap returns empty array

═══════════════════════════════════
  Tests: 10  ✅ 10  ❌ 0
═══════════════════════════════════
```

## 🚀 Git Commit Flow
Recommended commit sequence:
1. `feat: init next.js project with mui`
2. `feat: implement custom logger and middleware`
3. `feat: implement min-heap priority queue logic`
4. `feat: create notification service and types`
5. `feat: build useNotifications hook with localstorage`
6. `feat: implement responsive layout and navigation`
7. `feat: build dashboard with priority inbox`
8. `feat: implement all notifications page with pagination`
9. `feat: add dark mode and search functionality`
10. `docs: final documentation and readme`

## 🔮 Future Improvements
- **WebSockets**: Real-time push for notifications.
- **Virtualization**: Use `react-window` for very long lists.
- **Rich Notifications**: Support for image/action button payloads.
- **Batch Actions**: Mark all as read functionality.
