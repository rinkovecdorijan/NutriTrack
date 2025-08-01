import React, { useEffect, useRef } from 'react'
import { trackComponentRender } from '../../services/performanceService'

interface PerformanceWrapperProps {
  componentName: string
  children: React.ReactNode
  trackRender?: boolean
  trackMount?: boolean
}

const PerformanceWrapper: React.FC<PerformanceWrapperProps> = ({
  componentName,
  children,
  trackRender = true,
  trackMount = true
}) => {
  const renderStartTime = useRef<number>()
  const mountStartTime = useRef<number>()

  // Track component mount performance
  useEffect(() => {
    if (trackMount) {
      mountStartTime.current = performance.now()
      
      return () => {
        if (mountStartTime.current) {
          const mountDuration = performance.now() - mountStartTime.current
          trackComponentRender(`${componentName}_mount`, mountDuration)
        }
      }
    }
  }, [componentName, trackMount])

  // Track render performance
  if (trackRender) {
    renderStartTime.current = performance.now()
  }

  useEffect(() => {
    if (trackRender && renderStartTime.current) {
      const renderDuration = performance.now() - renderStartTime.current
      trackComponentRender(`${componentName}_render`, renderDuration)
    }
  })

  return <>{children}</>
}

// Higher-order component for easy wrapping
export function withPerformanceTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
) {
  const WrappedComponent = React.forwardRef<any, P>((props, ref) => (
    <PerformanceWrapper componentName={componentName || Component.displayName || Component.name || 'Unknown'}>
      <Component {...props} ref={ref} />
    </PerformanceWrapper>
  ))

  WrappedComponent.displayName = `withPerformanceTracking(${componentName || Component.displayName || Component.name})`
  
  return WrappedComponent
}

export default PerformanceWrapper