import { Request } from 'express';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  [key: string]: any;
}

class Logger {
  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = this.formatTimestamp();
    const contextStr = context ? JSON.stringify(context) : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${contextStr}`;
  }

  info(message: string, context?: LogContext): void {
    console.log(this.formatMessage('info', message, context));
  }

  warn(message: string, context?: LogContext): void {
    console.warn(this.formatMessage('warn', message, context));
  }

  error(message: string, error?: Error, context?: LogContext): void {
    const errorContext = {
      ...context,
      ...(error && {
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name
        }
      })
    };
    console.error(this.formatMessage('error', message, errorContext));
  }

  debug(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(this.formatMessage('debug', message, context));
    }
  }

  // Log HTTP requests
  logRequest(req: Request, statusCode: number, responseTime: number): void {
    const context = {
      method: req.method,
      url: req.url,
      statusCode,
      responseTime: `${responseTime}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      ...(req.body && Object.keys(req.body).length > 0 && { body: req.body })
    };
    
    const level = statusCode >= 400 ? 'error' : 'info';
    const message = `${req.method} ${req.url} ${statusCode}`;
    
    if (level === 'error') {
      this.error(message, undefined, context);
    } else {
      this.info(message, context);
    }
  }

  // Log Twilio webhook events
  logWebhook(webhookType: string, data: any): void {
    this.info(`Twilio webhook received: ${webhookType}`, { webhookType, data });
  }
}

export const logger = new Logger();