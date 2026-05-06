export type LogStack = 'frontend' | 'backend';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export type FrontendPackage =
  | 'api'
  | 'component'
  | 'hook'
  | 'middleware'
  | 'page'
  | 'state'
  | 'style'
  | 'utils';

export type BackendPackage =
  | 'auth'
  | 'cache'
  | 'config'
  | 'controller'
  | 'cron_job'
  | 'db'
  | 'domain'
  | 'handler'
  | 'middleware'
  | 'repository'
  | 'route'
  | 'service'
  | 'utils';

export type LogPackage = FrontendPackage | BackendPackage;

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
}
