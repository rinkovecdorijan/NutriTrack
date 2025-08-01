// Performance Monitoring Service
// Tracks Core Web Vitals and custom performance metrics

import { trackPerformance } from './analyticsService'
import { logger } from '../utils/errorHandler'

export interface PerformanceMetrics {
  // Core Web Vitals
  lcp?: number // Largest Contentful Paint
  fid?: number // First Input Delay
  cls?: number // Cumulative Layout Shift
  fcp?: number // First Contentful Paint
  ttfb?: number // Time to First Byte
  
  // Custom metrics
  pageLoadTime?: number
  domInteractiveTime?: number
  domContentLoadedTime?: number
  jsHeapSize?: number
  renderTime?: number
  apiResponseTime?: number
}

class PerformanceService {
  private static instance: PerformanceService
  private observer?: PerformanceObserver
  private metrics: PerformanceMetrics = {}
  private pageLoadStartTime: number

  constructor() {
    this.pageLoadStartTime = performance.now()
    this.initializePerformanceObserver()
    this.trackPageLoad()
    this.trackMemoryUsage()
  }

  static getInstance(): PerformanceService {
    if (!PerformanceService.instance) {
      PerformanceService.instance = new PerformanceService()
    }
    return PerformanceService.instance
  }

  // Initialize Web Vitals tracking
  private initializePerformanceObserver() {
    if ('PerformanceObserver' in window) {
      try {
        // Track Largest Contentful Paint (LCP)
        this.observer = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          entries.forEach((entry) => {
            if (entry.entryType === 'largest-contentful-paint') {
              this.metrics.lcp = entry.startTime
              this.reportMetric('lcp', entry.startTime)
            }
            
            if (entry.entryType === 'first-input') {
              this.metrics.fid = (entry as any).processingStart - entry.startTime
              this.reportMetric('fid', this.metrics.fid)
            }
            
            if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
              this.metrics.cls = (this.metrics.cls || 0) + (entry as any).value
              this.reportMetric('cls', this.metrics.cls)
            }
            
            if (entry.entryType === 'paint' && entry.name === 'first-contentful-paint') {
              this.metrics.fcp = entry.startTime
              this.reportMetric('fcp', entry.startTime)
            }
            
            if (entry.entryType === 'navigation') {
              const navEntry = entry as PerformanceNavigationTiming
              this.metrics.ttfb = navEntry.responseStart - navEntry.requestStart
              this.reportMetric('ttfb', this.metrics.ttfb)
            }
          })
        })

        // Observe different performance entry types
        const entryTypes = ['largest-contentful-paint', 'first-input', 'layout-shift', 'paint', 'navigation']
        entryTypes.forEach(type => {
          try {
            this.observer!.observe({ type, buffered: true })
          } catch (e) {
            // Some entry types might not be supported in all browsers
            logger.debug(`Performance observer type ${type} not supported`, { error: e })
          }
        })
      } catch (error) {
        logger.warn('Failed to initialize performance observer', { error })
      }
    }
  }

  // Track page load performance
  private trackPageLoad() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.metrics.domContentLoadedTime = performance.now() - this.pageLoadStartTime
        this.reportMetric('dom_content_loaded', this.metrics.domContentLoadedTime)
      })
    }

    if (document.readyState !== 'complete') {
      window.addEventListener('load', () => {
        this.metrics.pageLoadTime = performance.now() - this.pageLoadStartTime
        this.reportMetric('page_load_complete', this.metrics.pageLoadTime)
        
        // Get detailed timing from Navigation API
        this.getNavigationTiming()
      })
    } else {
      // Page already loaded
      this.getNavigationTiming()
    }
  }

  // Get detailed navigation timing
  private getNavigationTiming() {
    if ('performance' in window && 'timing' in performance) {
      const timing = performance.timing
      const navigationStart = timing.navigationStart
      
      const metrics = {
        domInteractiveTime: timing.domInteractive - navigationStart,
        domContentLoadedTime: timing.domContentLoadedEventEnd - navigationStart,
        pageLoadTime: timing.loadEventEnd - navigationStart,
        dnsLookupTime: timing.domainLookupEnd - timing.domainLookupStart,
        tcpConnectionTime: timing.connectEnd - timing.connectStart,
        serverResponseTime: timing.responseEnd - timing.requestStart,
        domProcessingTime: timing.domComplete - timing.domLoading
      }

      Object.entries(metrics).forEach(([key, value]) => {
        if (value > 0) {
          this.reportMetric(key, value)
        }
      })
    }
  }

  // Track memory usage
  private trackMemoryUsage() {
    if ('memory' in (performance as any)) {
      const memory = (performance as any).memory
      this.metrics.jsHeapSize = memory.usedJSHeapSize
      
      this.reportMetric('js_heap_size', memory.usedJSHeapSize, {
        totalHeapSize: memory.totalJSHeapSize,
        heapSizeLimit: memory.heapSizeLimit
      })

      // Track memory usage periodically
      setInterval(() => {
        const currentMemory = (performance as any).memory
        this.reportMetric('js_heap_size_periodic', currentMemory.usedJSHeapSize, {
          totalHeapSize: currentMemory.totalJSHeapSize,
          delta: currentMemory.usedJSHeapSize - this.metrics.jsHeapSize!
        })
        this.metrics.jsHeapSize = currentMemory.usedJSHeapSize
      }, 60000) // Every minute
    }
  }

  // Track custom performance events
  markStart(name: string) {
    performance.mark(`${name}-start`)
    logger.debug(`Performance mark start: ${name}`)
  }

  markEnd(name: string, context?: Record<string, any>) {
    const endMark = `${name}-end`
    const startMark = `${name}-start`
    
    performance.mark(endMark)
    
    try {
      performance.measure(name, startMark, endMark)
      const measure = performance.getEntriesByName(name, 'measure')[0]
      
      if (measure) {
        this.reportMetric(`custom_${name}`, measure.duration, context)
        logger.debug(`Performance measure: ${name} took ${measure.duration}ms`, context)
      }
      
      // Clean up marks
      performance.clearMarks(startMark)
      performance.clearMarks(endMark)
      performance.clearMeasures(name)
    } catch (error) {
      logger.warn(`Failed to measure performance for ${name}`, { error })
    }
  }

  // Track component render performance
  trackComponentRender(componentName: string, renderTime: number) {
    this.reportMetric('component_render', renderTime, { component: componentName })
  }

  // Track API call performance
  trackApiCall(endpoint: string, method: string, duration: number, success: boolean) {
    this.reportMetric('api_call', duration, {
      endpoint,
      method,
      success,
      category: 'api_performance'
    })
  }

  // Track user interaction performance
  trackInteraction(interaction: string, duration: number) {
    this.reportMetric('user_interaction', duration, {
      interaction,
      category: 'interaction_performance'
    })
  }

  // Get current metrics snapshot
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics }
  }

  // Get resource timing information
  getResourceTiming() {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    
    const resourceMetrics = resources.map(resource => ({
      name: resource.name,
      type: this.getResourceType(resource.name),
      duration: resource.duration,
      size: resource.transferSize || 0,
      cached: resource.transferSize === 0 && resource.decodedBodySize > 0
    }))

    // Group by type and calculate totals
    const byType = resourceMetrics.reduce((acc, resource) => {
      const type = resource.type
      if (!acc[type]) {
        acc[type] = { count: 0, totalSize: 0, totalDuration: 0, cached: 0 }
      }
      acc[type].count++
      acc[type].totalSize += resource.size
      acc[type].totalDuration += resource.duration
      if (resource.cached) acc[type].cached++
      return acc
    }, {} as Record<string, any>)

    logger.info('Resource timing summary', { byType, totalResources: resources.length })
    
    return { resources: resourceMetrics, summary: byType }
  }

  // Report performance budget violations
  checkPerformanceBudget() {
    const budgets = {
      lcp: 2500, // 2.5s
      fid: 100,  // 100ms
      cls: 0.1,  // 0.1
      fcp: 1800, // 1.8s
      ttfb: 600, // 600ms
      pageLoadTime: 3000, // 3s
      jsHeapSize: 50 * 1024 * 1024 // 50MB
    }

    const violations: string[] = []
    
    Object.entries(budgets).forEach(([metric, budget]) => {
      const value = this.metrics[metric as keyof PerformanceMetrics]
      if (value && value > budget) {
        violations.push(`${metric}: ${value} > ${budget}`)
        logger.warn(`Performance budget violation: ${metric}`, { 
          value, 
          budget, 
          violation: value - budget 
        })
      }
    })

    if (violations.length > 0) {
      this.reportMetric('performance_budget_violations', violations.length, {
        violations
      })
    }

    return violations
  }

  // Clean up
  disconnect() {
    if (this.observer) {
      this.observer.disconnect()
    }
  }

  // Private helper methods
  private reportMetric(name: string, value: number, context?: Record<string, any>) {
    trackPerformance(name, value, context)
  }

  private getResourceType(url: string): string {
    if (url.includes('.js')) return 'script'
    if (url.includes('.css')) return 'stylesheet'
    if (url.match(/\.(png|jpg|jpeg|gif|svg|webp)$/i)) return 'image'
    if (url.match(/\.(woff|woff2|ttf|eot)$/i)) return 'font'
    if (url.includes('api/') || url.includes('supabase')) return 'api'
    return 'other'
  }
}

// Create singleton instance
export const performanceService = PerformanceService.getInstance()

// Export convenience functions
export const markStart = performanceService.markStart.bind(performanceService)
export const markEnd = performanceService.markEnd.bind(performanceService)
export const trackComponentRender = performanceService.trackComponentRender.bind(performanceService)
export const trackApiCall = performanceService.trackApiCall.bind(performanceService)
export const trackInteraction = performanceService.trackInteraction.bind(performanceService)
export const getMetrics = performanceService.getMetrics.bind(performanceService)
export const getResourceTiming = performanceService.getResourceTiming.bind(performanceService)
export const checkPerformanceBudget = performanceService.checkPerformanceBudget.bind(performanceService)

// React Hook for performance tracking
export const usePerformance = () => {
  return {
    markStart,
    markEnd,
    trackComponentRender,
    trackApiCall,
    trackInteraction,
    getMetrics,
    getResourceTiming,
    checkPerformanceBudget
  }
}

export default performanceService