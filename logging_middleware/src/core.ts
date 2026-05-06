import type {
  BackendPackage,
  FrontendPackage,
  LogLevel,
  LogPayload,
  LogStack,
} from './types';

const AUTH_ENDPOINT = 'http://20.207.122.201/evaluation-service/auth';
const LOGS_ENDPOINT = 'http://20.207.122.201/evaluation-service/logs';
const NOTIFICATIONS_ENDPOINT = 'http://20.207.122.201/evaluation-service/notifications';

type EnvKey =
  | 'EVALUATION_ACCESS_CODE'
  | 'EVALUATION_CLIENT_ID'
  | 'EVALUATION_CLIENT_SECRET'
  | 'EVALUATION_EMAIL'
  | 'EVALUATION_NAME'
  | 'EVALUATION_ROLL_NO';

const readEnv = (key: EnvKey): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

let tokenCache: { token: string; expiresAt: number } | null = null;

const isValidLevel = (level: string): level is LogLevel =>
  ['debug', 'info', 'warn', 'error', 'fatal'].includes(level);

const isValidStack = (stack: string): stack is LogStack =>
  ['frontend', 'backend'].includes(stack);

const frontendPackages = new Set<FrontendPackage>([
  'api',
  'component',
  'hook',
  'middleware',
  'page',
  'state',
  'style',
  'utils',
]);

const backendPackages = new Set<BackendPackage>([
  'auth',
  'cache',
  'config',
  'controller',
  'cron_job',
  'db',
  'domain',
  'handler',
  'middleware',
  'repository',
  'route',
  'service',
  'utils',
]);

export const validateLogPayload = (payload: LogPayload): void => {
  if (!isValidStack(payload.stack)) {
    throw new Error(`Invalid stack: ${payload.stack}`);
  }

  if (!isValidLevel(payload.level)) {
    throw new Error(`Invalid level: ${payload.level}`);
  }

  if (payload.stack === 'frontend' && !frontendPackages.has(payload.package as FrontendPackage)) {
    throw new Error(`Invalid frontend package: ${payload.package}`);
  }

  if (payload.stack === 'backend' && !backendPackages.has(payload.package as BackendPackage)) {
    throw new Error(`Invalid backend package: ${payload.package}`);
  }

  if (!payload.message.trim()) {
    throw new Error('Message is required');
  }
};

export const getEvaluationAccessToken = async (): Promise<string> => {
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const response = await fetch(AUTH_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: readEnv('EVALUATION_EMAIL'),
      name: readEnv('EVALUATION_NAME'),
      rollNo: readEnv('EVALUATION_ROLL_NO'),
      accessCode: readEnv('EVALUATION_ACCESS_CODE'),
      clientID: readEnv('EVALUATION_CLIENT_ID'),
      clientSecret: readEnv('EVALUATION_CLIENT_SECRET'),
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Auth failed with status ${response.status}`);
  }

  const data = (await response.json()) as { access_token: string; expires_in?: number };
  const ttlMs = typeof data.expires_in === 'number' ? Math.max(data.expires_in * 1000 - 60_000, 60_000) : 10 * 60_000;

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + ttlMs,
  };

  return data.access_token;
};

export const sendEvaluationLog = async (payload: LogPayload): Promise<unknown> => {
  validateLogPayload(payload);

  const token = await getEvaluationAccessToken();
  const response = await fetch(LOGS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Log API failed with status ${response.status}`);
  }

  return response.json();
};

export interface NotificationQuery {
  limit?: string | null;
  page?: string | null;
  notification_type?: string | null;
}

export const fetchEvaluationNotifications = async (query: NotificationQuery): Promise<unknown> => {
  const token = await getEvaluationAccessToken();
  const url = new URL(NOTIFICATIONS_ENDPOINT);

  if (query.limit) {
    url.searchParams.set('limit', query.limit);
  }
  if (query.page) {
    url.searchParams.set('page', query.page);
  }
  if (query.notification_type) {
    url.searchParams.set('notification_type', query.notification_type);
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Notifications API failed with status ${response.status}`);
  }

  return response.json();
};
