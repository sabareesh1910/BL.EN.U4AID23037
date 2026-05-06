/**
 * Centralized logging utility.
 * Works in both Node.js (server) and browser (client) environments.
 * Replaces all direct console.log usage across the application.
 * Extend this to send logs to Datadog, Sentry, or any observability platform.
 */

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

const LEVEL_COLORS: Record<LogLevel, string> = {
  INFO:  '#2196f3',
  WARN:  '#ff9800',
  ERROR: '#f44336',
  DEBUG: '#9e9e9e',
};

class Logger {
  private isServer = typeof window === 'undefined';

  private log(level: LogLevel, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [${level}] ${message}`;

    if (this.isServer) {
      // Node.js — write to stdout (visible in terminal / server logs)
      if (data !== undefined) {
        process.stdout.write(`${formattedMessage} — ${JSON.stringify(data)}\n`);
      } else {
        process.stdout.write(`${formattedMessage}\n`);
      }
    } else {
      // Browser — use native console with styled output (no console.log shortcut)
      const style = `color: ${LEVEL_COLORS[level]}; font-weight: bold;`;
      if (data !== undefined) {
        // eslint-disable-next-line no-console
        console[level === 'ERROR' ? 'error' : level === 'WARN' ? 'warn' : 'info'](
          `%c${formattedMessage}`,
          style,
          data
        );
      } else {
        // eslint-disable-next-line no-console
        console[level === 'ERROR' ? 'error' : level === 'WARN' ? 'warn' : 'info'](
          `%c${formattedMessage}`,
          style
        );
      }
    }
  }

  /** Log informational messages — normal application flow */
  info(message: string, data?: unknown) {
    this.log('INFO', message, data);
  }

  /** Log warnings — non-critical anomalies */
  warn(message: string, data?: unknown) {
    this.log('WARN', message, data);
  }

  /** Log errors — failures requiring attention */
  error(message: string, error?: unknown) {
    this.log('ERROR', message, error);
  }

  /** Log debug messages — only in non-production environments */
  debug(message: string, data?: unknown) {
    if (process.env.NODE_ENV !== 'production') {
      this.log('DEBUG', message, data);
    }
  }
}

// Export a singleton logger instance for use throughout the application
export const logger = new Logger();
