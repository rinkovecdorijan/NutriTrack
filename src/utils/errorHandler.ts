// Comprehensive Error Handling System for NutriTrack
// Provides centralized error logging, user-friendly messages, and analytics

import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';

// Error types for classification
export enum ErrorType {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  VALIDATION = 'VALIDATION',
  NETWORK = 'NETWORK',
  DATABASE = 'DATABASE',
  AI_SERVICE = 'AI_SERVICE',
  USER_INPUT = 'USER_INPUT',
  SYSTEM = 'SYSTEM',
  UNKNOWN = 'UNKNOWN'
}

// Severity levels
export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Enhanced error interface
export interface AppError extends Error {
  type: ErrorType;
  severity: ErrorSeverity;
  code?: string;
  context?: Record<string, any>;
  userId?: string;
  timestamp: Date;
  userAgent?: string;
  url?: string;
  action?: string;
  recoverable?: boolean;
}

// User-friendly error messages
const ERROR_MESSAGES = {
  [ErrorType.AUTHENTICATION]: {
    default: 'Please sign in to continue',
    expired: 'Your session has expired. Please sign in again',
    invalid: 'Invalid credentials. Please check your email and password'
  },
  [ErrorType.AUTHORIZATION]: {
    default: 'You don\'t have permission to perform this action',
    subscription: 'This feature requires a premium subscription'
  },
  [ErrorType.VALIDATION]: {
    default: 'Please check your input and try again',
    required: 'This field is required',
    format: 'Please enter a valid format'
  },
  [ErrorType.NETWORK]: {
    default: 'Connection problem. Please check your internet and try again',
    timeout: 'Request timed out. Please try again',
    offline: 'You appear to be offline. Please check your connection'
  },
  [ErrorType.DATABASE]: {
    default: 'Data error. Please try again in a moment',
    conflict: 'This data conflicts with existing information',
    notFound: 'The requested information was not found'
  },
  [ErrorType.AI_SERVICE]: {
    default: 'AI service temporarily unavailable. Please try again',
    rateLimit: 'Too many requests. Please wait a moment before trying again',
    quota: 'Daily AI limit reached. Try again tomorrow or upgrade your plan'
  },
  [ErrorType.USER_INPUT]: {
    default: 'Please check your input',
    invalid: 'Invalid input provided'
  },
  [ErrorType.SYSTEM]: {
    default: 'System error. Our team has been notified',
    maintenance: 'System is under maintenance. Please try again later'
  },
  [ErrorType.UNKNOWN]: {
    default: 'Something went wrong. Please try again'
  }
};

// Logger interface
interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  error?: AppError;
  context?: Record<string, any>;
  timestamp: Date;
  userId?: string;
  sessionId?: string;
  action?: string;
  performance?: {
    duration?: number;
    memory?: number;
  };
}

class ErrorHandler {
  private static instance: ErrorHandler;
  private sessionId: string;
  private userId?: string;
  private logBuffer: LogEntry[] = [];
  private isOnline: boolean = navigator.onLine;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.setupGlobalErrorHandlers();
    this.setupNetworkListeners();
    
    // Flush logs periodically
    setInterval(() => this.flushLogs(), 30000); // Every 30 seconds
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // Set current user context
  setUser(userId: string) {
    this.userId = userId;
  }

  // Create enhanced error
  createError(
    message: string,
    type: ErrorType = ErrorType.UNKNOWN,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    options: Partial<AppError> = {}
  ): AppError {
    const error = new Error(message) as AppError;
    error.type = type;
    error.severity = severity;
    error.timestamp = new Date();
    error.userId = this.userId;
    error.userAgent = navigator.userAgent;
    error.url = window.location.href;
    error.recoverable = options.recoverable ?? true;
    
    Object.assign(error, options);
    
    return error;
  }

  // Handle and report errors
  async handleError(error: Error | AppError, context?: Record<string, any>): Promise<void> {
    const appError = this.normalizeError(error, context);
    
    // Log locally
    this.log('error', appError.message, appError, context);
    
    // Show user-friendly message
    this.showUserMessage(appError);
    
    // Report critical errors immediately
    if (appError.severity === ErrorSeverity.CRITICAL) {
      await this.reportError(appError);
    }
  }

  // Handle async operations with automatic error handling
  async handleAsync<T>(
    operation: () => Promise<T>,
    errorContext?: {
      type?: ErrorType;
      action?: string;
      context?: Record<string, any>;
      silent?: boolean;
    }
  ): Promise<T | null> {
    const startTime = performance.now();
    
    try {
      this.log('debug', `Starting operation: ${errorContext?.action || 'unknown'}`);
      
      const result = await operation();
      
      const duration = performance.now() - startTime;
      this.log('info', `Operation completed: ${errorContext?.action || 'unknown'}`, undefined, {
        duration,
        ...errorContext?.context
      });
      
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      const appError = this.createError(
        error instanceof Error ? error.message : 'Unknown error',
        errorContext?.type || ErrorType.UNKNOWN,
        ErrorSeverity.MEDIUM,
        {
          action: errorContext?.action,
          context: { ...errorContext?.context, duration }
        }
      );
      
      if (!errorContext?.silent) {
        await this.handleError(appError, errorContext?.context);
      } else {
        this.log('error', appError.message, appError, errorContext?.context);
      }
      
      return null;
    }
  }

  // Logging methods
  log(level: LogEntry['level'], message: string, error?: AppError, context?: Record<string, any>) {
    const logEntry: LogEntry = {
      level,
      message,
      error,
      context,
      timestamp: new Date(),
      userId: this.userId,
      sessionId: this.sessionId,
      action: error?.action
    };

    // Add performance data if available
    if (context?.duration) {
      logEntry.performance = {
        duration: context.duration,
        memory: (performance as any).memory?.usedJSHeapSize
      };
    }

    // Console logging in development
    if (import.meta.env.DEV) {
      console[level === 'debug' ? 'log' : level](`[${level.toUpperCase()}]`, message, error, context);
    }

    // Buffer for remote logging
    this.logBuffer.push(logEntry);

    // Flush buffer if it gets too large or for critical errors
    if (this.logBuffer.length > 50 || error?.severity === ErrorSeverity.CRITICAL) {
      this.flushLogs();
    }
  }

  info(message: string, context?: Record<string, any>) {
    this.log('info', message, undefined, context);
  }

  warn(message: string, context?: Record<string, any>) {
    this.log('warn', message, undefined, context);
  }

  debug(message: string, context?: Record<string, any>) {
    this.log('debug', message, undefined, context);
  }

  // Performance monitoring
  async measurePerformance<T>(
    operation: () => Promise<T> | T,
    name: string,
    context?: Record<string, any>
  ): Promise<T> {
    const startTime = performance.now();
    const startMemory = (performance as any).memory?.usedJSHeapSize;

    try {
      const result = await operation();
      const duration = performance.now() - startTime;
      const endMemory = (performance as any).memory?.usedJSHeapSize;
      
      this.log('info', `Performance: ${name}`, undefined, {
        duration,
        memoryDelta: endMemory - startMemory,
        ...context
      });

      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      throw this.createError(
        error instanceof Error ? error.message : 'Performance measurement failed',
        ErrorType.SYSTEM,
        ErrorSeverity.LOW,
        { action: name, context: { duration, ...context } }
      );
    }
  }

  // User feedback collection
  async reportUserFeedback(feedback: {
    type: 'bug' | 'feature' | 'improvement';
    message: string;
    severity?: ErrorSeverity;
    context?: Record<string, any>;
  }) {
    const logEntry: LogEntry = {
      level: 'info',
      message: `User feedback: ${feedback.message}`,
      timestamp: new Date(),
      userId: this.userId,
      sessionId: this.sessionId,
      context: {
        feedbackType: feedback.type,
        severity: feedback.severity || ErrorSeverity.LOW,
        ...feedback.context
      }
    };

    this.logBuffer.push(logEntry);
    await this.flushLogs();
    
    toast.success('Thank you for your feedback!');
  }

  // Private methods
  private normalizeError(error: Error | AppError, context?: Record<string, any>): AppError {
    if (this.isAppError(error)) {
      if (context) {
        error.context = { ...error.context, ...context };
      }
      return error;
    }

    // Convert standard errors to AppError
    let type = ErrorType.UNKNOWN;
    let severity = ErrorSeverity.MEDIUM;

    // Classify common errors
    if (error.message.includes('fetch')) {
      type = ErrorType.NETWORK;
    } else if (error.message.includes('auth')) {
      type = ErrorType.AUTHENTICATION;
    } else if (error.message.includes('permission')) {
      type = ErrorType.AUTHORIZATION;
    } else if (error.message.includes('validation')) {
      type = ErrorType.VALIDATION;
    }

    return this.createError(error.message, type, severity, {
      context,
      stack: error.stack
    });
  }

  private isAppError(error: Error): error is AppError {
    return 'type' in error && 'severity' in error;
  }

  private showUserMessage(error: AppError) {
    const messages = ERROR_MESSAGES[error.type] || ERROR_MESSAGES[ErrorType.UNKNOWN];
    const message = messages[error.code as keyof typeof messages] || messages.default;

    switch (error.severity) {
      case ErrorSeverity.CRITICAL:
        toast.error(message, { duration: 8000 });
        break;
      case ErrorSeverity.HIGH:
        toast.error(message, { duration: 6000 });
        break;
      case ErrorSeverity.MEDIUM:
        toast.error(message, { duration: 4000 });
        break;
      case ErrorSeverity.LOW:
        toast(message, { icon: '⚠️', duration: 3000 });
        break;
    }
  }

  private async reportError(error: AppError): Promise<void> {
    if (!this.isOnline) return;

    try {
      await supabase.from('user_activity_log').insert({
        user_id: this.userId,
        activity_type: 'error',
        action: 'error_occurred',
        details: {
          message: error.message,
          type: error.type,
          severity: error.severity,
          code: error.code,
          context: error.context,
          stack: error.stack,
          url: error.url,
          userAgent: error.userAgent,
          recoverable: error.recoverable
        },
        session_id: this.sessionId
      });
    } catch (reportError) {
      console.error('Failed to report error:', reportError);
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0 || !this.isOnline) return;

    const logsToFlush = [...this.logBuffer];
    this.logBuffer = [];

    try {
      // Group logs by level for efficient insertion
      const activities = logsToFlush.map(log => ({
        user_id: log.userId,
        activity_type: 'system_log',
        action: log.level,
        details: {
          message: log.message,
          context: log.context,
          error: log.error ? {
            type: log.error.type,
            severity: log.error.severity,
            code: log.error.code,
            recoverable: log.error.recoverable
          } : undefined,
          performance: log.performance
        },
        session_id: log.sessionId
      }));

      if (activities.length > 0) {
        await supabase.from('user_activity_log').insert(activities);
      }
    } catch (error) {
      console.error('Failed to flush logs:', error);
      // Re-add logs to buffer if online but failed to send
      this.logBuffer.unshift(...logsToFlush);
    }
  }

  private setupGlobalErrorHandlers() {
    // Unhandled errors
    window.addEventListener('error', (event) => {
      const error = this.createError(
        event.message,
        ErrorType.SYSTEM,
        ErrorSeverity.HIGH,
        {
          context: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno
          },
          stack: event.error?.stack
        }
      );
      this.handleError(error);
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const error = this.createError(
        event.reason?.message || 'Unhandled promise rejection',
        ErrorType.SYSTEM,
        ErrorSeverity.HIGH,
        {
          context: { reason: event.reason },
          stack: event.reason?.stack
        }
      );
      this.handleError(error);
    });
  }

  private setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.log('info', 'Network connection restored');
      this.flushLogs(); // Flush any buffered logs
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.log('warn', 'Network connection lost');
    });
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Create singleton instance
export const errorHandler = ErrorHandler.getInstance();

// Convenience functions
export const createError = errorHandler.createError.bind(errorHandler);
export const handleError = errorHandler.handleError.bind(errorHandler);
export const handleAsync = errorHandler.handleAsync.bind(errorHandler);
export const measurePerformance = errorHandler.measurePerformance.bind(errorHandler);
export const reportUserFeedback = errorHandler.reportUserFeedback.bind(errorHandler);

// Logger exports
export const logger = {
  info: errorHandler.info.bind(errorHandler),
  warn: errorHandler.warn.bind(errorHandler),
  debug: errorHandler.debug.bind(errorHandler),
  error: (message: string, error?: Error, context?: Record<string, any>) => {
    if (error) {
      errorHandler.handleError(error, context);
    } else {
      errorHandler.log('error', message, undefined, context);
    }
  }
};

// React Hook for error boundary
export const useErrorHandler = () => {
  return {
    handleError: errorHandler.handleError.bind(errorHandler),
    handleAsync: errorHandler.handleAsync.bind(errorHandler),
    createError: errorHandler.createError.bind(errorHandler),
    measurePerformance: errorHandler.measurePerformance.bind(errorHandler),
    reportFeedback: errorHandler.reportUserFeedback.bind(errorHandler),
    logger
  };
};