/**
 * CampusEnroll - Structured Logger
 * Logs to console with JSON format (never logs passwords)
 */

import { LogLevel, LogEntry } from '../types';

class Logger {
  private static instance: Logger;

  private constructor() {}

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Log entry with structured JSON
   * Never logs password, password_hash, or token
   */
  private log(level: LogLevel, event: string, extra?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      event,
      ...(extra || {}),
    };

    // Remove sensitive fields
    const sanitized = this.sanitize(entry);

    const prefix = `[${level.toUpperCase()}]`;
    console.log(`${prefix} ${JSON.stringify(sanitized)}`);
  }

  /**
   * Remove sensitive data from log entry
   */
  private sanitize(
    entry: Record<string, unknown>
  ): Record<string, unknown> {
    const sensitiveFields = [
      'password',
      'password_hash',
      'token',
      'secret',
      'apiKey',
      'authorization',
    ];

    const sanitized: Record<string, unknown> = { ...entry };

    Object.keys(sanitized).forEach((key) => {
      if (sensitiveFields.includes(key.toLowerCase())) {
        sanitized[key] = '[REDACTED]';
      }
    });

    return sanitized;
  }

  info(event: string, extra?: Record<string, unknown>): void {
    this.log('info', event, extra);
  }

  warn(event: string, extra?: Record<string, unknown>): void {
    this.log('warn', event, extra);
  }

  error(event: string, extra?: Record<string, unknown>): void {
    this.log('error', event, extra);
  }

  debug(event: string, extra?: Record<string, unknown>): void {
    this.log('debug', event, extra);
  }
}

export const logger = Logger.getInstance();
