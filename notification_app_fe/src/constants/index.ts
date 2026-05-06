/**
 * Application-wide constants.
 * Centralizing these prevents magic strings/numbers scattered across the codebase.
 */

export const API_BASE_URL = '/api/notifications';

/** Priority weight assigned to each notification type */
export const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
} as const;

/**
 * Large multiplier used in priority scoring.
 * Ensures type weight ALWAYS dominates over timestamp recency.
 * Chosen because: current timestamps in ms ≈ 1.7×10^12 < 10^13 multiplier.
 * JS MAX_SAFE_INTEGER ≈ 9×10^15, so there is no overflow risk.
 */
export const PRIORITY_MULTIPLIER = 10_000_000_000_000;

/** Default and supported priority inbox limits */
export const PRIORITY_LIMIT_OPTIONS = [10, 15, 20] as const;

/** Supported notification types including the 'All' filter option */
export const NOTIFICATION_TYPES = ['All', 'Placement', 'Result', 'Event'] as const;

/** Supported page size options */
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

/** Default page size for the notifications list */
export const DEFAULT_PAGE_SIZE = 10;

/** Default max pages to show in pagination (API does not return total count) */
export const DEFAULT_TOTAL_PAGES = 10;

/** Number of recent notifications shown on the dashboard preview */
export const RECENT_ACTIVITY_PREVIEW_COUNT = 5;

/** Auto-refresh interval in milliseconds (60 seconds) */
export const AUTO_REFRESH_INTERVAL_MS = 60_000;

/** localStorage key for persisting viewed state */
export const VIEWED_STORAGE_KEY = 'campus_hub_viewed_notifications';
