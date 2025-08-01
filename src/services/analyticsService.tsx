// Analytics and User Behavior Tracking Service
// Provides insights into user behavior, feature usage, and performance metrics

import React from 'react';
import { supabase } from '../lib/supabase';
import { errorHandler, logger } from '../utils/errorHandler';

// Event types for analytics
export enum AnalyticsEvent {
  // User lifecycle
  USER_REGISTERED = 'user_registered',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  ONBOARDING_STARTED = 'onboarding_started',
  ONBOARDING_COMPLETED = 'onboarding_completed',
  ONBOARDING_ABANDONED = 'onboarding_abandoned',

  // Meal planning
  MEAL_PLAN_CREATED = 'meal_plan_created',
  MEAL_PLAN_GENERATED = 'meal_plan_generated',
  MEAL_PLAN_VIEWED = 'meal_plan_viewed',
  MEAL_PLAN_MODIFIED = 'meal_plan_modified',
  MEAL_PLAN_COMPLETED = 'meal_plan_completed',
  MEAL_PLAN_ABANDONED = 'meal_plan_abandoned',

  // Meal interactions
  MEAL_COMPLETED = 'meal_completed',
  MEAL_SKIPPED = 'meal_skipped',
  MEAL_SUBSTITUTED = 'meal_substituted',
  MEAL_RATED = 'meal_rated',
  RECIPE_VIEWED = 'recipe_viewed',
  RECIPE_SAVED = 'recipe_saved',
  RECIPE_SHARED = 'recipe_shared',

  // AI interactions
  AI_MEAL_GENERATED = 'ai_meal_generated',
  AI_RECIPE_GENERATED = 'ai_recipe_generated',
  AI_RECOMMENDATION_ACCEPTED = 'ai_recommendation_accepted',
  AI_RECOMMENDATION_REJECTED = 'ai_recommendation_rejected',
  AI_FEEDBACK_PROVIDED = 'ai_feedback_provided',

  // Shopping
  SHOPPING_LIST_CREATED = 'shopping_list_created',
  SHOPPING_LIST_COMPLETED = 'shopping_list_completed',
  SHOPPING_ITEM_CHECKED = 'shopping_item_checked',

  // Features usage
  FEATURE_ACCESSED = 'feature_accessed',
  SEARCH_PERFORMED = 'search_performed',
  FILTER_APPLIED = 'filter_applied',
  EXPORT_PERFORMED = 'export_performed',

  // Performance
  PAGE_LOAD = 'page_load',
  API_CALL = 'api_call',
  ERROR_OCCURRED = 'error_occurred',

  // Engagement
  SESSION_STARTED = 'session_started',
  SESSION_ENDED = 'session_ended',
  FEEDBACK_SUBMITTED = 'feedback_submitted',
  HELP_ACCESSED = 'help_accessed'
}

// Event properties interface
interface EventProperties {
  // Common properties
  timestamp?: Date;
  sessionId?: string;
  userId?: string;
  userAgent?: string;
  url?: string;
  referrer?: string;

  // Feature-specific properties
  feature?: string;
  action?: string;
  value?: number;
  category?: string;
  duration?: number;
  success?: boolean;
  
  // Custom properties
  [key: string]: any;
}

// User properties for segmentation
interface UserProperties {
  age?: number;
  gender?: string;
  activityLevel?: string;
  healthGoal?: string;
  dietaryRestrictions?: string[];
  subscriptionTier?: string;
  signupDate?: Date;
  lastActive?: Date;
  totalMealsCompleted?: number;
  totalMealPlansCreated?: number;
  averageAdherenceScore?: number;
  preferredMealTypes?: string[];
  aiUsageLevel?: 'low' | 'medium' | 'high';
}

// Performance metrics
interface PerformanceMetrics {
  pageLoadTime?: number;
  apiResponseTime?: number;
  renderTime?: number;
  memoryUsage?: number;
  bundleSize?: number;
  errorRate?: number;
  crashRate?: number;
}

class AnalyticsService {
  private static instance: AnalyticsService;
  private userId?: string;
  private sessionId: string;
  private sessionStartTime: Date;
  private eventQueue: Array<{ event: AnalyticsEvent; properties: EventProperties }> = [];
  private userProperties: UserProperties = {};
  private isEnabled: boolean = true;
  private flushTimer?: NodeJS.Timeout;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = new Date();
    this.setupPerformanceTracking();
    this.setupSessionTracking();
    this.startFlushTimer();
  }

  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  // Initialize with user context
  identify(userId: string, properties?: UserProperties) {
    this.userId = userId;
    if (properties) {
      this.userProperties = { ...this.userProperties, ...properties };
    }
    
    this.track(AnalyticsEvent.SESSION_STARTED, {
      sessionDuration: 0,
      isNewSession: true
    });

    logger.info('Analytics user identified', { userId, properties });
  }

  // Track events
  track(event: AnalyticsEvent, properties: EventProperties = {}) {
    if (!this.isEnabled) return;

    const eventData: EventProperties = {
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId: this.userId,
      userAgent: navigator.userAgent,
      url: window.location.href,
      referrer: document.referrer,
      ...properties
    };

    // Add session duration for relevant events
    if (this.shouldIncludeSessionDuration(event)) {
      eventData.sessionDuration = Date.now() - this.sessionStartTime.getTime();
    }

    // Queue the event
    this.eventQueue.push({ event, properties: eventData });

    // Immediate flush for critical events
    if (this.isCriticalEvent(event)) {
      this.flush();
    }

    logger.debug('Analytics event tracked', { event, properties: eventData });
  }

  // Track page views
  page(pageName: string, properties: EventProperties = {}) {
    const startTime = performance.now();
    
    this.track(AnalyticsEvent.PAGE_LOAD, {
      page: pageName,
      loadTime: performance.timing ? 
        performance.timing.loadEventEnd - performance.timing.navigationStart : 
        undefined,
      ...properties
    });

    // Track page performance
    setTimeout(() => {
      const loadTime = performance.now() - startTime;
      this.trackPerformance('page_load', loadTime, { page: pageName });
    }, 0);
  }

  // Track API calls
  trackApiCall(
    endpoint: string,
    method: string,
    duration: number,
    success: boolean,
    statusCode?: number,
    errorMessage?: string
  ) {
    this.track(AnalyticsEvent.API_CALL, {
      endpoint,
      method,
      duration,
      success,
      statusCode,
      errorMessage,
      category: 'api'
    });
  }

  // Track feature usage
  trackFeature(featureName: string, action: string, properties: EventProperties = {}) {
    this.track(AnalyticsEvent.FEATURE_ACCESSED, {
      feature: featureName,
      action,
      ...properties
    });
  }

  // Track user engagement
  trackEngagement(
    type: 'click' | 'scroll' | 'focus' | 'blur' | 'resize',
    element?: string,
    value?: number
  ) {
    // Throttle engagement events to avoid spam
    if (Math.random() > 0.1) return; // Sample 10% of engagement events

    this.track(AnalyticsEvent.FEATURE_ACCESSED, {
      category: 'engagement',
      action: type,
      element,
      value
    });
  }

  // Track search behavior
  trackSearch(query: string, results: number, filters?: Record<string, any>) {
    this.track(AnalyticsEvent.SEARCH_PERFORMED, {
      query,
      resultsCount: results,
      filters,
      queryLength: query.length,
      hasFilters: Boolean(filters && Object.keys(filters).length > 0)
    });
  }

  // Track AI interactions
  trackAIInteraction(
    type: 'generation' | 'recommendation' | 'feedback',
    success: boolean,
    duration?: number,
    tokens?: number,
    model?: string
  ) {
    const eventMap = {
      generation: AnalyticsEvent.AI_MEAL_GENERATED,
      recommendation: success ? 
        AnalyticsEvent.AI_RECOMMENDATION_ACCEPTED : 
        AnalyticsEvent.AI_RECOMMENDATION_REJECTED,
      feedback: AnalyticsEvent.AI_FEEDBACK_PROVIDED
    };

    this.track(eventMap[type], {
      success,
      duration,
      tokens,
      model,
      category: 'ai'
    });
  }

  // Track performance metrics
  trackPerformance(metric: string, value: number, context?: Record<string, any>) {
    this.track(AnalyticsEvent.API_CALL, {
      category: 'performance',
      metric,
      value,
      ...context
    });
  }

  // Track errors
  trackError(error: Error, context?: Record<string, any>) {
    this.track(AnalyticsEvent.ERROR_OCCURRED, {
      errorMessage: error.message,
      errorStack: error.stack,
      category: 'error',
      ...context
    });
  }

  // Update user properties
  setUserProperties(properties: UserProperties) {
    this.userProperties = { ...this.userProperties, ...properties };
  }

  // Get analytics summary
  getAnalyticsSummary(): {
    sessionId: string;
    sessionDuration: number;
    eventsTracked: number;
    userId?: string;
  } {
    return {
      sessionId: this.sessionId,
      sessionDuration: Date.now() - this.sessionStartTime.getTime(),
      eventsTracked: this.eventQueue.length,
      userId: this.userId
    };
  }

  // Enable/disable analytics
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    logger.info('Analytics enabled changed', { enabled });
  }

  // Flush events to database
  async flush(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    // Skip analytics in production if table doesn't exist
    if (process.env.NODE_ENV === 'production') {
      logger.debug('Analytics disabled in production due to missing table')
      this.eventQueue = [] // Clear queue
      return
    }

    const eventsToFlush = [...this.eventQueue];
    this.eventQueue = [];

    try {
      const activities = eventsToFlush.map(({ event, properties }) => ({
        user_id: this.userId,
        activity_type: 'analytics',
        action: event,
        details: {
          properties,
          userProperties: this.userProperties,
          sessionId: this.sessionId
        },
        session_id: this.sessionId
      }));

      await supabase.from('user_activity_log').insert(activities);
      
      logger.debug('Analytics events flushed', { count: eventsToFlush.length });
    } catch (error) {
      logger.warn('Failed to flush analytics events', { error, count: eventsToFlush.length });
      // Don't re-queue in production to avoid endless retries
      if (process.env.NODE_ENV !== 'production') {
        this.eventQueue.unshift(...eventsToFlush);
      }
    }
  }

  // Private methods
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private shouldIncludeSessionDuration(event: AnalyticsEvent): boolean {
    return [
      AnalyticsEvent.SESSION_ENDED,
      AnalyticsEvent.MEAL_PLAN_COMPLETED,
      AnalyticsEvent.ONBOARDING_COMPLETED,
      AnalyticsEvent.ONBOARDING_ABANDONED
    ].includes(event);
  }

  private isCriticalEvent(event: AnalyticsEvent): boolean {
    return [
      AnalyticsEvent.ERROR_OCCURRED,
      AnalyticsEvent.USER_REGISTERED,
      AnalyticsEvent.ONBOARDING_COMPLETED,
      AnalyticsEvent.SESSION_ENDED
    ].includes(event);
  }

  private setupPerformanceTracking() {
    // Track page performance
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.timing;
        if (perfData) {
          this.trackPerformance('page_load_complete', 
            perfData.loadEventEnd - perfData.navigationStart, {
            domReady: perfData.domContentLoadedEventEnd - perfData.navigationStart,
            firstPaint: perfData.responseEnd - perfData.requestStart
          });
        }
      }, 0);
    });

    // Track memory usage periodically
    if ((performance as any).memory) {
      setInterval(() => {
        const memory = (performance as any).memory;
        this.trackPerformance('memory_usage', memory.usedJSHeapSize, {
          totalHeapSize: memory.totalJSHeapSize,
          heapSizeLimit: memory.heapSizeLimit
        });
      }, 60000); // Every minute
    }
  }

  private setupSessionTracking() {
    // Track session end on page unload
    window.addEventListener('beforeunload', () => {
      this.track(AnalyticsEvent.SESSION_ENDED, {
        sessionDuration: Date.now() - this.sessionStartTime.getTime()
      });
      
      // Use sendBeacon for reliable event delivery
      if (navigator.sendBeacon && this.eventQueue.length > 0) {
        const data = JSON.stringify(this.eventQueue);
        navigator.sendBeacon('/api/analytics/flush', data);
      }
    });

    // Track visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.track(AnalyticsEvent.SESSION_ENDED, {
          reason: 'tab_hidden',
          sessionDuration: Date.now() - this.sessionStartTime.getTime()
        });
      } else {
        this.track(AnalyticsEvent.SESSION_STARTED, {
          reason: 'tab_visible',
          isReturning: true
        });
      }
    });
  }

  private startFlushTimer() {
    // Flush events every 30 seconds
    this.flushTimer = setInterval(() => {
      this.flush();
    }, 30000);
  }

  // Cleanup
  destroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.flush(); // Final flush
  }
}

// Create singleton instance
const analytics = AnalyticsService.getInstance();

// Export convenience functions
export const trackEvent = analytics.track.bind(analytics);
export const trackPage = analytics.page.bind(analytics);
export const trackApiCall = analytics.trackApiCall.bind(analytics);
export const trackFeature = analytics.trackFeature.bind(analytics);
export const trackSearch = analytics.trackSearch.bind(analytics);
export const trackAI = analytics.trackAIInteraction.bind(analytics);
export const trackPerformance = analytics.trackPerformance.bind(analytics);
export const trackError = analytics.trackError.bind(analytics);
export const identifyUser = analytics.identify.bind(analytics);
export const setUserProperties = analytics.setUserProperties.bind(analytics);
export const flushAnalytics = analytics.flush.bind(analytics);

// React hooks for analytics
export const useAnalytics = () => {
  return {
    track: trackEvent,
    page: trackPage,
    feature: trackFeature,
    search: trackSearch,
    ai: trackAI,
    performance: trackPerformance,
    error: trackError,
    identify: identifyUser,
    setUserProperties,
    flush: flushAnalytics
  };
};

// Higher-order component to track component renders
export function withAnalytics<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  const WrappedComponent = (props: P) => {
    React.useEffect(() => {
      const startTime = performance.now();
      
      trackFeature('component_render', 'render', {
        component: componentName
      });

      return () => {
        const renderTime = performance.now() - startTime;
        trackPerformance('component_render_time', renderTime, {
          component: componentName
        });
      };
    }, []);

    return <Component {...props} />;
  };

  WrappedComponent.displayName = `withAnalytics(${componentName})`;
  return WrappedComponent;
}

export default analytics;