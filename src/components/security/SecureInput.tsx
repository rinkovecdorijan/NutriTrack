import React, { useState, useEffect, forwardRef, InputHTMLAttributes } from 'react'
import { AlertTriangle, Shield, ShieldCheck } from 'lucide-react'
import { useSecurity } from './SecurityProvider'

interface SecureInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string
  onChange?: (value: string, isValid: boolean) => void
  validationContext?: string
  enableSanitization?: boolean
  showSecurityStatus?: boolean
  maxLength?: number
  allowedPatterns?: RegExp[]
  blockedPatterns?: RegExp[]
  customValidator?: (value: string) => { isValid: boolean; message?: string }
}

export const SecureInput = forwardRef<HTMLInputElement, SecureInputProps>(({
  value = '',
  onChange,
  validationContext,
  enableSanitization = true,
  showSecurityStatus = false,
  maxLength = 1000,
  allowedPatterns = [],
  blockedPatterns = [],
  customValidator,
  className = '',
  type = 'text',
  ...props
}, ref) => {
  const { validateInput, sanitizeInput, logSecurityEvent } = useSecurity()
  const [inputValue, setInputValue] = useState(value)
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean
    threats: string[]
    message?: string
  }>({ isValid: true, threats: [] })
  const [isFocused, setIsFocused] = useState(false)

  // Update internal value when prop changes
  useEffect(() => {
    setInputValue(value)
  }, [value])

  // Validate input
  const performValidation = (inputValue: string) => {
    let isValid = true
    let threats: string[] = []
    let message: string | undefined

    // Basic security validation
    const securityValidation = validateInput(inputValue, validationContext)
    if (!securityValidation.isValid) {
      isValid = false
      threats = securityValidation.threats
    }

    // Length validation
    if (inputValue.length > maxLength) {
      isValid = false
      threats.push('excessive_length')
      message = `Input too long (max ${maxLength} characters)`
    }

    // Pattern validation
    if (allowedPatterns.length > 0) {
      const matchesAllowed = allowedPatterns.some(pattern => pattern.test(inputValue))
      if (!matchesAllowed && inputValue.length > 0) {
        isValid = false
        threats.push('invalid_format')
        message = 'Input format not allowed'
      }
    }

    if (blockedPatterns.length > 0) {
      const matchesBlocked = blockedPatterns.some(pattern => pattern.test(inputValue))
      if (matchesBlocked) {
        isValid = false
        threats.push('blocked_pattern')
        message = 'Input contains blocked content'
      }
    }

    // Custom validation
    if (customValidator) {
      const customResult = customValidator(inputValue)
      if (!customResult.isValid) {
        isValid = false
        threats.push('custom_validation_failed')
        message = customResult.message || 'Custom validation failed'
      }
    }

    return { isValid, threats, message }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value

    // Perform validation
    const validation = performValidation(newValue)
    setValidationResult(validation)

    // Log security events
    if (!validation.isValid) {
      logSecurityEvent({
        type: 'invalid_input_detected' as any,
        severity: validation.threats.includes('xss') || validation.threats.includes('sql_injection') ? 'high' : 'medium',
        description: `Invalid input in ${validationContext || 'input field'}`,
        metadata: {
          threats: validation.threats,
          inputLength: newValue.length,
          context: validationContext
        }
      })
    }

    // Sanitize if enabled and validation failed
    if (enableSanitization && !validation.isValid) {
      const originalLength = newValue.length
      newValue = sanitizeInput(newValue)
      
      if (newValue.length !== originalLength) {
        logSecurityEvent({
          type: 'invalid_input_detected' as any,
          severity: 'medium',
          description: 'Input was sanitized',
          metadata: {
            originalLength,
            sanitizedLength: newValue.length,
            context: validationContext
          }
        })
      }
    }

    setInputValue(newValue)
    
    // Call parent onChange
    if (onChange) {
      onChange(newValue, validation.isValid)
    }
  }

  const getSecurityStatusIcon = () => {
    if (!showSecurityStatus || inputValue.length === 0) return null

    if (validationResult.isValid) {
      return <ShieldCheck className="w-4 h-4 text-green-500" />
    } else if (validationResult.threats.some(t => ['xss', 'sql_injection', 'command_injection'].includes(t))) {
      return <AlertTriangle className="w-4 h-4 text-red-500" />
    } else {
      return <Shield className="w-4 h-4 text-yellow-500" />
    }
  }

  const getInputClassName = () => {
    let baseClassName = 'block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm'
    
    if (!validationResult.isValid) {
      baseClassName += ' border-red-300 focus:border-red-500 focus:ring-red-500'
    } else if (validationResult.isValid && inputValue.length > 0) {
      baseClassName += ' border-green-300 focus:border-green-500 focus:ring-green-500'
    }
    
    return `${baseClassName} ${className}`
  }

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={ref}
          type={type}
          value={inputValue}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={maxLength}
          className={getInputClassName()}
          {...props}
        />
        
        {showSecurityStatus && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {getSecurityStatusIcon()}
          </div>
        )}
      </div>
      
      {/* Validation feedback */}
      {(!validationResult.isValid || (isFocused && showSecurityStatus)) && (
        <div className="mt-1">
          {!validationResult.isValid && (
            <p className="text-sm text-red-600">
              {validationResult.message || 'Input contains invalid content'}
            </p>
          )}
          
          {isFocused && showSecurityStatus && validationResult.threats.length > 0 && (
            <div className="text-xs text-red-500">
              Detected threats: {validationResult.threats.join(', ')}
            </div>
          )}
          
          {isFocused && showSecurityStatus && inputValue.length > maxLength * 0.9 && (
            <div className="text-xs text-yellow-600">
              {maxLength - inputValue.length} characters remaining
            </div>
          )}
        </div>
      )}
    </div>
  )
})

SecureInput.displayName = 'SecureInput'

// Secure TextArea component
interface SecureTextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  value?: string
  onChange?: (value: string, isValid: boolean) => void
  validationContext?: string
  enableSanitization?: boolean
  showSecurityStatus?: boolean
  maxLength?: number
  allowedPatterns?: RegExp[]
  blockedPatterns?: RegExp[]
  customValidator?: (value: string) => { isValid: boolean; message?: string }
}

export const SecureTextArea = forwardRef<HTMLTextAreaElement, SecureTextAreaProps>(({
  value = '',
  onChange,
  validationContext,
  enableSanitization = true,
  showSecurityStatus = false,
  maxLength = 5000,
  allowedPatterns = [],
  blockedPatterns = [],
  customValidator,
  className = '',
  rows = 4,
  ...props
}, ref) => {
  const { validateInput, sanitizeInput, logSecurityEvent } = useSecurity()
  const [inputValue, setInputValue] = useState(value)
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean
    threats: string[]
    message?: string
  }>({ isValid: true, threats: [] })

  // Similar validation logic as SecureInput
  const performValidation = (inputValue: string) => {
    let isValid = true
    let threats: string[] = []
    let message: string | undefined

    const securityValidation = validateInput(inputValue, validationContext)
    if (!securityValidation.isValid) {
      isValid = false
      threats = securityValidation.threats
    }

    if (inputValue.length > maxLength) {
      isValid = false
      threats.push('excessive_length')
      message = `Input too long (max ${maxLength} characters)`
    }

    if (allowedPatterns.length > 0) {
      const matchesAllowed = allowedPatterns.some(pattern => pattern.test(inputValue))
      if (!matchesAllowed && inputValue.length > 0) {
        isValid = false
        threats.push('invalid_format')
        message = 'Input format not allowed'
      }
    }

    if (blockedPatterns.length > 0) {
      const matchesBlocked = blockedPatterns.some(pattern => pattern.test(inputValue))
      if (matchesBlocked) {
        isValid = false
        threats.push('blocked_pattern')
        message = 'Input contains blocked content'
      }
    }

    if (customValidator) {
      const customResult = customValidator(inputValue)
      if (!customResult.isValid) {
        isValid = false
        threats.push('custom_validation_failed')
        message = customResult.message || 'Custom validation failed'
      }
    }

    return { isValid, threats, message }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newValue = e.target.value

    const validation = performValidation(newValue)
    setValidationResult(validation)

    if (!validation.isValid) {
      logSecurityEvent({
        type: 'invalid_input_detected' as any,
        severity: validation.threats.includes('xss') || validation.threats.includes('sql_injection') ? 'high' : 'medium',
        description: `Invalid input in ${validationContext || 'textarea'}`,
        metadata: {
          threats: validation.threats,
          inputLength: newValue.length,
          context: validationContext
        }
      })
    }

    if (enableSanitization && !validation.isValid) {
      newValue = sanitizeInput(newValue)
    }

    setInputValue(newValue)
    
    if (onChange) {
      onChange(newValue, validation.isValid)
    }
  }

  const getTextAreaClassName = () => {
    let baseClassName = 'block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm'
    
    if (!validationResult.isValid) {
      baseClassName += ' border-red-300 focus:border-red-500 focus:ring-red-500'
    } else if (validationResult.isValid && inputValue.length > 0) {
      baseClassName += ' border-green-300 focus:border-green-500 focus:ring-green-500'
    }
    
    return `${baseClassName} ${className}`
  }

  return (
    <div className="relative">
      <textarea
        ref={ref}
        value={inputValue}
        onChange={handleChange}
        maxLength={maxLength}
        rows={rows}
        className={getTextAreaClassName()}
        {...props}
      />
      
      {/* Character count and validation feedback */}
      <div className="mt-1 flex justify-between">
        {!validationResult.isValid && (
          <p className="text-sm text-red-600">
            {validationResult.message || 'Input contains invalid content'}
          </p>
        )}
        
        {showSecurityStatus && (
          <div className="text-xs text-gray-500">
            {inputValue.length}/{maxLength} characters
          </div>
        )}
      </div>
      
      {showSecurityStatus && validationResult.threats.length > 0 && (
        <div className="text-xs text-red-500 mt-1">
          Security threats detected: {validationResult.threats.join(', ')}
        </div>
      )}
    </div>
  )
})

SecureTextArea.displayName = 'SecureTextArea'

export default SecureInput