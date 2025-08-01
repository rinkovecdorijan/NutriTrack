// Security Configuration
// Centralized security settings and policies

export const SECURITY_CONFIG = {
  // Authentication Security
  auth: {
    maxFailedAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    passwordMinLength: 8,
    passwordRequireSpecialChars: true,
    passwordRequireNumbers: true,
    passwordRequireUppercase: true,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
    mfaRequired: false, // Set to true for MFA enforcement
    trustedDeviceExpiry: 30 * 24 * 60 * 60 * 1000, // 30 days
  },

  // Rate Limiting
  rateLimiting: {
    loginAttempts: {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000, // 15 minutes
    },
    apiCalls: {
      maxRequests: 100,
      windowMs: 60 * 1000, // 1 minute
    },
    registration: {
      maxAttempts: 3,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
    passwordReset: {
      maxAttempts: 3,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
  },

  // Input Validation
  validation: {
    maxInputLength: 1000,
    maxPayloadSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    sanitizeInput: true,
    blockSuspiciousPatterns: true,
  },

  // Content Security Policy
  csp: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    fontSrc: ["'self'", "https://fonts.gstatic.com"],
    imgSrc: ["'self'", "data:", "https:"],
    connectSrc: ["'self'", "https://*.supabase.co", "wss://*.supabase.co"],
    frameAncestors: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
  },

  // HTTPS and Transport Security
  transport: {
    forceHttps: true,
    hstsMaxAge: 31536000, // 1 year
    hstsIncludeSubDomains: true,
    hstsPreload: true,
  },

  // Session Security
  session: {
    secure: true,
    httpOnly: true,
    sameSite: 'strict' as const,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    regenerateOnLogin: true,
  },

  // Data Protection
  dataProtection: {
    encryptSensitiveData: true,
    maskPII: true,
    logDataAccess: true,
    dataRetentionDays: 365,
    anonymizeAfterDays: 1095, // 3 years
  },

  // Monitoring and Logging
  monitoring: {
    logSecurityEvents: true,
    alertOnSuspiciousActivity: true,
    logLevel: process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
    enablePerformanceMonitoring: true,
    enableVulnerabilityScanning: true,
    scanInterval: 5 * 60 * 1000, // 5 minutes
  },

  // Trusted Domains
  trustedDomains: [
    'supabase.co',
    'supabase.com',
    'googleapis.com',
    'gstatic.com',
    'openai.com',
    'cloudflare.com',
  ],

  // Security Headers
  headers: {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'X-XSS-Protection': '1; mode=block',
  },

  // Error Handling
  errorHandling: {
    showDetailedErrors: process.env.NODE_ENV === 'development',
    logAllErrors: true,
    sanitizeErrorMessages: true,
    maxErrorLogSize: 1000,
  },

  // Development vs Production
  environment: {
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    enableDebugMode: process.env.NODE_ENV === 'development',
    enableConsoleInProduction: false,
    enableDevTools: process.env.NODE_ENV === 'development',
  },

  // Vulnerability Scanning
  scanning: {
    enableAutomaticScans: true,
    scanOnStartup: true,
    scanInterval: 5 * 60 * 1000, // 5 minutes in development, longer in production
    reportCriticalImmediately: true,
    maxVulnerabilityAge: 7 * 24 * 60 * 60 * 1000, // 1 week
  },

  // Client-side Security
  clientSecurity: {
    preventClickjacking: true,
    preventXSS: true,
    preventCSRF: true,
    preventDataExfiltration: true,
    hardenLocalStorage: true,
    preventPrototypePollution: true,
    enableIntegrityChecks: true,
  },

  // Emergency Response
  emergency: {
    enableEmergencyMode: false,
    emergencyContactEmail: 'security@yourapp.com',
    lockdownThreshold: 100, // Suspicious events before lockdown
    autoRecoveryEnabled: true,
    recoveryTimeoutMs: 60 * 60 * 1000, // 1 hour
  },
} as const

// Security feature flags
export const SECURITY_FEATURES = {
  ADVANCED_AUTHENTICATION: true,
  DEVICE_FINGERPRINTING: true,
  BEHAVIORAL_ANALYSIS: true,
  REAL_TIME_MONITORING: true,
  AUTOMATED_THREAT_RESPONSE: true,
  DATA_LOSS_PREVENTION: true,
  VULNERABILITY_SCANNING: true,
  SECURITY_HARDENING: true,
  AUDIT_LOGGING: true,
  INCIDENT_RESPONSE: true,
} as const

// Security severity levels
export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// Security event categories
export enum SecurityCategory {
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  INPUT_VALIDATION = 'input_validation',
  DATA_PROTECTION = 'data_protection',
  NETWORK_SECURITY = 'network_security',
  APPLICATION_SECURITY = 'application_security',
  INFRASTRUCTURE = 'infrastructure',
  COMPLIANCE = 'compliance',
}

// Validate security configuration
export function validateSecurityConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = []

  // Validate authentication settings
  if (SECURITY_CONFIG.auth.maxFailedAttempts < 3) {
    errors.push('maxFailedAttempts should be at least 3')
  }

  if (SECURITY_CONFIG.auth.passwordMinLength < 8) {
    errors.push('passwordMinLength should be at least 8')
  }

  // Validate rate limiting
  if (SECURITY_CONFIG.rateLimiting.loginAttempts.maxAttempts < 3) {
    errors.push('Login rate limit should allow at least 3 attempts')
  }

  // Validate payload sizes
  if (SECURITY_CONFIG.validation.maxPayloadSize > 50 * 1024 * 1024) {
    errors.push('maxPayloadSize should not exceed 50MB')
  }

  // Validate CSP settings
  if (!SECURITY_CONFIG.csp.defaultSrc.includes("'self'")) {
    errors.push("CSP default-src should include 'self'")
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Get security configuration for specific environment
export function getSecurityConfigForEnvironment(env: 'development' | 'production' | 'test') {
  const baseConfig = { ...SECURITY_CONFIG }

  switch (env) {
    case 'production':
      return {
        ...baseConfig,
        monitoring: {
          ...baseConfig.monitoring,
          logLevel: 'warn',
          scanInterval: 15 * 60 * 1000, // 15 minutes in production
        },
        errorHandling: {
          ...baseConfig.errorHandling,
          showDetailedErrors: false,
        },
        environment: {
          ...baseConfig.environment,
          isDevelopment: false,
          isProduction: true,
          enableDebugMode: false,
          enableConsoleInProduction: false,
          enableDevTools: false,
        },
      }

    case 'development':
      return {
        ...baseConfig,
        monitoring: {
          ...baseConfig.monitoring,
          logLevel: 'debug',
          scanInterval: 30 * 1000, // 30 seconds in development
        },
        errorHandling: {
          ...baseConfig.errorHandling,
          showDetailedErrors: true,
        },
      }

    case 'test':
      return {
        ...baseConfig,
        auth: {
          ...baseConfig.auth,
          maxFailedAttempts: 10, // More lenient for testing
          lockoutDuration: 1000, // Short lockout for tests
        },
        monitoring: {
          ...baseConfig.monitoring,
          logSecurityEvents: false, // Disable in tests
          enableVulnerabilityScanning: false,
        },
      }

    default:
      return baseConfig
  }
}

export default SECURITY_CONFIG