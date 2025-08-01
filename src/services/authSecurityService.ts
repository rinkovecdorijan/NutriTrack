// Advanced Authentication Security Service
// Comprehensive protection against authentication-related attacks

import { logger, ErrorType, ErrorSeverity } from '../utils/errorHandler'
import { securityService } from './securityService'

interface LoginAttempt {
  email: string
  timestamp: Date
  success: boolean
  ip?: string
  userAgent?: string
  location?: {
    country?: string
    city?: string
  }
}

interface AccountSecurity {
  email: string
  failedAttempts: number
  lastFailedAttempt?: Date
  lockoutUntil?: Date
  suspiciousActivity: boolean
  trustedDevices: string[]
  loginHistory: LoginAttempt[]
}

export class AuthSecurityService {
  private static instance: AuthSecurityService
  private accountSecurity = new Map<string, AccountSecurity>()
  private ipBanList = new Set<string>()
  private suspiciousIPs = new Map<string, number>()
  private deviceFingerprints = new Map<string, string>()

  // Security thresholds
  private readonly MAX_FAILED_ATTEMPTS = 5
  private readonly LOCKOUT_DURATION = 15 * 60 * 1000 // 15 minutes
  private readonly SUSPICIOUS_IP_THRESHOLD = 10
  private readonly MAX_LOGIN_ATTEMPTS_PER_IP = 20
  private readonly RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute

  static getInstance(): AuthSecurityService {
    if (!AuthSecurityService.instance) {
      AuthSecurityService.instance = new AuthSecurityService()
    }
    return AuthSecurityService.instance
  }

  constructor() {
    this.initializeSecurityMonitoring()
  }

  private initializeSecurityMonitoring() {
    // Clean up old data periodically
    setInterval(() => {
      this.cleanupOldData()
    }, 60 * 60 * 1000) // Every hour

    // Monitor for brute force attacks
    setInterval(() => {
      this.detectBruteForceAttacks()
    }, 5 * 60 * 1000) // Every 5 minutes
  }

  // Generate device fingerprint
  generateDeviceFingerprint(): string {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    ctx!.textBaseline = 'top'
    ctx!.font = '14px Arial'
    ctx!.fillText('Device fingerprint', 2, 2)

    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      navigator.platform,
      navigator.cookieEnabled,
      canvas.toDataURL()
    ].join('|')

    return btoa(fingerprint).substring(0, 32)
  }

  // Validate login attempt
  async validateLoginAttempt(email: string, password: string): Promise<{
    allowed: boolean
    reason?: string
    securityActions: string[]
  }> {
    const securityActions: string[] = []
    const currentTime = new Date()
    const clientIP = await this.getClientIP()
    const deviceFingerprint = this.generateDeviceFingerprint()

    // Check IP ban list
    if (this.ipBanList.has(clientIP)) {
      securityService.logSecurityEvent({
        type: 'unauthorized_access_attempt' as any,
        severity: 'high',
        description: 'Login attempt from banned IP',
        metadata: { email, ip: clientIP },
        timestamp: currentTime
      })

      return {
        allowed: false,
        reason: 'Access denied from this location',
        securityActions: ['ip_banned']
      }
    }

    // Check IP rate limiting
    const ipAttempts = this.suspiciousIPs.get(clientIP) || 0
    if (ipAttempts > this.MAX_LOGIN_ATTEMPTS_PER_IP) {
      this.ipBanList.add(clientIP)
      securityActions.push('ip_banned')

      securityService.logSecurityEvent({
        type: 'suspicious_login_pattern' as any,
        severity: 'critical',
        description: 'IP banned due to excessive login attempts',
        metadata: { ip: clientIP, attempts: ipAttempts },
        timestamp: currentTime
      })

      return {
        allowed: false,
        reason: 'Too many login attempts from this location',
        securityActions
      }
    }

    // Get or create account security record
    let accountSec = this.accountSecurity.get(email)
    if (!accountSec) {
      accountSec = {
        email,
        failedAttempts: 0,
        suspiciousActivity: false,
        trustedDevices: [],
        loginHistory: []
      }
      this.accountSecurity.set(email, accountSec)
    }

    // Check account lockout
    if (accountSec.lockoutUntil && currentTime < accountSec.lockoutUntil) {
      const remainingTime = Math.ceil((accountSec.lockoutUntil.getTime() - currentTime.getTime()) / 60000)
      
      securityService.logSecurityEvent({
        type: 'account_lockout' as any,
        severity: 'medium',
        description: 'Login attempt on locked account',
        metadata: { email, remainingMinutes: remainingTime },
        timestamp: currentTime
      })

      return {
        allowed: false,
        reason: `Account locked. Try again in ${remainingTime} minutes`,
        securityActions: ['account_locked']
      }
    }

    // Check for suspicious login patterns
    const suspiciousPatterns = this.detectSuspiciousPatterns(accountSec, clientIP, deviceFingerprint)
    if (suspiciousPatterns.length > 0) {
      securityActions.push(...suspiciousPatterns)
      accountSec.suspiciousActivity = true

      securityService.logSecurityEvent({
        type: 'suspicious_login_pattern' as any,
        severity: 'high',
        description: 'Suspicious login pattern detected',
        metadata: { email, patterns: suspiciousPatterns, ip: clientIP },
        timestamp: currentTime
      })
    }

    // Validate password strength (basic check)
    const passwordValidation = this.validatePasswordSecurity(password)
    if (!passwordValidation.isSecure) {
      securityActions.push('weak_password')
    }

    // Check for password in common breach lists (simplified)
    if (this.isCommonPassword(password)) {
      securityActions.push('common_password')
      
      securityService.logSecurityEvent({
        type: 'unauthorized_access_attempt' as any,
        severity: 'medium',
        description: 'Login attempt with commonly breached password',
        metadata: { email },
        timestamp: currentTime
      })
    }

    return {
      allowed: true,
      securityActions
    }
  }

  // Record login attempt result
  recordLoginAttempt(email: string, success: boolean, additionalData?: any) {
    const currentTime = new Date()
    const clientIP = this.getClientIP()
    const deviceFingerprint = this.generateDeviceFingerprint()

    const loginAttempt: LoginAttempt = {
      email,
      timestamp: currentTime,
      success,
      ip: clientIP,
      userAgent: navigator.userAgent,
      ...additionalData
    }

    // Update account security record
    let accountSec = this.accountSecurity.get(email)
    if (!accountSec) {
      accountSec = {
        email,
        failedAttempts: 0,
        suspiciousActivity: false,
        trustedDevices: [],
        loginHistory: []
      }
      this.accountSecurity.set(email, accountSec)
    }

    // Add to login history
    accountSec.loginHistory.push(loginAttempt)
    if (accountSec.loginHistory.length > 50) {
      accountSec.loginHistory = accountSec.loginHistory.slice(-50) // Keep last 50
    }

    if (success) {
      // Reset failed attempts on successful login
      accountSec.failedAttempts = 0
      accountSec.lockoutUntil = undefined
      accountSec.suspiciousActivity = false

      // Add device to trusted devices if not already there
      if (!accountSec.trustedDevices.includes(deviceFingerprint)) {
        accountSec.trustedDevices.push(deviceFingerprint)
        if (accountSec.trustedDevices.length > 10) {
          accountSec.trustedDevices = accountSec.trustedDevices.slice(-10) // Keep last 10
        }
      }

      securityService.logSecurityEvent({
        type: 'failed_login_attempt' as any, // This should be successful_login but using existing enum
        severity: 'low',
        description: 'Successful login',
        metadata: { email, ip: clientIP, deviceFingerprint },
        timestamp: currentTime
      })
    } else {
      // Handle failed login
      accountSec.failedAttempts++
      accountSec.lastFailedAttempt = currentTime

      // Update IP suspicious activity counter
      const ipAttempts = this.suspiciousIPs.get(clientIP) || 0
      this.suspiciousIPs.set(clientIP, ipAttempts + 1)

      // Lock account if too many failed attempts
      if (accountSec.failedAttempts >= this.MAX_FAILED_ATTEMPTS) {
        accountSec.lockoutUntil = new Date(currentTime.getTime() + this.LOCKOUT_DURATION)
        
        securityService.logSecurityEvent({
          type: 'account_lockout' as any,
          severity: 'high',
          description: 'Account locked due to failed login attempts',
          metadata: { email, attempts: accountSec.failedAttempts },
          timestamp: currentTime
        })
      }

      securityService.logSecurityEvent({
        type: 'failed_login_attempt' as any,
        severity: 'medium',
        description: 'Failed login attempt',
        metadata: { 
          email, 
          ip: clientIP, 
          totalFailedAttempts: accountSec.failedAttempts,
          deviceFingerprint
        },
        timestamp: currentTime
      })
    }
  }

  // Detect suspicious login patterns
  private detectSuspiciousPatterns(
    accountSec: AccountSecurity, 
    clientIP: string, 
    deviceFingerprint: string
  ): string[] {
    const patterns: string[] = []
    const recentHistory = accountSec.loginHistory.filter(
      attempt => Date.now() - attempt.timestamp.getTime() < 24 * 60 * 60 * 1000 // Last 24 hours
    )

    // Multiple IPs in short time
    const uniqueIPs = new Set(recentHistory.map(h => h.ip))
    if (uniqueIPs.size > 5) {
      patterns.push('multiple_ips')
    }

    // New device
    if (!accountSec.trustedDevices.includes(deviceFingerprint)) {
      patterns.push('new_device')
    }

    // Unusual time (if we had historical data)
    const currentHour = new Date().getHours()
    if (currentHour < 6 || currentHour > 23) {
      patterns.push('unusual_time')
    }

    // Rapid succession attempts
    const last5Minutes = recentHistory.filter(
      attempt => Date.now() - attempt.timestamp.getTime() < 5 * 60 * 1000
    )
    if (last5Minutes.length > 5) {
      patterns.push('rapid_attempts')
    }

    // Geographic anomaly (simplified - would need geolocation service)
    const recentIPs = recentHistory.slice(-10).map(h => h.ip)
    const uniqueRecentIPs = new Set(recentIPs)
    if (uniqueRecentIPs.size > 3) {
      patterns.push('geographic_anomaly')
    }

    return patterns
  }

  // Validate password security
  private validatePasswordSecurity(password: string): { 
    isSecure: boolean
    issues: string[]
    strength: 'weak' | 'medium' | 'strong'
  } {
    const issues: string[] = []
    let score = 0

    // Length check
    if (password.length < 8) {
      issues.push('too_short')
    } else if (password.length >= 12) {
      score += 2
    } else {
      score += 1
    }

    // Character variety
    if (!/[a-z]/.test(password)) issues.push('no_lowercase')
    else score += 1

    if (!/[A-Z]/.test(password)) issues.push('no_uppercase')
    else score += 1

    if (!/[0-9]/.test(password)) issues.push('no_numbers')
    else score += 1

    if (!/[^a-zA-Z0-9]/.test(password)) issues.push('no_special_chars')
    else score += 2

    // Common patterns
    if (/(.)\1{2,}/.test(password)) {
      issues.push('repeated_characters')
      score -= 1
    }

    if (/123|abc|qwe|asd/i.test(password)) {
      issues.push('common_sequence')
      score -= 2
    }

    // Determine strength
    let strength: 'weak' | 'medium' | 'strong'
    if (score < 3) strength = 'weak'
    else if (score < 6) strength = 'medium'
    else strength = 'strong'

    return {
      isSecure: issues.length === 0 && score >= 4,
      issues,
      strength
    }
  }

  // Check if password is commonly breached (simplified list)
  private isCommonPassword(password: string): boolean {
    const commonPasswords = [
      '123456', 'password', '123456789', '12345678', '12345',
      '111111', '1234567', 'sunshine', 'qwerty', 'iloveyou',
      'admin', 'welcome', 'monkey', 'login', 'abc123',
      'password123', 'admin123', 'letmein', 'dragon', 'master'
    ]

    return commonPasswords.includes(password.toLowerCase())
  }

  // Detect brute force attacks
  private detectBruteForceAttacks() {
    const now = Date.now()
    const fiveMinutesAgo = now - 5 * 60 * 1000

    // Check for excessive failed attempts across all accounts
    let totalFailedAttempts = 0
    let affectedAccounts = 0

    this.accountSecurity.forEach((accountSec, email) => {
      const recentFailures = accountSec.loginHistory.filter(
        attempt => !attempt.success && 
        attempt.timestamp.getTime() > fiveMinutesAgo
      )

      if (recentFailures.length > 3) {
        totalFailedAttempts += recentFailures.length
        affectedAccounts++
      }
    })

    // If we detect a coordinated attack
    if (totalFailedAttempts > 50 && affectedAccounts > 5) {
      securityService.logSecurityEvent({
        type: 'suspicious_login_pattern' as any,
        severity: 'critical',
        description: 'Possible brute force attack detected',
        metadata: { 
          totalAttempts: totalFailedAttempts,
          affectedAccounts,
          timeWindow: '5 minutes'
        },
        timestamp: new Date()
      })

      // Implement emergency measures
      this.enableEmergencyProtection()
    }
  }

  // Enable emergency protection measures
  private enableEmergencyProtection() {
    logger.warn('Emergency protection activated due to suspicious activity')

    // Temporarily increase security requirements
    this.MAX_FAILED_ATTEMPTS = 3 // Reduce from 5 to 3
    
    // Clear suspicious IP counters (they'll rebuild)
    this.suspiciousIPs.clear()

    // Log the activation
    securityService.logSecurityEvent({
      type: 'suspicious_network_activity' as any,
      severity: 'critical',
      description: 'Emergency protection measures activated',
      timestamp: new Date()
    })

    // Reset after 1 hour
    setTimeout(() => {
      this.disableEmergencyProtection()
    }, 60 * 60 * 1000)
  }

  private disableEmergencyProtection() {
    logger.info('Emergency protection deactivated')
    // Reset to normal values - these would be class properties in real implementation
  }

  // Get client IP (simplified - would use real geolocation service)
  private async getClientIP(): Promise<string> {
    try {
      // In a real app, you'd get this from your backend or a service
      return 'unknown'
    } catch {
      return 'unknown'
    }
  }

  // Clean up old data
  private cleanupOldData() {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000

    // Clean up account security data
    this.accountSecurity.forEach((accountSec, email) => {
      // Remove old login history
      accountSec.loginHistory = accountSec.loginHistory.filter(
        attempt => attempt.timestamp.getTime() > oneWeekAgo
      )

      // Remove lockouts that have expired
      if (accountSec.lockoutUntil && Date.now() > accountSec.lockoutUntil.getTime()) {
        accountSec.lockoutUntil = undefined
        accountSec.failedAttempts = 0
      }

      // Remove account record if no recent activity
      if (accountSec.loginHistory.length === 0 && !accountSec.lockoutUntil) {
        this.accountSecurity.delete(email)
      }
    })

    // Clean up IP tracking
    this.suspiciousIPs.clear() // Reset every cleanup
  }

  // Get security status for an account
  getAccountSecurityStatus(email: string): {
    isLocked: boolean
    failedAttempts: number
    lockoutUntil?: Date
    suspiciousActivity: boolean
    trustedDevices: number
    recentLoginAttempts: number
  } {
    const accountSec = this.accountSecurity.get(email)
    
    if (!accountSec) {
      return {
        isLocked: false,
        failedAttempts: 0,
        suspiciousActivity: false,
        trustedDevices: 0,
        recentLoginAttempts: 0
      }
    }

    const recentAttempts = accountSec.loginHistory.filter(
      attempt => Date.now() - attempt.timestamp.getTime() < 24 * 60 * 60 * 1000
    ).length

    return {
      isLocked: accountSec.lockoutUntil ? Date.now() < accountSec.lockoutUntil.getTime() : false,
      failedAttempts: accountSec.failedAttempts,
      lockoutUntil: accountSec.lockoutUntil,
      suspiciousActivity: accountSec.suspiciousActivity,
      trustedDevices: accountSec.trustedDevices.length,
      recentLoginAttempts: recentAttempts
    }
  }

  // Manually unlock account (admin function)
  unlockAccount(email: string): boolean {
    const accountSec = this.accountSecurity.get(email)
    if (accountSec) {
      accountSec.lockoutUntil = undefined
      accountSec.failedAttempts = 0
      accountSec.suspiciousActivity = false
      
      securityService.logSecurityEvent({
        type: 'unauthorized_access_attempt' as any, // Should be admin_action but using existing
        severity: 'medium',
        description: 'Account manually unlocked',
        metadata: { email },
        timestamp: new Date()
      })
      
      return true
    }
    return false
  }
}

// Export singleton
export const authSecurityService = AuthSecurityService.getInstance()
export default authSecurityService