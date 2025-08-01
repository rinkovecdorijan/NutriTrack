// Security Hardening Utilities
// Advanced security measures to prevent common attack vectors

import { logger } from './errorHandler'
import { securityService } from '../services/securityService'

export class SecurityHardening {
  private static instance: SecurityHardening
  private isInitialized = false
  private originalFunctions: Map<string, Function> = new Map()
  private trustedDomains = new Set([
    window.location.hostname,
    'supabase.co',
    'supabase.com',
    'googleapis.com',
    'gstatic.com'
  ])

  static getInstance(): SecurityHardening {
    if (!SecurityHardening.instance) {
      SecurityHardening.instance = new SecurityHardening()
    }
    return SecurityHardening.instance
  }

  // Initialize all security hardening measures
  initialize() {
    if (this.isInitialized) return

    logger.info('Initializing security hardening measures')

    this.preventClickjacking()
    this.preventXSSAttacks()
    this.hardenConsoleAccess()
    this.preventCSRFAttacks()
    this.implementContentSecurityPolicy()
    this.preventDataExfiltration()
    this.hardenLocalStorage()
    this.preventPrototypePollution()
    this.implementIntegrityChecks()
    this.setupSecurityHeaders()
    this.preventTabNabbing()
    this.hardenEventListeners()
    this.preventDOMClobbering()
    this.implementReferrerPolicy()

    this.isInitialized = true
    logger.info('Security hardening complete')
  }

  // Prevent clickjacking attacks
  private preventClickjacking() {
    // Add X-Frame-Options equivalent via JavaScript
    if (window.self !== window.top) {
      // Potential iframe embedding detected
      securityService.logSecurityEvent({
        type: 'suspicious_network_activity' as any,
        severity: 'high',
        description: 'Application loaded in iframe - potential clickjacking attempt',
        timestamp: new Date()
      })
      
      // Break out of iframe
      window.top!.location = window.self.location
    }

    // Prevent iframe embedding
    const preventFraming = () => {
      if (window.top !== window.self) {
        window.top!.location.replace(window.self.location.href)
      }
    }
    
    setInterval(preventFraming, 1000)
  }

  // Enhanced XSS prevention
  private preventXSSAttacks() {
    try {
      // Override dangerous DOM methods
      const originalInnerHTMLDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML') || 
        Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerHTML')
      const originalOuterHTMLDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML') ||
        Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'outerHTML')
      const originalInsertAdjacentHTML = Element.prototype.insertAdjacentHTML

      // Skip XSS protection if descriptors are not available (avoid production issues)
      if (!originalInnerHTMLDescriptor || !originalInnerHTMLDescriptor.set || !originalInnerHTMLDescriptor.get) {
        logger.warn('XSS protection disabled: innerHTML descriptor not available')
        return
      }

    // Secure innerHTML setter
    Object.defineProperty(Element.prototype, 'innerHTML', {
      set: function(value: string) {
        if (typeof value === 'string') {
          // Sanitize HTML content
          const sanitized = this.sanitizeHTML(value)
          if (sanitized !== value) {
            securityService.logSecurityEvent({
              type: 'xss_attempt' as any,
              severity: 'high',
              description: 'Potentially malicious HTML content blocked',
              metadata: { 
                original: value.substring(0, 100),
                sanitized: sanitized.substring(0, 100)
              },
              timestamp: new Date()
            })
          }
          originalInnerHTMLDescriptor?.set?.call(this, sanitized)
        } else {
          originalInnerHTMLDescriptor?.set?.call(this, value)
        }
      },
      get: function() {
        return originalInnerHTMLDescriptor?.get?.call(this)
      }
    })

    // Store original for restoration if needed
    this.originalFunctions.set('innerHTML', originalInnerHTMLDescriptor)

    // Override document.write to prevent XSS
    const originalDocumentWrite = document.write
    document.write = function(content: string) {
      securityService.logSecurityEvent({
        type: 'xss_attempt' as any,
        severity: 'high',
        description: 'document.write() usage detected - potential XSS vector',
        metadata: { content: content.substring(0, 100) },
        timestamp: new Date()
      })
      
      // Block document.write in production
      if (process.env.NODE_ENV === 'production') {
        throw new Error('document.write() is disabled for security reasons')
      }
      
      return originalDocumentWrite.call(this, content)
    }
    } catch (error) {
      logger.error('XSS prevention failed, disabling for compatibility', { error })
    }
  }

  // Harden console access
  private hardenConsoleAccess() {
    if (process.env.NODE_ENV === 'production') {
      // Disable console in production
      const noop = () => {}
      const consoleWarning = () => {
        console.warn('🚨 Console access is restricted in production for security reasons')
      }

      // Override console methods
      Object.keys(console).forEach(key => {
        if (typeof console[key as keyof Console] === 'function') {
          (console as any)[key] = key === 'warn' ? consoleWarning : noop
        }
      })

      // Prevent console re-enabling
      Object.defineProperty(window, 'console', {
        value: console,
        writable: false,
        configurable: false
      })
    }

    // Detect DevTools usage
    let devtools = { open: false, orientation: null }
    const threshold = 160

    setInterval(() => {
      if (window.outerHeight - window.innerHeight > threshold || 
          window.outerWidth - window.innerWidth > threshold) {
        if (!devtools.open) {
          devtools.open = true
          securityService.logSecurityEvent({
            type: 'suspicious_network_activity' as any,
            severity: 'medium',
            description: 'Developer tools opened - monitoring for malicious activity',
            timestamp: new Date()
          })
        }
      } else {
        devtools.open = false
      }
    }, 500)
  }

  // CSRF protection
  private preventCSRFAttacks() {
    // Generate CSRF token
    const csrfToken = this.generateSecureToken()
    
    // Store in session storage (more secure than localStorage)
    sessionStorage.setItem('csrf_token', csrfToken)
    
    // Add CSRF token to all forms
    const addCSRFTokenToForms = () => {
      const forms = document.querySelectorAll('form')
      forms.forEach(form => {
        if (!form.querySelector('input[name="csrf_token"]')) {
          const csrfInput = document.createElement('input')
          csrfInput.type = 'hidden'
          csrfInput.name = 'csrf_token'
          csrfInput.value = csrfToken
          form.appendChild(csrfInput)
        }
      })
    }

    // Add tokens to existing forms
    addCSRFTokenToForms()

    // Watch for new forms
    const observer = new MutationObserver(() => {
      addCSRFTokenToForms()
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true
    })
  }

  // Content Security Policy implementation
  private implementContentSecurityPolicy() {
    // If CSP isn't set via headers, implement via meta tag
    if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
      const cspMeta = document.createElement('meta')
      cspMeta.httpEquiv = 'Content-Security-Policy'
      cspMeta.content = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
        "base-uri 'self'",
        "form-action 'self'"
      ].join('; ') // Removed frame-ancestors as it's not supported in meta tags
      
      document.head.appendChild(cspMeta)
    }

    // Monitor CSP violations
    document.addEventListener('securitypolicyviolation', (e) => {
      securityService.logSecurityEvent({
        type: 'csp_violation' as any,
        severity: 'high',
        description: `CSP violation: ${e.violatedDirective}`,
        metadata: {
          blockedURI: e.blockedURI,
          violatedDirective: e.violatedDirective,
          originalPolicy: e.originalPolicy
        },
        timestamp: new Date()
      })
    })
  }

  // Prevent data exfiltration
  private preventDataExfiltration() {
    // Monitor for suspicious outbound requests
    const originalFetch = window.fetch
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      const domain = new URL(url).hostname

      // Check if domain is trusted
      if (!this.trustedDomains.has(domain) && !domain.includes('localhost')) {
        securityService.logSecurityEvent({
          type: 'suspicious_network_activity' as any,
          severity: 'high',
          description: `Suspicious outbound request to untrusted domain: ${domain}`,
          metadata: { url, method: init?.method || 'GET' },
          timestamp: new Date()
        })

        // In production, block untrusted domains
        if (process.env.NODE_ENV === 'production') {
          throw new Error(`Blocked request to untrusted domain: ${domain}`)
        }
      }

      // Check for data exfiltration patterns
      if (init?.method === 'POST' && init.body) {
        const bodyStr = init.body.toString()
        if (bodyStr.length > 10000) {
          securityService.logSecurityEvent({
            type: 'data_export_anomaly' as any,
            severity: 'high',
            description: 'Large data payload detected in outbound request',
            metadata: { url, size: bodyStr.length },
            timestamp: new Date()
          })
        }
      }

      return originalFetch.call(this, input, init)
    }

    // Override XMLHttpRequest
    const originalXHROpen = XMLHttpRequest.prototype.open
    XMLHttpRequest.prototype.open = function(method: string, url: string) {
      const domain = new URL(url, window.location.origin).hostname
      
      if (!this.trustedDomains.has(domain) && !domain.includes('localhost')) {
        securityService.logSecurityEvent({
          type: 'suspicious_network_activity' as any,
          severity: 'medium',
          description: `XMLHttpRequest to untrusted domain: ${domain}`,
          metadata: { url, method },
          timestamp: new Date()
        })
      }

      return originalXHROpen.apply(this, arguments as any)
    }.bind(this)
  }

  // Harden localStorage usage
  private hardenLocalStorage() {
    const sensitiveKeys = ['password', 'token', 'secret', 'key', 'auth', 'session']
    
    // Override localStorage.setItem
    const originalSetItem = localStorage.setItem
    localStorage.setItem = function(key: string, value: string) {
      // Check for sensitive data
      const isSensitive = sensitiveKeys.some(pattern => 
        key.toLowerCase().includes(pattern) || 
        value.toLowerCase().includes(pattern)
      )

      if (isSensitive) {
        securityService.logSecurityEvent({
          type: 'pii_exposure_risk' as any,
          severity: 'high',
          description: `Sensitive data stored in localStorage: ${key}`,
          metadata: { key, hasValue: !!value },
          timestamp: new Date()
        })

        // In production, encrypt sensitive data
        if (process.env.NODE_ENV === 'production') {
          value = btoa(value) // Basic encoding - use proper encryption in real apps
        }
      }

      return originalSetItem.call(this, key, value)
    }

    // Periodic cleanup of localStorage
    setInterval(() => {
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        try {
          const value = localStorage.getItem(key)
          if (value && value.length > 50000) { // Large values might be attacks
            securityService.logSecurityEvent({
              type: 'suspicious_network_activity' as any,
              severity: 'medium',
              description: `Unusually large localStorage entry: ${key}`,
              metadata: { key, size: value.length },
              timestamp: new Date()
            })
          }
        } catch (e) {
          // Remove corrupted entries
          localStorage.removeItem(key)
        }
      })
    }, 60000) // Every minute
  }

  // Prevent prototype pollution
  private preventPrototypePollution() {
    // Freeze critical prototypes
    const prototypesToFreeze = [
      Object.prototype,
      Array.prototype,
      Function.prototype,
      String.prototype,
      Number.prototype
    ]

    prototypesToFreeze.forEach(proto => {
      Object.freeze(proto)
    })

    // Override JSON.parse to detect prototype pollution attempts
    const originalJSONParse = JSON.parse
    JSON.parse = function(text: string, reviver?: any) {
      const result = originalJSONParse.call(this, text, reviver)
      
      // Check for prototype pollution patterns
      if (typeof result === 'object' && result !== null) {
        const dangerousKeys = ['__proto__', 'constructor', 'prototype']
        const checkForPollution = (obj: any, path = '') => {
          Object.keys(obj).forEach(key => {
            if (dangerousKeys.includes(key)) {
              securityService.logSecurityEvent({
                type: 'suspicious_script_execution' as any,
                severity: 'critical',
                description: `Prototype pollution attempt detected: ${path}.${key}`,
                metadata: { key, path, value: typeof obj[key] },
                timestamp: new Date()
              })
              
              // Remove dangerous property
              delete obj[key]
            }
            
            if (typeof obj[key] === 'object' && obj[key] !== null) {
              checkForPollution(obj[key], `${path}.${key}`)
            }
          })
        }
        
        checkForPollution(result)
      }
      
      return result
    }
  }

  // Integrity checks
  private implementIntegrityChecks() {
    // Check for script tampering
    const scripts = document.querySelectorAll('script[src]')
    const scriptHashes = new Map()

    scripts.forEach(script => {
      const src = script.getAttribute('src')
      if (src && src.startsWith('/')) { // Only check our own scripts
        // In a real implementation, you'd have pre-computed hashes
        scriptHashes.set(src, this.generateHashPlaceholder(src))
      }
    })

    // Periodically verify script integrity
    setInterval(() => {
      // This is a simplified check - in production, use Subresource Integrity
      const currentScripts = document.querySelectorAll('script[src]')
      if (currentScripts.length !== scripts.length) {
        securityService.logSecurityEvent({
          type: 'suspicious_script_execution' as any,
          severity: 'high',
          description: 'Script count mismatch - potential script injection',
          metadata: { 
            original: scripts.length, 
            current: currentScripts.length 
          },
          timestamp: new Date()
        })
      }
    }, 30000)
  }

  // Security headers via JavaScript (fallback)
  private setupSecurityHeaders() {
    // Referrer Policy
    if (!document.querySelector('meta[name="referrer"]')) {
      const referrerMeta = document.createElement('meta')
      referrerMeta.name = 'referrer'
      referrerMeta.content = 'strict-origin-when-cross-origin'
      document.head.appendChild(referrerMeta)
    }

    // Permissions Policy
    if (!document.querySelector('meta[http-equiv="Permissions-Policy"]')) {
      const permissionsMeta = document.createElement('meta')
      permissionsMeta.httpEquiv = 'Permissions-Policy'
      permissionsMeta.content = 'camera=(), microphone=(), geolocation=(), payment=()'
      document.head.appendChild(permissionsMeta)
    }
  }

  // Prevent tab nabbing
  private preventTabNabbing() {
    // Override window.open
    const originalWindowOpen = window.open
    window.open = function(url?: string, target?: string, features?: string) {
      if (url && target === '_blank') {
        // Add rel="noopener noreferrer" equivalent
        const newWindow = originalWindowOpen.call(this, url, target, features)
        if (newWindow) {
          newWindow.opener = null
        }
        return newWindow
      }
      return originalWindowOpen.call(this, url, target, features)
    }

    // Fix existing links
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A') {
        const link = target as HTMLAnchorElement
        if (link.target === '_blank' && !link.rel.includes('noopener')) {
          link.rel = link.rel ? `${link.rel} noopener noreferrer` : 'noopener noreferrer'
        }
      }
    })
  }

  // Harden event listeners
  private hardenEventListeners() {
    // Override addEventListener to monitor for suspicious listeners
    const originalAddEventListener = EventTarget.prototype.addEventListener
    EventTarget.prototype.addEventListener = function(type: string, listener: any, options?: any) {
      // Monitor for potentially malicious event listeners
      const suspiciousEvents = ['beforeunload', 'unload', 'pagehide', 'keydown', 'keyup', 'keypress']
      if (suspiciousEvents.includes(type)) {
        securityService.logSecurityEvent({
          type: 'suspicious_script_execution' as any,
          severity: 'low',
          description: `Potentially suspicious event listener added: ${type}`,
          metadata: { eventType: type, target: this.constructor.name },
          timestamp: new Date()
        })
      }

      return originalAddEventListener.call(this, type, listener, options)
    }
  }

  // Prevent DOM clobbering
  private preventDOMClobbering() {
    // Protect important global variables
    const protectedGlobals = ['document', 'location', 'history', 'navigator'] // Exclude 'window' as it can't be redefined
    
    protectedGlobals.forEach(globalName => {
      try {
        const descriptor = Object.getOwnPropertyDescriptor(window, globalName)
        if (!descriptor || descriptor.configurable) {
          Object.defineProperty(window, globalName, {
            value: (window as any)[globalName],
            writable: false,
            configurable: false
          })
        }
      } catch (error) {
        // Skip properties that can't be redefined
        logger.debug(`Skipping protection of non-configurable property: ${globalName}`)
      }
    })

    // Monitor for DOM clobbering attempts
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element
            const id = element.getAttribute('id')
            const name = element.getAttribute('name')
            
            if (id && protectedGlobals.includes(id)) {
              securityService.logSecurityEvent({
                type: 'xss_attempt' as any,
                severity: 'high',
                description: `DOM clobbering attempt detected: element with id "${id}"`,
                metadata: { id, tagName: element.tagName },
                timestamp: new Date()
              })
              
              // Remove the dangerous attribute
              element.removeAttribute('id')
            }
            
            if (name && protectedGlobals.includes(name)) {
              securityService.logSecurityEvent({
                type: 'xss_attempt' as any,
                severity: 'high',
                description: `DOM clobbering attempt detected: element with name "${name}"`,
                metadata: { name, tagName: element.tagName },
                timestamp: new Date()
              })
              
              element.removeAttribute('name')
            }
          }
        })
      })
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id', 'name']
    })
  }

  // Implement referrer policy
  private implementReferrerPolicy() {
    // Set referrer policy for all outbound links
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A') {
        const link = target as HTMLAnchorElement
        if (link.hostname !== window.location.hostname) {
          link.referrerPolicy = 'no-referrer'
        }
      }
    })
  }

  // Helper methods
  private sanitizeHTML(html: string): string {
    // Simple HTML sanitization - in production, use DOMPurify
    return html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, '')
      .replace(/<object[^>]*>[\s\S]*?<\/object>/gi, '')
      .replace(/<embed[^>]*>/gi, '')
      .replace(/<link[^>]*>/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/data:/gi, '')
  }

  private generateSecureToken(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
  }

  private generateHashPlaceholder(src: string): string {
    // In a real implementation, generate actual hashes
    return btoa(src).substring(0, 16)
  }

  // Cleanup method
  destroy() {
    this.originalFunctions.forEach((originalFn, key) => {
      // Restore original functions if needed
      // This is complex and depends on what was overridden
    })
    this.isInitialized = false
  }
}

// Export singleton
export const securityHardening = SecurityHardening.getInstance()
export default securityHardening