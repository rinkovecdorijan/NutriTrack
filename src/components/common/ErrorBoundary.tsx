import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, MessageCircle } from 'lucide-react';
import { errorHandler, ErrorType, ErrorSeverity } from '../../utils/errorHandler';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'component' | 'critical';
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId?: string;
  retryCount: number;
}

class ErrorBoundary extends Component<Props, State> {
  private retryTimer?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      retryCount: 0
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError, level = 'component' } = this.props;
    
    // Create enhanced error with React-specific context
    const appError = errorHandler.createError(
      error.message,
      ErrorType.SYSTEM,
      level === 'critical' ? ErrorSeverity.CRITICAL : 
      level === 'page' ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
      {
        context: {
          componentStack: errorInfo.componentStack,
          errorBoundaryLevel: level,
          errorId: this.state.errorId,
          retryCount: this.state.retryCount
        },
        stack: error.stack,
        recoverable: level !== 'critical'
      }
    );

    // Handle the error through our centralized system
    errorHandler.handleError(appError);

    // Call custom error handler if provided
    if (onError) {
      onError(error, errorInfo);
    }

    // Auto-retry for component-level errors (not critical ones)
    if (level === 'component' && this.state.retryCount < 2) {
      this.scheduleRetry();
    }
  }

  private scheduleRetry = () => {
    this.retryTimer = setTimeout(() => {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        retryCount: prevState.retryCount + 1
      }));
    }, 3000);
  };

  private handleRetry = () => {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
    
    this.setState(prevState => ({
      hasError: false,
      error: undefined,
      retryCount: prevState.retryCount + 1
    }));
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleReportIssue = () => {
    const { error, errorId } = this.state;
    
    errorHandler.reportUserFeedback({
      type: 'bug',
      message: `Error boundary triggered: ${error?.message || 'Unknown error'}`,
      severity: ErrorSeverity.HIGH,
      context: {
        errorId,
        componentStack: true,
        userReported: true
      }
    });
  };

  componentWillUnmount() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
  }

  render() {
    const { hasError, error, errorId, retryCount } = this.state;
    const { children, fallback, level = 'component' } = this.props;

    if (!hasError) {
      return children;
    }

    // Use custom fallback if provided
    if (fallback) {
      return fallback;
    }

    // Render error UI based on level
    return this.renderErrorUI(level, error, errorId, retryCount);
  }

  private renderErrorUI(level: string, error?: Error, errorId?: string, retryCount?: number) {
    const canRetry = level === 'component' && (retryCount || 0) < 3;
    const showDetails = import.meta.env.DEV || level === 'critical';

    if (level === 'critical') {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full">
            <div className="card p-8 text-center animate-fade-in">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Something went wrong
              </h1>
              
              <p className="text-gray-600 mb-6">
                We're sorry, but something unexpected happened. Our team has been notified and is working on a fix.
              </p>

              {showDetails && error && (
                <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                  <p className="text-sm font-medium text-gray-900 mb-2">Error Details:</p>
                  <p className="text-xs text-gray-600 font-mono break-all">{error.message}</p>
                  {errorId && (
                    <p className="text-xs text-gray-500 mt-2">ID: {errorId}</p>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <button
                  onClick={() => window.location.reload()}
                  className="btn btn-primary w-full flex items-center justify-center"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reload Page
                </button>
                
                <button
                  onClick={this.handleGoHome}
                  className="btn btn-secondary w-full flex items-center justify-center"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Go to Home
                </button>

                <button
                  onClick={this.handleReportIssue}
                  className="btn btn-ghost w-full flex items-center justify-center text-sm"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Report Issue
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (level === 'page') {
      return (
        <div className="min-h-96 flex items-center justify-center px-4">
          <div className="max-w-sm w-full">
            <div className="card p-6 text-center animate-fade-in">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Page Error
              </h2>
              
              <p className="text-gray-600 mb-4 text-sm">
                This page encountered an error. You can try refreshing or go back to continue.
              </p>

              <div className="space-y-2">
                <button
                  onClick={this.handleRetry}
                  className="btn btn-primary w-full text-sm"
                  disabled={!canRetry}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {canRetry ? 'Try Again' : 'Too Many Retries'}
                </button>
                
                <button
                  onClick={() => window.history.back()}
                  className="btn btn-secondary w-full text-sm"
                >
                  Go Back
                </button>
              </div>

              {showDetails && error && (
                <details className="mt-4 text-left">
                  <summary className="text-xs text-gray-500 cursor-pointer">
                    Error Details
                  </summary>
                  <pre className="text-xs text-gray-600 bg-gray-100 rounded p-2 mt-2 overflow-auto">
                    {error.message}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Component level error
    return (
      <div className="card p-4 bg-yellow-50 border-yellow-200 animate-fade-in">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-yellow-800">
              Component Error
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              This section couldn't load properly.
            </p>
          </div>
          
          {canRetry && (
            <button
              onClick={this.handleRetry}
              className="btn btn-warning text-xs ml-3 flex-shrink-0"
              disabled={!canRetry}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Retry
            </button>
          )}
        </div>

        {showDetails && error && (
          <details className="mt-3">
            <summary className="text-xs text-yellow-600 cursor-pointer">
              Details
            </summary>
            <pre className="text-xs text-yellow-700 mt-1 overflow-auto">
              {error.message}
            </pre>
          </details>
        )}
      </div>
    );
  }
}

// Higher-order component for easy wrapping
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    level?: Props['level'];
    fallback?: ReactNode;
    onError?: Props['onError'];
  }
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...options}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}

// Specialized error boundaries for different use cases
export const CriticalErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary level="critical">
    {children}
  </ErrorBoundary>
);

export const PageErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary level="page">
    {children}
  </ErrorBoundary>
);

export const ComponentErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary level="component">
    {children}
  </ErrorBoundary>
);

export default ErrorBoundary;