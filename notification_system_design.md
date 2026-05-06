# Notification System Design

## Stage 1

## Overview
This document explains the business logic and algorithms designed for the Campus Notification System's Priority Inbox.

## Priority Algorithm
Users receive a high volume of notifications. To prevent them from missing critical updates, we filter and rank them into a Priority Inbox.

### Rules
1. **Type Weight**: Placement (Highest - 3) > Result (Medium - 2) > Event (Lowest - 1).
2. **Recency**: Newer notifications have higher priority within the same type.

### Scoring Formula
`Priority Score = (Type Weight * 10,000,000,000,000) + Recency (Timestamp in milliseconds)`

We multiply the type weight by $10^{13}$ because current timestamps in ms are around $1.7 \times 10^{12}$. This guarantees that a notification with a higher type weight will *always* have a higher score than a notification with a lower type weight, regardless of when it was created.

## Top-N Maintenance Logic

### Chosen Approach: Min-Heap
To maintain the Top N notifications from a continuous stream without sorting the entire dataset, we use a **Min-Heap** bounded to size N.

1. As notifications stream in, we insert them into the heap.
2. The heap is ordered such that the *lowest* priority notification among the Top N is at the root.
3. If the heap reaches size N, for any new notification, we compare its score to the root.
   - If `new score > root score`, the new notification is more important. We remove the root and insert the new notification.
   - If `new score <= root score`, we discard the incoming notification.

### Complexity Analysis
- **Time Complexity**: 
  - Insertion into a heap of size N takes $O(\log N)$. 
  - For M notifications, the total time complexity is $O(M \log N)$. 
  - This is extremely efficient and scales well for large streams compared to sorting all items $O(M \log M)$.
- **Space Complexity**: $O(N)$ because we only store the Top N items in memory at any given time.

### Why is this Scalable?
In a real-world continuous stream, the number of notifications `M` can approach infinity. If we tried to store everything and sort, we would run out of memory $O(M)$. By maintaining a bounded heap, memory usage stays strictly at $O(N)$ and processing time per new notification is negligible $O(\log N)$, making it highly suitable for high-throughput real-time systems.

## Execution Verification
The logic has been verified via unit tests in `notification_app_fe/src/tests/priority.test.ts`.
The tests confirm:
- Strict hierarchical ordering (Type weight dominance).
- Recency ordering within the same type.
- Bounded memory usage of the heap.
- Replacement of lower priority items with higher priority ones when the heap is full.

The Stage 1 runnable script that fetches notifications from the protected API and prints the computed top 10 is available at `notification_app_be/stage1_priority_notifications.ts`.

## Stage 2 Integration Notes

- The frontend app lives in `notification_app_fe/`.
- Protected evaluation APIs are called through Next.js route handlers under `notification_app_fe/src/app/api/`.
- Reusable logging helpers live in `logging_middleware/`.
- Browser code never stores the bearer token directly; server routes obtain and refresh it using environment variables.
