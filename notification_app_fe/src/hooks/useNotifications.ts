import { useState, useEffect, useCallback, useRef } from 'react';
import { AppNotification } from '../types';
import { fetchNotifications, calculatePriorityScore } from '../services/notificationService';
import { TopNNotificationsHeap } from '../services/PriorityQueue';
import { createClientLogger } from '../../../logging_middleware/src/client';
import {
  DEFAULT_PAGE_SIZE,
  VIEWED_STORAGE_KEY,
  AUTO_REFRESH_INTERVAL_MS,
} from '../constants';

const logger = createClientLogger('hook');

/**
 * useNotifications — central state hook for the notification platform.
 *
 * Responsibilities:
 * - Fetch paginated notifications from the API
 * - Build and maintain the Priority Inbox using the Min-Heap
 * - Persist read/unread state via localStorage
 * - Support real-time auto-refresh on a configurable interval
 */
export const useNotifications = (priorityLimit: number = 10, autoRefresh = false) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [priorityNotifications, setPriorityNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(DEFAULT_PAGE_SIZE);
  const [filterType, setFilterType] = useState<string>('All');

  // Ref to prevent stale closure issues in auto-refresh timer
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- localStorage helpers ---

  const getViewedState = useCallback((id: string): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      const raw = localStorage.getItem(VIEWED_STORAGE_KEY);
      if (!raw) return false;
      return !!(JSON.parse(raw)[id]);
    } catch {
      return false;
    }
  }, []);

  const persistViewedState = useCallback((id: string) => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(VIEWED_STORAGE_KEY);
      const map: Record<string, boolean> = raw ? JSON.parse(raw) : {};
      map[id] = true;
      localStorage.setItem(VIEWED_STORAGE_KEY, JSON.stringify(map));
      logger.debug('Persisted viewed state to localStorage', { id });
    } catch (e) {
      logger.error('Failed to persist viewed state', e);
    }
  }, []);

  // --- Mark as Viewed ---

  const markAsViewed = useCallback((id: string) => {
    logger.info('User marked notification as viewed', { id });

    setNotifications((prev) =>
      prev.map((n) => (n.ID === id ? { ...n, isViewed: true } : n))
    );
    setPriorityNotifications((prev) =>
      prev.map((n) => (n.ID === id ? { ...n, isViewed: true } : n))
    );

    persistViewedState(id);
    setToastMessage('Notification marked as read');
  }, [persistViewedState]);

  const clearToast = useCallback(() => setToastMessage(null), []);

  // --- Data Loading ---

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    logger.info('Loading notifications', { page, limit, filterType, priorityLimit });

    try {
      // 1. Fetch the paginated list for the Notifications page
      const apiData = await fetchNotifications(page, limit, filterType);

      const appData: AppNotification[] = apiData.map((n) => ({
        ...n,
        isViewed: getViewedState(n.ID),
        priorityScore: calculatePriorityScore(n.Type, n.Timestamp),
      }));

      setNotifications(appData);
      logger.debug('Set paginated notifications state', { count: appData.length });

      // 2. Fetch a larger batch to build the Priority Inbox via Min-Heap.
      //    This simulates processing a real-time notification stream.
      const priorityBatch = await fetchNotifications(1, 100);
      logger.info('Building Priority Inbox', { batchSize: priorityBatch.length, priorityLimit });

      const heap = new TopNNotificationsHeap(priorityLimit);

      priorityBatch.forEach((n) => {
        const isViewed = getViewedState(n.ID);
        // Only unread notifications qualify for the priority inbox
        if (!isViewed) {
          const score = calculatePriorityScore(n.Type, n.Timestamp);
          heap.insert({ ...n, isViewed, priorityScore: score });
        }
      });

      const topN = heap.getTopNotifications();
      setPriorityNotifications(topN);
      logger.info('Priority Inbox built', { topNCount: topN.length });

    } catch (err) {
      logger.error('Failed to load notifications', err);
      setError('Unable to load notifications. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, filterType, priorityLimit, getViewedState]);

  // Load on mount and whenever dependencies change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadData]);

  // --- Auto-Refresh ---

  useEffect(() => {
    if (!autoRefresh) return;

    logger.info(`Auto-refresh enabled: every ${AUTO_REFRESH_INTERVAL_MS / 1000}s`);
    refreshTimerRef.current = setInterval(() => {
      logger.info('Auto-refresh triggered');
      loadData();
    }, AUTO_REFRESH_INTERVAL_MS);

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        logger.debug('Auto-refresh timer cleared');
      }
    };
  }, [autoRefresh, loadData]);

  return {
    notifications,
    priorityNotifications,
    loading,
    error,
    toastMessage,
    clearToast,
    page,
    limit,
    filterType,
    setPage,
    setLimit,
    setFilterType,
    markAsViewed,
    refresh: loadData,
  };
};
