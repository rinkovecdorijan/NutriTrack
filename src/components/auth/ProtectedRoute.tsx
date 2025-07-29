import { ReactNode, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'

interface ProtectedRouteProps {
  children: ReactNode
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuthStore()
  const [initialLoading, setInitialLoading] = useState(true)

  // Give a brief moment for auth state to initialize after OAuth redirect
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false)
    }, 1000) // 1 second delay to allow auth state to settle

    return () => clearTimeout(timer)
  }, [])

  // Show loading during initial check or while auth is loading
  if (loading || initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-bg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If no user after loading is complete, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute 