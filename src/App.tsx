import { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './stores/authStore'
import { errorHandler, logger } from './utils/errorHandler'
import { identifyUser, trackPage } from './services/analyticsService'
import { CriticalErrorBoundary } from './components/common/ErrorBoundary'
import ProtectedRoute from './components/auth/ProtectedRoute'
import LoadingSpinner from './components/common/LoadingSpinner'
import { SecurityProvider, SecurityMonitor } from './components/security/SecurityProvider'
import { securityHardening } from './utils/securityHardening'
import { ThemeProvider } from './contexts/ThemeContext'

// Lazy load pages for better performance
const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'))
const MainAppPage = lazy(() => import('./pages/MainAppPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading } = useAuthStore()

  useEffect(() => {
    // Initialize security hardening measures
    securityHardening.initialize()
    
    // Initialize error handler with user context
    if (user) {
      errorHandler.setUser(user.id)
      identifyUser(user.id, {
        email: user.email,
        signupDate: new Date(user.created_at)
      })
      logger.info('User session initialized', { userId: user.id })
    }
  }, [user])

  useEffect(() => {
    // Track page views
    const pageName = location.pathname.replace('/', '') || 'home'
    trackPage(pageName, { 
      path: location.pathname,
      search: location.search 
    })
  }, [location])

  useEffect(() => {
    // Handle OAuth callback and smart routing
    const handleAuthCallback = async () => {
      try {
        // Check if we have auth tokens in the URL hash (OAuth callback)
        if (location.hash && location.hash.includes('access_token')) {
          logger.info('OAuth callback detected', { hash: location.hash.substring(0, 50) })
          
          // Let the authStore handle the token processing
          await new Promise(resolve => setTimeout(resolve, 1000))
          return
        }

        // If user is authenticated and on root path, check if they need onboarding
        if (user && !loading && location.pathname === '/') {
          // Check if user has completed onboarding by looking for profile data
          const hasProfile = user.user_metadata?.onboarding_completed
          if (hasProfile) {
            navigate('/app', { replace: true })
          } else {
            navigate('/onboarding', { replace: true })
          }
        }
      } catch (error) {
        logger.error('Auth callback error', error instanceof Error ? error : new Error(String(error)))
      }
    }

    handleAuthCallback()
  }, [user, loading, location.pathname, location.hash, navigate])
  return (
    <CriticalErrorBoundary>
      <ThemeProvider>
        <SecurityProvider enableAutoScan={true} scanInterval={300000}>
          <div className="min-h-screen bg-primary">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route path="/onboarding" element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              } />
              <Route path="/app" element={
                <ProtectedRoute>
                  <MainAppPage />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              
              {/* 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          
          {/* Security Monitor - only shows in development */}
          <SecurityMonitor />
          
          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#27ae60',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#e74c3c',
                  secondary: '#fff',
                },
              },
            }}
          />
          </div>
        </SecurityProvider>
      </ThemeProvider>
    </CriticalErrorBoundary>
  )
}

export default App 