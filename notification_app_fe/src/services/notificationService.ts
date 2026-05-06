import apiClient from '../lib/apiClient';
import { ApiNotification, NotificationType } from '../types';
import { TYPE_WEIGHTS, PRIORITY_MULTIPLIER } from '../constants';
import { createClientLogger } from '../../../logging_middleware/src/client';

const logger = createClientLogger('api');

/**
 * Calculates a numeric priority score for a notification.
 *
 * Formula: score = (typeWeight × PRIORITY_MULTIPLIER) + timestampMs
 *
 * The large multiplier ensures type hierarchy is ALWAYS respected:
 *   Placement score > any Result score > any Event score.
 * Within the same type, newer timestamps produce higher scores (recency).
 */
export const calculatePriorityScore = (type: NotificationType, timestampStr: string): number => {
  const typeWeight = TYPE_WEIGHTS[type] ?? 0;
  let recencyScore = 0;

  try {
    // API returns "2026-04-22 17:51:18" — replace space with 'T' for valid ISO 8601
    const validIso = timestampStr.replace(' ', 'T');
    const ms = new Date(validIso).getTime();
    recencyScore = isNaN(ms) ? 0 : ms;
  } catch {
    logger.warn('Failed to parse notification timestamp', { timestampStr });
  }

  const score = typeWeight * PRIORITY_MULTIPLIER + recencyScore;
  logger.debug('Calculated priority score', { type, timestampStr, score });
  return score;
};

/**
 * Fetches paginated notifications from the evaluation API.
 * Supports filtering by notification_type.
 */
export const fetchNotifications = async (
  page: number = 1,
  limit: number = 10,
  type?: string
): Promise<ApiNotification[]> => {
  logger.info('Fetching notifications', { page, limit, type });

  const params: Record<string, unknown> = { page, limit };
  if (type && type !== 'All') {
    params.notification_type = type;
  }

  // Uses the centralized apiClient (interceptors handle logging + error shaping)
  const response = await apiClient.get('', { params });

  // Normalise: API may return { notifications: [...] } or a bare array
  const data = response.data;
  const notifications: ApiNotification[] = Array.isArray(data)
    ? data
    : (data?.notifications ?? []);

  logger.info(`Fetched ${notifications.length} notifications`, { page, limit, type });
  return notifications;
};
