/**
 * @fileoverview Logger singleton for AeroShield AI.
 * Centralizes all console output. In production, suppresses debug logs.
 * Prevents raw console.log usage scattered throughout the codebase.
 */

/** Log levels for severity classification */
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** Logger singleton class */
class Logger {
  private readonly isDev: boolean;

  constructor() {
    this.isDev = import.meta.env.DEV === true;
  }

  /** Log a debug message (development only) */
  debug(message: string, ...args: unknown[]): void {
    if (this.isDev) {
      // eslint-disable-next-line no-console
      console.debug(`[AeroShield DEBUG] ${message}`, ...args);
    }
  }

  /** Log an informational message */
  info(message: string, ...args: unknown[]): void {
    if (this.isDev) {
      // eslint-disable-next-line no-console
      console.info(`[AeroShield INFO] ${message}`, ...args);
    }
  }

  /** Log a warning */
  warn(message: string, ...args: unknown[]): void {
    // eslint-disable-next-line no-console
    console.warn(`[AeroShield WARN] ${message}`, ...args);
  }

  /** Log an error — always shown regardless of environment */
  error(message: string, ...args: unknown[]): void {
    // eslint-disable-next-line no-console
    console.error(`[AeroShield ERROR] ${message}`, ...args);
  }

  /** Returns the current log level label for display */
  levelLabel(level: LogLevel): string {
    return level.toUpperCase();
  }
}

/** Exported singleton logger instance */
export const logger = new Logger();
