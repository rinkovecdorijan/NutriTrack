import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { securityService, SecurityEvent } from '../../services/securityService'
import { vulnerabilityScanner, ScanResult } from '../../utils/vulnerabilityScanner'
import { logger } from '../../utils/errorHandler'

interface SecurityContextType {
  securityEvents: SecurityEvent[]
  vulnerabilities: ScanResult | null
  isSecurityScanRunning: boolean
  performSecurityScan: () => Promise<void>
  validateInput: (input: string, context?: string) => { isValid: boolean; threats: string[] }
  sanitizeInput: (input: string) => string
  logSecurityEvent: (event: Omit<SecurityEvent, 'timestamp'>) => void
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined)

interface SecurityProviderProps {
  children: ReactNode
  enableAutoScan?: boolean
  scanInterval?: number
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({
  children,
  enableAutoScan = true,
  scanInterval = 300000 // 5 minutes
}) => {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([])
  const [vulnerabilities, setVulnerabilities] = useState<ScanResult | null>(null)
  const [isSecurityScanRunning, setIsSecurityScanRunning] = useState(false)

  // Initialize security monitoring
  useEffect(() => {
    logger.info('Security provider initialized')

    // Perform initial security scan
    if (enableAutoScan) {
      performSecurityScan()
    }

    // Set up periodic scanning
    let intervalId: NodeJS.Timeout
    if (enableAutoScan && scanInterval > 0) {
      intervalId = setInterval(() => {
        performSecurityScan()
      }, scanInterval)
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [enableAutoScan, scanInterval])

  // Perform security scan
  const performSecurityScan = async () => {
    if (isSecurityScanRunning) {
      logger.debug('Security scan already running, skipping')
      return
    }

    setIsSecurityScanRunning(true)
    
    try {
      logger.info('Starting security scan')
      const result = await vulnerabilityScanner.performScan()
      setVulnerabilities(result)
      
      // Log critical and high severity vulnerabilities
      const criticalVulns = result.vulnerabilities.filter(v => 
        v.severity === 'critical' || v.severity === 'high'
      )
      
      if (criticalVulns.length > 0) {
        logger.warn('Critical security vulnerabilities detected', {
          count: criticalVulns.length,
          vulnerabilities: criticalVulns.map(v => ({
            id: v.id,
            severity: v.severity,
            title: v.title
          }))
        })
      }
      
      logger.info('Security scan completed', {
        totalVulnerabilities: result.totalVulnerabilities,
        summary: result.summary,
        duration: result.scanDuration
      })
    } catch (error) {
      logger.error('Security scan failed', error instanceof Error ? error : new Error(String(error)))
    } finally {
      setIsSecurityScanRunning(false)
    }
  }

  // Validate input using security service
  const validateInput = (input: string, context?: string) => {
    return securityService.validateInput(input, context)
  }

  // Sanitize input using security service
  const sanitizeInput = (input: string) => {
    return securityService.sanitizeInput(input)
  }

  // Log security event
  const logSecurityEvent = (event: Omit<SecurityEvent, 'timestamp'>) => {
    const fullEvent: SecurityEvent = {
      ...event,
      timestamp: new Date(),
      userAgent: navigator.userAgent
    }
    
    setSecurityEvents(prev => [...prev.slice(-99), fullEvent]) // Keep last 100 events
    
    // Log through security service (which will handle reporting)
    // This is a simplified approach - in practice you'd call the security service directly
    logger.warn(`Security event: ${event.type}`, { securityEvent: fullEvent })
  }

  const contextValue: SecurityContextType = {
    securityEvents,
    vulnerabilities,
    isSecurityScanRunning,
    performSecurityScan,
    validateInput,
    sanitizeInput,
    logSecurityEvent
  }

  return (
    <SecurityContext.Provider value={contextValue}>
      {children}
    </SecurityContext.Provider>
  )
}

// Hook to use security context
export const useSecurity = (): SecurityContextType => {
  const context = useContext(SecurityContext)
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider')
  }
  return context
}

// Higher-order component to add security validation to inputs
export function withInputSecurity<P extends { value?: string; onChange?: (value: string) => void }>(
  Component: React.ComponentType<P>
) {
  const SecureComponent = (props: P) => {
    const { validateInput, sanitizeInput, logSecurityEvent } = useSecurity()
    
    const handleChange = (value: string) => {
      // Validate input
      const validation = validateInput(value, Component.displayName || Component.name)
      
      if (!validation.isValid) {
        // Log security event
        logSecurityEvent({
          type: 'invalid_input_detected' as any,
          severity: 'medium',
          description: `Invalid input detected in ${Component.displayName || Component.name}`,
          metadata: {
            component: Component.displayName || Component.name,
            threats: validation.threats,
            inputLength: value.length
          }
        })
        
        // Sanitize the input
        value = sanitizeInput(value)
      }
      
      // Call original onChange if provided
      if (props.onChange) {
        props.onChange(value)
      }
    }

    return (
      <Component
        {...props}
        onChange={handleChange}
      />
    )
  }

  SecureComponent.displayName = `withInputSecurity(${Component.displayName || Component.name})`
  return SecureComponent
}

// Security monitoring component for development
export const SecurityMonitor: React.FC = () => {
  const { securityEvents, vulnerabilities, isSecurityScanRunning, performSecurityScan } = useSecurity()

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 rounded-lg p-4 max-w-sm z-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-red-800">Security Monitor</h3>
        <button
          onClick={performSecurityScan}
          disabled={isSecurityScanRunning}
          className="text-xs bg-red-100 hover:bg-red-200 px-2 py-1 rounded"
        >
          {isSecurityScanRunning ? 'Scanning...' : 'Scan'}
        </button>
      </div>
      
      <div className="text-xs text-red-700 space-y-1">
        <div>Events: {securityEvents.length}</div>
        {vulnerabilities && (
          <div>
            Vulnerabilities: {vulnerabilities.totalVulnerabilities}
            {vulnerabilities.summary.critical > 0 && (
              <span className="ml-1 text-red-600 font-bold">
                ({vulnerabilities.summary.critical} critical)
              </span>
            )}
          </div>
        )}
      </div>
      
      {securityEvents.length > 0 && (
        <details className="mt-2">
          <summary className="text-xs cursor-pointer">Recent Events</summary>
          <div className="mt-1 max-h-32 overflow-y-auto">
            {securityEvents.slice(-5).map((event, index) => (
              <div key={index} className="text-xs p-1 bg-red-100 rounded mb-1">
                <div className="font-medium">{event.type}</div>
                <div className="text-red-600">{event.description}</div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

export default SecurityProvider