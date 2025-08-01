// Secure API Client
// Hardened HTTP client with comprehensive security measures

import { logger, ErrorType, ErrorSeverity } from './errorHandler'
import { securityService } from '../services/securityService'
import { supabase } from '../lib/supabase'

interface SecureRequestOptions extends RequestInit {
  timeout?: number
  retries?: number
  validateResponse?: boolean
  requireAuth?: boolean
  rateLimitKey?: string
  allowedDomains?: string[]
  maxPayloadSize?: number
  sanitizeResponse?: boolean
}

interface RateLimitEntry {
  count: number
  resetTime: number
}

export class SecureApiClient {
  private static instance: SecureApiClient
  private rateLimits = new Map<string, RateLimitEntry>()
  private requestQueue = new Map<string, Promise<any>>()
  private trustedDomains = new Set([
    window.location.hostname,
    'supabase.co',
    'supabase.com',
    'googleapis.com',
    'api.openai.com'
  ])
  private blockedIPs = new Set<string>()
  private suspiciousPatterns = [
    /\.\./g, // Path traversal
    /<script/gi, // XSS attempts
    /union.*select/gi, // SQL injection
    /exec\s*\(/gi, // Command injection
    /javascript:/gi, // JavaScript execution
    /data:text\/html/gi // Data URI XSS
  ]

  static getInstance(): SecureApiClient {
    if (!SecureApiClient.instance) {
      SecureApiClient.instance = new SecureApiClient()
    }
    return SecureApiClient.instance
  }

  constructor() {
    this.initializeSecurityMeasures()
  }

  private initializeSecurityMeasures() {
    // Clean up rate limits periodically
    setInterval(() => {
      this.cleanupRateLimits()
    }, 60000) // Every minute

    // Monitor for suspicious patterns
    this.setupRequestMonitoring()
  }

  // Secure fetch wrapper
  async secureFetch(url: string, options: SecureRequestOptions = {}): Promise<Response> {
    const {
      timeout = 30000,
      retries = 3,
      validateResponse = true,
      requireAuth = false,
      rateLimitKey,
      allowedDomains,
      maxPayloadSize = 10 * 1024 * 1024, // 10MB default
      sanitizeResponse = true,
      ...fetchOptions
    } = options

    // Security validations
    await this.performSecurityChecks(url, fetchOptions, {
      requireAuth,
      allowedDomains,
      maxPayloadSize,
      rateLimitKey
    })

    // Create secure request
    const secureOptions = await this.createSecureRequest(url, fetchOptions)

    // Execute request with retries
    let lastError: Error | null = null
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await this.executeRequest(url, secureOptions, timeout)
        
        if (validateResponse) {
          await this.validateResponse(response, url)
        }

        if (sanitizeResponse) {
          return await this.sanitizeResponse(response)
        }

        return response
      } catch (error) {
        lastError = error as Error
        
        if (attempt < retries && this.isRetryableError(error as Error)) {
          const delay = Math.pow(2, attempt) * 1000 // Exponential backoff
          await this.sleep(delay)
          continue
        }
        
        break
      }
    }

    // Log failed request
    securityService.logSecurityEvent({
      type: 'suspicious_api_usage' as any,
      severity: 'medium',
      description: `API request failed after ${retries + 1} attempts`,
      metadata: { url, error: lastError?.message },
      timestamp: new Date()
    })

    throw lastError || new Error('Request failed')
  }

  // Secure Supabase client wrapper
  async secureSupabaseCall<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    operationName: string,
    securityContext?: {
      requireAuth?: boolean
      validateInput?: any
      sanitizeOutput?: boolean
    }
  ): Promise<T | null> {
    const { requireAuth = true, validateInput, sanitizeOutput = true } = securityContext || {}

    // Check authentication if required
    if (requireAuth) {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        throw new Error('Authentication required')
      }
    }

    // Validate input data
    if (validateInput) {
      const validation = securityService.validateInput(JSON.stringify(validateInput), operationName)
      if (!validation.isValid) {
        securityService.logSecurityEvent({
          type: 'invalid_input_detected' as any,
          severity: 'high',
          description: `Invalid input in Supabase operation: ${operationName}`,
          metadata: { operation: operationName, threats: validation.threats },
          timestamp: new Date()
        })
        throw new Error('Invalid input data')
      }
    }

    try {
      const startTime = performance.now()
      const result = await operation()
      const duration = performance.now() - startTime

      // Log successful operation
      logger.debug(`Supabase operation completed: ${operationName}`, {
        duration,
        hasData: !!result.data
      })

      if (result.error) {
        throw new Error(result.error.message || 'Database operation failed')
      }

      // Sanitize output if requested
      if (sanitizeOutput && result.data) {
        return this.sanitizeData(result.data)
      }

      return result.data
    } catch (error) {
      logger.error(`Supabase operation failed: ${operationName}`, error as Error)
      throw error
    }
  }

  // Security checks before making request
  private async performSecurityChecks(
    url: string,
    options: RequestInit,
    securityOptions: {
      requireAuth?: boolean
      allowedDomains?: string[]
      maxPayloadSize?: number
      rateLimitKey?: string
    }
  ) {
    const { requireAuth, allowedDomains, maxPayloadSize, rateLimitKey } = securityOptions

    // Validate URL
    this.validateURL(url, allowedDomains)

    // Check rate limiting
    if (rateLimitKey) {
      this.checkRateLimit(rateLimitKey)
    }

    // Validate payload size
    if (options.body && maxPayloadSize) {
      const payloadSize = this.getPayloadSize(options.body)
      if (payloadSize > maxPayloadSize) {
        throw new Error(`Payload too large: ${payloadSize} bytes`)
      }
    }

    // Check for suspicious patterns in request
    this.checkForSuspiciousPatterns(url, options)

    // Authentication check
    if (requireAuth) {
      await this.validateAuthentication()
    }
  }

  // Validate URL and domain
  private validateURL(url: string, allowedDomains?: string[]) {
    let urlObj: URL
    try {
      urlObj = new URL(url, window.location.origin)
    } catch {
      throw new Error('Invalid URL format')
    }

    // Check against allowed domains
    const domainsToCheck = allowedDomains || Array.from(this.trustedDomains)
    const isAllowed = domainsToCheck.some(domain => 
      urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`)
    )

    if (!isAllowed) {
      securityService.logSecurityEvent({
        type: 'suspicious_network_activity' as any,
        severity: 'high',
        description: `Request to untrusted domain: ${urlObj.hostname}`,
        metadata: { url, hostname: urlObj.hostname },
        timestamp: new Date()
      })
      throw new Error(`Untrusted domain: ${urlObj.hostname}`)
    }

    // Check for suspicious URL patterns
    if (this.suspiciousPatterns.some(pattern => pattern.test(url))) {
      securityService.logSecurityEvent({
        type: 'suspicious_api_usage' as any,
        severity: 'high',
        description: 'Suspicious patterns detected in URL',
        metadata: { url },
        timestamp: new Date()
      })
      throw new Error('Suspicious URL pattern detected')
    }
  }

  // Rate limiting check
  private checkRateLimit(key: string, limit: number = 100, windowMs: number = 60000) {
    const now = Date.now()
    const windowKey = `${key}_${Math.floor(now / windowMs)}`
    
    const entry = this.rateLimits.get(windowKey) || { count: 0, resetTime: now + windowMs }
    
    if (entry.count >= limit) {
      securityService.logSecurityEvent({
        type: 'rate_limit_exceeded' as any,
        severity: 'medium',
        description: `Rate limit exceeded for key: ${key}`,
        metadata: { key, limit, current: entry.count },
        timestamp: new Date()
      })
      throw new Error('Rate limit exceeded')
    }

    entry.count++
    this.rateLimits.set(windowKey, entry)
  }

  // Check for suspicious patterns
  private checkForSuspiciousPatterns(url: string, options: RequestInit) {
    const checkString = url + (options.body ? String(options.body) : '')
    
    this.suspiciousPatterns.forEach(pattern => {
      if (pattern.test(checkString)) {
        securityService.logSecurityEvent({
          type: 'suspicious_api_usage' as any,
          severity: 'high',
          description: 'Suspicious pattern detected in request',
          metadata: { pattern: pattern.source, url },
          timestamp: new Date()
        })
        throw new Error('Suspicious request pattern detected')
      }
    })
  }

  // Validate authentication
  private async validateAuthentication() {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      throw new Error('Authentication required')
    }

    // Check token expiry
    const now = Math.floor(Date.now() / 1000)
    if (session.expires_at && session.expires_at < now) {
      throw new Error('Authentication token expired')
    }

    // Validate token format (basic check)
    if (session.access_token && !session.access_token.includes('.')) {
      securityService.logSecurityEvent({
        type: 'unauthorized_access_attempt' as any,
        severity: 'high',
        description: 'Invalid authentication token format',
        timestamp: new Date()
      })
      throw new Error('Invalid authentication token')
    }
  }

  // Create secure request options
  private async createSecureRequest(url: string, options: RequestInit): Promise<RequestInit> {
    const secureOptions: RequestInit = {
      ...options,
      credentials: 'same-origin',
      mode: 'cors',
      cache: 'no-cache',
      redirect: 'follow'
    }

    // Add security headers
    const headers = new Headers(options.headers)
    
    // Add CSRF token if available
    const csrfToken = sessionStorage.getItem('csrf_token')
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken)
    }

    // Add request ID for tracking
    headers.set('X-Request-ID', this.generateRequestId())

    // Content security
    if (options.body) {
      headers.set('Content-Type', headers.get('Content-Type') || 'application/json')
      
      // Add content hash for integrity
      const contentHash = await this.generateContentHash(options.body)
      headers.set('Content-Hash', contentHash)
    }

    // Add timestamp
    headers.set('X-Timestamp', Date.now().toString())

    secureOptions.headers = headers
    return secureOptions
  }

  // Execute request with timeout
  private async executeRequest(url: string, options: RequestInit, timeout: number): Promise<Response> {
    // Check for duplicate requests
    const requestKey = this.generateRequestKey(url, options)
    const existingRequest = this.requestQueue.get(requestKey)
    
    if (existingRequest) {
      logger.debug('Returning cached request result')
      return existingRequest
    }

    // Create timeout controller
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const requestPromise = fetch(url, {
      ...options,
      signal: controller.signal
    }).finally(() => {
      clearTimeout(timeoutId)
      this.requestQueue.delete(requestKey)
    })

    // Cache the request
    this.requestQueue.set(requestKey, requestPromise)

    try {
      const response = await requestPromise
      
      // Log successful request
      logger.debug('API request completed', {
        url,
        status: response.status,
        method: options.method || 'GET'
      })

      return response
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        throw new Error('Request timeout')
      }
      throw error
    }
  }

  // Validate response
  private async validateResponse(response: Response, url: string) {
    // Check status
    if (!response.ok) {
      securityService.logSecurityEvent({
        type: 'suspicious_api_usage' as any,
        severity: 'medium',
        description: `API request failed with status ${response.status}`,
        metadata: { url, status: response.status, statusText: response.statusText },
        timestamp: new Date()
      })
      throw new Error(`Request failed: ${response.status} ${response.statusText}`)
    }

    // Validate response headers
    const contentType = response.headers.get('content-type')
    if (contentType && !this.isAllowedContentType(contentType)) {
      securityService.logSecurityEvent({
        type: 'suspicious_api_usage' as any,
        severity: 'medium',
        description: `Unexpected content type: ${contentType}`,
        metadata: { url, contentType },
        timestamp: new Date()
      })
      throw new Error(`Unexpected content type: ${contentType}`)
    }

    // Check response size
    const contentLength = response.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > 50 * 1024 * 1024) { // 50MB limit
      throw new Error('Response too large')
    }
  }

  // Sanitize response
  private async sanitizeResponse(response: Response): Promise<Response> {
    if (!response.headers.get('content-type')?.includes('application/json')) {
      return response
    }

    try {
      const data = await response.json()
      const sanitizedData = this.sanitizeData(data)
      
      // Create new response with sanitized data
      return new Response(JSON.stringify(sanitizedData), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers
      })
    } catch {
      return response
    }
  }

  // Sanitize data recursively
  private sanitizeData(data: any): any {
    if (typeof data === 'string') {
      return this.sanitizeString(data)
    }
    
    if (Array.isArray(data)) {
      return data.map(item => this.sanitizeData(item))
    }
    
    if (data && typeof data === 'object') {
      const sanitized: any = {}
      Object.keys(data).forEach(key => {
        const sanitizedKey = this.sanitizeString(key)
        sanitized[sanitizedKey] = this.sanitizeData(data[key])
      })
      return sanitized
    }
    
    return data
  }

  // Sanitize string content
  private sanitizeString(str: string): string {
    return str
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/\0/g, '') // Remove null bytes
  }

  // Helper methods
  private getPayloadSize(body: BodyInit): number {
    if (typeof body === 'string') return body.length
    if (body instanceof ArrayBuffer) return body.byteLength
    if (body instanceof Blob) return body.size
    if (body instanceof FormData) {
      // Approximate size for FormData
      let size = 0
      body.forEach((value) => {
        size += typeof value === 'string' ? value.length : 0
      })
      return size
    }
    return 0
  }

  private isAllowedContentType(contentType: string): boolean {
    const allowed = [
      'application/json',
      'text/plain',
      'text/html',
      'application/xml',
      'text/xml'
    ]
    return allowed.some(type => contentType.includes(type))
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private generateRequestKey(url: string, options: RequestInit): string {
    const method = options.method || 'GET'
    const body = options.body ? JSON.stringify(options.body) : ''
    return btoa(`${method}:${url}:${body}`).substr(0, 32)
  }

  private async generateContentHash(body: BodyInit): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(String(body))
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  private isRetryableError(error: Error): boolean {
    const retryableErrors = ['NETWORK_ERROR', 'TIMEOUT', 'CONNECTION_REFUSED']
    return retryableErrors.some(type => error.message.includes(type))
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  private cleanupRateLimits() {
    const now = Date.now()
    for (const [key, entry] of this.rateLimits.entries()) {
      if (entry.resetTime < now) {
        this.rateLimits.delete(key)
      }
    }
  }

  private setupRequestMonitoring() {
    // Monitor fetch requests globally
    const originalFetch = window.fetch
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      
      // Use secure client for external requests
      if (!url.startsWith('/') && !url.startsWith(window.location.origin)) {
        return this.secureFetch(url, init)
      }
      
      return originalFetch.call(this, input, init)
    }
  }
}

// Export singleton
export const secureApiClient = SecureApiClient.getInstance()
export default secureApiClient