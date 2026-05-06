import { AppNotification } from '../types';
import { logger } from '../utils/logger';

/**
 * MinHeap implementation to maintain the Top N notifications.
 * The heap stores the notifications with the LOWEST priority score at the root.
 * This allows O(1) access to the minimum element of the top N, and O(log N) to replace it.
 */
export class TopNNotificationsHeap {
  private heap: AppNotification[] = [];
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    logger.debug(`Initialized TopNNotificationsHeap with capacity ${capacity}`);
  }

  public insert(notification: AppNotification): void {
    if (this.heap.length < this.capacity) {
      this.heap.push(notification);
      this.bubbleUp(this.heap.length - 1);
    } else if (notification.priorityScore > this.heap[0].priorityScore) {
      // If the new notification has a higher score than the lowest score in our Top N,
      // replace the root and sink down.
      logger.debug(`Replacing min root in heap with new notification ID: ${notification.ID}`);
      this.heap[0] = notification;
      this.sinkDown(0);
    }
  }

  public getTopNotifications(): AppNotification[] {
    // Return a sorted copy of the heap (highest priority first)
    return [...this.heap].sort((a, b) => b.priorityScore - a.priorityScore);
  }

  private bubbleUp(index: number): void {
    let currentIndex = index;
    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.heap[currentIndex].priorityScore >= this.heap[parentIndex].priorityScore) {
        break; // Current is greater than parent, heap property satisfied (Min Heap)
      }
      // Swap
      this.swap(currentIndex, parentIndex);
      currentIndex = parentIndex;
    }
  }

  private sinkDown(index: number): void {
    let currentIndex = index;
    const length = this.heap.length;

    while (true) {
      const leftChildIndex = 2 * currentIndex + 1;
      const rightChildIndex = 2 * currentIndex + 2;
      let smallestIndex = currentIndex;

      if (
        leftChildIndex < length &&
        this.heap[leftChildIndex].priorityScore < this.heap[smallestIndex].priorityScore
      ) {
        smallestIndex = leftChildIndex;
      }

      if (
        rightChildIndex < length &&
        this.heap[rightChildIndex].priorityScore < this.heap[smallestIndex].priorityScore
      ) {
        smallestIndex = rightChildIndex;
      }

      if (smallestIndex === currentIndex) {
        break;
      }

      this.swap(currentIndex, smallestIndex);
      currentIndex = smallestIndex;
    }
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}
