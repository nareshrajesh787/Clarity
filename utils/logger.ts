/**
 * Centralized logging utility
 * In production, you might want to integrate with a logging service
 */

const isDevelopment = __DEV__;

class Logger {
  private static formatMessage(level: string, message: string, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level}] ${message}`;
  }

  static log(message: string, ...args: any[]): void {
    if (isDevelopment) {
      console.log(this.formatMessage('LOG', message), ...args);
    }
  }

  static error(message: string, error?: any): void {
    // Always log errors, even in production
    console.error(this.formatMessage('ERROR', message), error || '');
  }

  static warn(message: string, ...args: any[]): void {
    if (isDevelopment) {
      console.warn(this.formatMessage('WARN', message), ...args);
    }
  }

  static debug(message: string, ...args: any[]): void {
    // Only log in development
    if (isDevelopment) {
      console.log(this.formatMessage('DEBUG', message), ...args);
    }
  }
}

export default Logger;

