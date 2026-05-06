/**
 * Unit tests for the Priority Inbox business logic.
 * Tests the Min-Heap and scoring formula independently (no UI, no API).
 *
 * Run with: npx ts-node src/tests/priority.test.ts
 */

import { TopNNotificationsHeap } from '../services/PriorityQueue';
import { calculatePriorityScore } from '../services/notificationService';
import { AppNotification } from '../types';

// ─── Helpers ────────────────────────────────────────────────────────────────

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    process.stdout.write(`  ✅ PASS — ${message}\n`);
    testsPassed++;
  } else {
    process.stdout.write(`  ❌ FAIL — ${message}\n`);
    testsFailed++;
  }
}

function makeNotification(
  id: string,
  type: 'Placement' | 'Result' | 'Event',
  timestamp: string
): AppNotification {
  const score = calculatePriorityScore(type, timestamp);
  return { ID: id, Type: type, Message: `Test ${id}`, Timestamp: timestamp, isViewed: false, priorityScore: score };
}

// ─── Test Suite: Priority Score Formula ─────────────────────────────────────

process.stdout.write('\n[TEST SUITE] Priority Score Formula\n');

{
  const placementScore = calculatePriorityScore('Placement', '2026-01-01 00:00:00');
  const resultScore    = calculatePriorityScore('Result',    '2026-12-31 23:59:59'); // much newer
  const eventScore     = calculatePriorityScore('Event',     '2026-12-31 23:59:59'); // same newest

  assert(
    placementScore > resultScore,
    'Placement always beats Result regardless of recency'
  );
  assert(
    resultScore > eventScore,
    'Result always beats Event regardless of recency'
  );

  const olderResult = calculatePriorityScore('Result', '2020-01-01 00:00:00');
  const newerResult = calculatePriorityScore('Result', '2026-04-22 17:51:18');
  assert(newerResult > olderResult, 'Newer Result beats older Result');
}

// ─── Test Suite: Min-Heap Top-N Logic ────────────────────────────────────────

process.stdout.write('\n[TEST SUITE] Min-Heap Top-N Maintenance\n');

{
  const heap = new TopNNotificationsHeap(3);

  heap.insert(makeNotification('E1', 'Event',     '2026-01-01 00:00:00'));
  heap.insert(makeNotification('E2', 'Event',     '2026-01-02 00:00:00'));
  heap.insert(makeNotification('R1', 'Result',    '2026-01-01 00:00:00'));
  heap.insert(makeNotification('P1', 'Placement', '2026-01-01 00:00:00'));
  heap.insert(makeNotification('P2', 'Placement', '2026-04-22 17:51:18'));

  const top3 = heap.getTopNotifications();

  assert(top3.length === 3, 'Heap size is bounded to N=3');
  assert(top3[0].Type === 'Placement', 'First result is a Placement');
  assert(top3[1].Type === 'Placement', 'Second result is a Placement');
  assert(
    top3.every((n) => n.Type !== 'Event'),
    'No Event notifications in Top 3 when higher-priority items exist'
  );
}

{
  // Edge case: heap with fewer items than capacity
  const heap2 = new TopNNotificationsHeap(10);
  heap2.insert(makeNotification('X1', 'Event', '2026-01-01 00:00:00'));
  heap2.insert(makeNotification('X2', 'Event', '2026-01-02 00:00:00'));
  const results = heap2.getTopNotifications();
  assert(results.length === 2, 'Heap returns only existing items when below capacity');
  assert(results[0].ID === 'X2', 'Newer event ranked higher than older event');
}

{
  // Edge case: empty heap
  const heap3 = new TopNNotificationsHeap(5);
  const results = heap3.getTopNotifications();
  assert(results.length === 0, 'Empty heap returns empty array');
}

// ─── Summary ─────────────────────────────────────────────────────────────────

process.stdout.write(`\n═══════════════════════════════════\n`);
process.stdout.write(`  Tests: ${testsPassed + testsFailed}  ✅ ${testsPassed}  ❌ ${testsFailed}\n`);
process.stdout.write(`═══════════════════════════════════\n\n`);

if (testsFailed > 0) process.exit(1);
