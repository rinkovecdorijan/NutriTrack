// Security Service
// Comprehensive security monitoring, validation, and protection

import { logger, ErrorType, ErrorSeverity, createError } from '../utils/errorHandler'
import { trackEvent, AnalyticsEvent } from './analyticsService'

export interface SecurityEvent {
  type: SecurityEventType
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  metadata?: Record<string, any>
  timestamp: Date
  userAgent?: string
  ip?: string
}

export enum SecurityEventType {
  // Authentication & Authorization
  FAILED_LOGIN_ATTEMPT = 'failed_login_attempt',
  ACCOUNT_LOCKOUT = 'account_lockout',
  SUSPICIOUS_LOGIN_PATTERN = 'suspicious_login_pattern',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'unauthorized_access_attempt',
  PRIVILEGE_ESCALATION_ATTEMPT = 'privilege_escalation_attempt',
  
  // Input Validation
  XSS_ATTEMPT = 'xss_attempt',
  SQL_INJECTION_ATTEMPT = 'sql_injection_attempt',
  INVALID_INPUT_DETECTED = 'invalid_input_detected',
  MALICIOUS_FILE_UPLOAD = 'malicious_file_upload',
  
  // Data Protection
  PII_EXPOSURE_RISK = 'pii_exposure_risk',
  SENSITIVE_DATA_ACCESS = 'sensitive_data_access',
  DATA_EXPORT_ANOMALY = 'data_export_anomaly',
  
  // Application Security
  CSP_VIOLATION = 'csp_violation',
  SUSPICIOUS_API_USAGE = 'suspicious_api_usage',
  RATE_LIMIT_EXCEEDED = 'rate_limit_exceeded',
  SUSPICIOUS_SCRIPT_EXECUTION = 'suspicious_script_execution',
  
  // Infrastructure
  SUSPICIOUS_NETWORK_ACTIVITY = 'suspicious_network_activity',
  SECURITY_HEADER_MISSING = 'security_header_missing',
  INSECURE_CONNECTION = 'insecure_connection'
}

class SecurityService {
  private static instance: SecurityService
  private securityEvents: SecurityEvent[] = []
  private rateLimitTracking = new Map<string, { count: number; resetTime: number }>()
  private suspiciousIPs = new Set<string>()
  private blockedPatterns: RegExp[] = []

  constructor() {
    this.initializeSecurityMonitoring()
    this.setupCSPReporting()
    this.initializeInputValidation()
  }

  static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService()
    }
    return SecurityService.instance
  }

  // Initialize security monitoring
  private initializeSecurityMonitoring() {
    // Monitor for suspicious script execution
    this.setupScriptMonitoring()
    
    // Check security headers
    this.validateSecurityHeaders()
    
    // Monitor network requests
    this.setupNetworkMonitoring()
    
    // Set up periodic security scans
    setInterval(() => {
      this.performSecurityScan()
    }, 300000) // Every 5 minutes
  }

  // Content Security Policy violation reporting
  private setupCSPReporting() {
    document.addEventListener('securitypolicyviolation', (event) => {
      this.logSecurityEvent({
        type: SecurityEventType.CSP_VIOLATION,
        severity: 'high',
        description: 'Content Security Policy violation detected',
        metadata: {
          violatedDirective: event.violatedDirective,
          blockedURI: event.blockedURI,
          documentURI: event.documentURI,
          sourceFile: event.sourceFile,
          lineNumber: event.lineNumber
        },
        timestamp: new Date()
      })
    })
  }

  // Input validation and sanitization
  private initializeInputValidation() {
    // Common malicious patterns
    this.blockedPatterns = [
      // XSS patterns
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /eval\s*\(/gi,
      
      // SQL injection patterns
      /(\bunion\b|\bselect\b|\binsert\b|\bupdate\b|\bdelete\b|\bdrop\b|\balter\b).*(\bfrom\b|\binto\b|\bwhere\b|\btable\b)/gi,
      /('|")\s*(or|and)\s*\1\s*=\s*\1/gi,
      
      // Path traversal
      /\.\.\/|\.\.\\|\.\.\%2f|\.\.\%5c/gi,
      
      // Command injection
      /(\||;|&|`|\$\(|\${)/gi
    ]
  }

  // Validate input for security threats
  validateInput(input: string, context: string = 'unknown'): { isValid: boolean; threats: string[] } {
    const threats: string[] = []
    
    if (!input || typeof input !== 'string') {
      return { isValid: true, threats: [] }
    }

    // Check against malicious patterns
    this.blockedPatterns.forEach((pattern, index) => {
      if (pattern.test(input)) {
        const threatType = this.getThreatType(index)
        threats.push(threatType)
        
        this.logSecurityEvent({
          type: this.getSecurityEventType(threatType),
          severity: 'high',
          description: `Malicious input detected: ${threatType}`,
          metadata: {
            input: input.substring(0, 100), // Log only first 100 chars
            context,
            pattern: pattern.source
          },
          timestamp: new Date()
        })
      }
    })

    // Check for suspicious length
    if (input.length > 10000) {
      threats.push('excessive_length')
      this.logSecurityEvent({
        type: SecurityEventType.INVALID_INPUT_DETECTED,
        severity: 'medium',
        description: 'Unusually long input detected',
        metadata: { length: input.length, context },
        timestamp: new Date()
      })
    }

    return { isValid: threats.length === 0, threats }
  }

  // Sanitize input
  sanitizeInput(input: string): string {
    if (!input || typeof input !== 'string') {
      return ''
    }

    return input
      // Remove HTML tags
      .replace(/<[^>]*>/g, '')
      // Encode special characters
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      // Remove null bytes
      .replace(/\0/g, '')
      // Limit length
      .substring(0, 1000)
  }

  // Rate limiting
  checkRateLimit(identifier: string, limit: number = 100, windowMs: number = 60000): boolean {
    const now = Date.now()
    const key = `${identifier}_${Math.floor(now / windowMs)}`
    
    const current = this.rateLimitTracking.get(key) || { count: 0, resetTime: now + windowMs }
    
    if (current.count >= limit) {
      this.logSecurityEvent({
        type: SecurityEventType.RATE_LIMIT_EXCEEDED,
        severity: 'medium',
        description: 'Rate limit exceeded',
        metadata: { identifier, limit, current: current.count },
        timestamp: new Date()
      })
      return false
    }

    current.count++
    this.rateLimitTracking.set(key, current)
    
    // Clean up old entries
    if (Math.random() < 0.01) { // 1% chance to clean up
      this.cleanupRateLimitTracking()
    }
    
    return true
  }

  // Monitor authentication attempts
  logAuthenticationAttempt(success: boolean, email?: string, metadata?: Record<string, any>) {
    if (!success) {
      this.logSecurityEvent({
        type: SecurityEventType.FAILED_LOGIN_ATTEMPT,
        severity: 'medium',
        description: 'Failed login attempt',
        metadata: { email: email?.substring(0, 3) + '***', ...metadata },
        timestamp: new Date()
      })
      
      // Track failed attempts for account lockout
      if (email) {
        this.trackFailedAttempts(email)
      }
    } else {
      // Check for suspicious login patterns
      this.checkSuspiciousLogin(email, metadata)
    }
  }

  // Check for PII in data
  scanForPII(data: any, context: string): { hasPII: boolean; piiTypes: string[] } {
    const piiTypes: string[] = []
    const dataStr = JSON.stringify(data).toLowerCase()
    
    // Email patterns
    if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(dataStr)) {
      piiTypes.push('email')
    }
    
    // Phone patterns
    if (/(\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/.test(dataStr)) {
      piiTypes.push('phone')
    }
    
    // SSN patterns (US)
    if (/\b\d{3}-?\d{2}-?\d{4}\b/.test(dataStr)) {
      piiTypes.push('ssn')
    }
    
    // Credit card patterns
    if (/\b(?:\d{4}[-\s]?){3}\d{4}\b/.test(dataStr)) {
      piiTypes.push('credit_card')
    }

    if (piiTypes.length > 0) {
      this.logSecurityEvent({
        type: SecurityEventType.PII_EXPOSURE_RISK,
        severity: 'high',
        description: 'Potential PII detected in data',
        metadata: { context, piiTypes, dataSize: JSON.stringify(data).length },
        timestamp: new Date()
      })
    }

    return { hasPII: piiTypes.length > 0, piiTypes }
  }

  // Validate security headers
  private validateSecurityHeaders() {
    const requiredHeaders = [
      'Content-Security-Policy',
      'X-Frame-Options',
      'X-Content-Type-Options',
      'Referrer-Policy',
      'Permissions-Policy'
    ]

    // Note: In a real application, you'd check response headers from your server
    // This is a simplified check for demonstration
    const missingHeaders = requiredHeaders.filter(header => {
      // Check if header exists in meta tags or would be set by server
      return !document.querySelector(`meta[http-equiv="${header}"]`)
    })

    if (missingHeaders.length > 0) {
      this.logSecurityEvent({
        type: SecurityEventType.SECURITY_HEADER_MISSING,
        severity: 'medium',
        description: 'Missing security headers',
        metadata: { missingHeaders },
        timestamp: new Date()
      })
    }
  }

  // Monitor script execution
  private setupScriptMonitoring() {
    // Override eval function to detect suspicious usage
    const originalEval = window.eval
    window.eval = function(code: string) {
      SecurityService.getInstance().logSecurityEvent({
        type: SecurityEventType.SUSPICIOUS_SCRIPT_EXECUTION,
        severity: 'high',
        description: 'eval() function called',
        metadata: { code: code.substring(0, 100) },
        timestamp: new Date()
      })
      return originalEval.call(this, code)
    }

    // Monitor dynamic script creation
    const originalCreateElement = document.createElement
    document.createElement = function(tagName: string) {
      const element = originalCreateElement.call(this, tagName)
      
      if (tagName.toLowerCase() === 'script') {
        const originalSetAttribute = element.setAttribute
        element.setAttribute = function(name: string, value: string) {
          if (name.toLowerCase() === 'src' && !value.startsWith(window.location.origin)) {
            SecurityService.getInstance().logSecurityEvent({
              type: SecurityEventType.SUSPICIOUS_SCRIPT_EXECUTION,
              severity: 'medium',
              description: 'External script loaded dynamically',
              metadata: { src: value },
              timestamp: new Date()
            })
          }
          return originalSetAttribute.call(this, name, value)
        }
      }
      
      return element
    }
  }

  // Network monitoring
  private setupNetworkMonitoring() {
    // Monitor fetch requests
    const originalFetch = window.fetch
    window.fetch = async function(input: RequestInfo | URL, init?: RequestInit) {
      const url = typeof input === 'string' ? input : input.toString()
      
      // Check for suspicious API usage
      if (init?.method === 'POST' || init?.method === 'PUT') {
        const body = init.body
        if (body && typeof body === 'string') {
          const validation = SecurityService.getInstance().validateInput(body, `api_${url}`)
          if (!validation.isValid) {
            SecurityService.getInstance().logSecurityEvent({
              type: SecurityEventType.SUSPICIOUS_API_USAGE,
              severity: 'high',
              description: 'Malicious data in API request',
              metadata: { url, threats: validation.threats },
              timestamp: new Date()
            })
          }
        }
      }
      
      return originalFetch.call(this, input, init)
    }
  }

  // Perform periodic security scan
  private performSecurityScan() {
    // Check for inline scripts
    const inlineScripts = document.querySelectorAll('script:not([src])')
    if (inlineScripts.length > 0) {
      this.logSecurityEvent({
        type: SecurityEventType.SUSPICIOUS_SCRIPT_EXECUTION,
        severity: 'low',
        description: 'Inline scripts detected',
        metadata: { count: inlineScripts.length },
        timestamp: new Date()
      })
    }

    // Check for suspicious DOM modifications
    this.scanDOM()
    
    // Check localStorage/sessionStorage for sensitive data
    this.scanStorage()
  }

  // Scan DOM for suspicious content
  private scanDOM() {
    const elements = document.querySelectorAll('*')
    let suspiciousCount = 0

    elements.forEach(element => {
      // Check for suspicious attributes
      const attributes = element.attributes
      for (let i = 0; i < attributes.length; i++) {
        const attr = attributes[i]
        if (attr.name.startsWith('on') && attr.value.includes('javascript:')) {
          suspiciousCount++
        }
      }
    })

    if (suspiciousCount > 0) {
      this.logSecurityEvent({
        type: SecurityEventType.XSS_ATTEMPT,
        severity: 'high',
        description: 'Suspicious DOM elements detected',
        metadata: { count: suspiciousCount },
        timestamp: new Date()
      })
    }
  }

  // Scan browser storage for sensitive data
  private scanStorage() {
    const storageKeys = [...Object.keys(localStorage), ...Object.keys(sessionStorage)]
    const sensitivePatterns = ['password', 'token', 'secret', 'key', 'auth']
    
    const sensitiveFindsg: string[] = []
    
    storageKeys.forEach(key => {
      if (sensitivePatterns.some(pattern => key.toLowerCase().includes(pattern))) {
        const value = localStorage.getItem(key) || sessionStorage.getItem(key) || ''
        if (value.length > 10) { // Avoid flagging empty values
          sensitiveFindsg.push(key)
        }
      }
    })

    if (sensitiveFindsg.length > 0) {
      this.logSecurityEvent({
        type: SecurityEventType.SENSITIVE_DATA_ACCESS,
        severity: 'medium',
        description: 'Sensitive data found in browser storage',
        metadata: { keys: sensitiveFindsg },
        timestamp: new Date()
      })
    }
  }

  // Log security event
  private logSecurityEvent(event: SecurityEvent) {
    this.securityEvents.push(event)
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.warn('🔒 Security Event:', event)
    }
    
    // Log through error handler
    logger.warn(`Security event: ${event.type}`, {
      securityEvent: event
    })
    
    // Track in analytics
    trackEvent(AnalyticsEvent.ERROR_OCCURRED, {
      errorType: 'security',
      securityEventType: event.type,
      severity: event.severity,
      description: event.description
    })
    
    // Keep only recent events (last 1000)
    if (this.securityEvents.length > 1000) {
      this.securityEvents = this.securityEvents.slice(-1000)
    }
  }

  // Get security report
  getSecurityReport(): {
    totalEvents: number
    eventsBySeverity: Record<string, number>
    eventsByType: Record<string, number>
    recentEvents: SecurityEvent[]
  } {
    const eventsBySeverity = this.securityEvents.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const eventsByType = this.securityEvents.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      totalEvents: this.securityEvents.length,
      eventsBySeverity,
      eventsByType,
      recentEvents: this.securityEvents.slice(-10)
    }
  }

  // Helper methods
  private getThreatType(patternIndex: number): string {
    const threatTypes = ['xss', 'xss', 'xss', 'xss', 'sql_injection', 'sql_injection', 'path_traversal', 'command_injection']
    return threatTypes[patternIndex] || 'unknown'
  }

  private getSecurityEventType(threatType: string): SecurityEventType {
    switch (threatType) {
      case 'xss': return SecurityEventType.XSS_ATTEMPT
      case 'sql_injection': return SecurityEventType.SQL_INJECTION_ATTEMPT
      case 'path_traversal': 
      case 'command_injection':
      case 'excessive_length':
        return SecurityEventType.INVALID_INPUT_DETECTED
      default: return SecurityEventType.INVALID_INPUT_DETECTED
    }
  }

  private trackFailedAttempts(email: string) {
    // Implementation would track failed attempts per email
    // and potentially lock accounts or flag for review
  }

  private checkSuspiciousLogin(email?: string, metadata?: Record<string, any>) {
    // Implementation would check for:
    // - Login from new location
    // - Login at unusual time
    // - Multiple rapid logins
    // - Login after recent failed attempts
  }

  private cleanupRateLimitTracking() {
    const now = Date.now()
    for (const [key, value] of this.rateLimitTracking.entries()) {
      if (value.resetTime < now) {
        this.rateLimitTracking.delete(key)
      }
    }
  }
}

// Create singleton instance
export const securityService = SecurityService.getInstance()

// Export convenience functions
export const validateInput = securityService.validateInput.bind(securityService)
export const sanitizeInput = securityService.sanitizeInput.bind(securityService)
export const checkRateLimit = securityService.checkRateLimit.bind(securityService)
export const logAuthenticationAttempt = securityService.logAuthenticationAttempt.bind(securityService)
export const scanForPII = securityService.scanForPII.bind(securityService)
export const getSecurityReport = securityService.getSecurityReport.bind(securityService)

export default securityService