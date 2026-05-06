import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchEvaluationNotifications,
  sendEvaluationLog,
} from '../logging_middleware/src/core';

type NotificationType = 'Placement' | 'Result' | 'Event';

interface ApiNotification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string;
}

interface RankedNotification extends ApiNotification {
  priorityScore: number;
}

const TYPE_WEIGHTS: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const PRIORITY_MULTIPLIER = 10_000_000_000_000;
const TOP_LIMIT = 10;

class TopNHeap {
  private readonly heap: RankedNotification[] = [];

  constructor(private readonly capacity: number) {}

  insert(notification: RankedNotification) {
    if (this.heap.length < this.capacity) {
      this.heap.push(notification);
      this.bubbleUp(this.heap.length - 1);
      return;
    }

    if (notification.priorityScore > this.heap[0].priorityScore) {
      this.heap[0] = notification;
      this.sinkDown(0);
    }
  }

  toSortedArray() {
    return [...this.heap].sort((left, right) => right.priorityScore - left.priorityScore);
  }

  private bubbleUp(index: number) {
    let currentIndex = index;
    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.heap[currentIndex].priorityScore >= this.heap[parentIndex].priorityScore) {
        break;
      }
      this.swap(currentIndex, parentIndex);
      currentIndex = parentIndex;
    }
  }

  private sinkDown(index: number) {
    let currentIndex = index;
    while (true) {
      const left = 2 * currentIndex + 1;
      const right = 2 * currentIndex + 2;
      let smallest = currentIndex;

      if (left < this.heap.length && this.heap[left].priorityScore < this.heap[smallest].priorityScore) {
        smallest = left;
      }

      if (right < this.heap.length && this.heap[right].priorityScore < this.heap[smallest].priorityScore) {
        smallest = right;
      }

      if (smallest === currentIndex) {
        break;
      }

      this.swap(currentIndex, smallest);
      currentIndex = smallest;
    }
  }

  private swap(a: number, b: number) {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
  }
}

const calculatePriorityScore = (type: NotificationType, timestamp: string): number => {
  const validIso = timestamp.replace(' ', 'T');
  const milliseconds = new Date(validIso).getTime();
  return TYPE_WEIGHTS[type] * PRIORITY_MULTIPLIER + milliseconds;
};

const formatOutput = (notifications: RankedNotification[]) =>
  notifications.map((notification, index) => ({
    rank: index + 1,
    id: notification.ID,
    type: notification.Type,
    timestamp: notification.Timestamp,
    message: notification.Message,
    priorityScore: notification.priorityScore,
  }));

async function main() {
  await sendEvaluationLog({
    stack: 'backend',
    level: 'info',
    package: 'service',
    message: 'Stage 1 priority notification script started',
  }).catch(() => undefined);

  const response = (await fetchEvaluationNotifications({})) as { notifications?: ApiNotification[] };

  const notifications = response.notifications ?? [];
  const heap = new TopNHeap(TOP_LIMIT);

  for (const notification of notifications) {
    const rankedNotification: RankedNotification = {
      ...notification,
      priorityScore: calculatePriorityScore(notification.Type, notification.Timestamp),
    };
    heap.insert(rankedNotification);
  }

  const topNotifications = heap.toSortedArray();
  const formattedOutput = formatOutput(topNotifications);

  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFile);
  const evidenceDir = path.resolve(currentDir, '../evidence/stage1');
  const outputPath = path.join(evidenceDir, 'top10_notifications.json');

  await mkdir(evidenceDir, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(formattedOutput, null, 2)}\n`, 'utf8');

  process.stdout.write('Top 10 Priority Notifications\n');
  process.stdout.write('=============================\n');
  process.stdout.write(`${JSON.stringify(formattedOutput, null, 2)}\n`);

  await sendEvaluationLog({
    stack: 'backend',
    level: 'info',
    package: 'service',
    message: `Stage 1 priority notification script completed with ${topNotifications.length} records`,
  }).catch(() => undefined);
}

main().catch(async (error) => {
  const message = error instanceof Error ? error.message : 'Unknown Stage 1 error';

  await sendEvaluationLog({
    stack: 'backend',
    level: 'error',
    package: 'service',
    message: `Stage 1 priority notification script failed: ${message}`,
  }).catch(() => undefined);

  process.stderr.write(`${message}\n`);
  process.exit(1);
});
