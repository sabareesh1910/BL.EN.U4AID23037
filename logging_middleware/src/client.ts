import type { FrontendPackage, LogLevel, LogPayload, LogStack } from './types';

const LOG_API_PATH = '/api/logs';

const buildMessage = (message: string, data?: unknown): string => {
  if (data === undefined) {
    return message;
  }

  try {
    return `${message} | ${JSON.stringify(data)}`;
  } catch {
    return `${message} | [unserializable-data]`;
  }
};

export async function Log(
  stack: LogStack,
  level: LogLevel,
  packageName: FrontendPackage,
  message: string
): Promise<void> {
  const payload: LogPayload = { stack, level, package: packageName, message };

  try {
    await fetch(LOG_API_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Intentionally swallow logging failures to avoid breaking the UI.
  }
}

export const createClientLogger = (packageName: FrontendPackage, stack: LogStack = 'frontend') => ({
  debug: (message: string, data?: unknown) => Log(stack, 'debug', packageName, buildMessage(message, data)),
  info: (message: string, data?: unknown) => Log(stack, 'info', packageName, buildMessage(message, data)),
  warn: (message: string, data?: unknown) => Log(stack, 'warn', packageName, buildMessage(message, data)),
  error: (message: string, data?: unknown) => Log(stack, 'error', packageName, buildMessage(message, data)),
  fatal: (message: string, data?: unknown) => Log(stack, 'fatal', packageName, buildMessage(message, data)),
});
