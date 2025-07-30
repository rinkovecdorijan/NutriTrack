import { useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './stores/authStore'
import useCostEffectiveMealPlanner from './hooks/useCostEffectiveMealPlanner'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import OnboardingPage from './pages/OnboardingPage'
import DashboardPage from './pages/DashboardPage'
import MealBuilderPage from './pages/MealBuilderPage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading } = useAuthStore()
  const { checkOnboardingStatus } = useCostEffectiveMealPlanner()

  useEffect(() => {
    // Handle OAuth callback and smart routing
    const handleAuthCallback = async () => {
      // Check if we have auth tokens in the URL hash (OAuth callback)
      if (location.hash && location.hash.includes('access_token')) {
        console.log('OAuth callback detected at:', window.location.href)
        
        // Let the authStore handle the token processing
        // We just need to wait for it to complete and then route appropriately
        await new Promise(resolve => setTimeout(resolve, 1000)) // Give auth store time to process
        return
      }

      // If user is authenticated and on root path, route them appropriately
      if (user && !loading && location.pathname === '/') {
        console.log('Authenticated user on root path, checking onboarding status')
        
        try {
          const hasCompletedOnboarding = await checkOnboardingStatus()
          
          if (hasCompletedOnboarding) {
            console.log('User has completed onboarding, redirecting to dashboard')
            navigate('/dashboard', { replace: true })
          } else {
            console.log('User needs onboarding, redirecting to onboarding')
            navigate('/onboarding', { replace: true })
          }
        } catch (error) {
          console.error('Error checking onboarding status:', error)
          // Fallback to onboarding if we can't determine status
          navigate('/onboarding', { replace: true })
        }
      }
    }

    handleAuthCallback()
  }, [user, loading, location.pathname, location.hash, navigate, checkOnboardingStatus])
  return (
    <div className="min-h-screen gradient-bg">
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
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/meal-builder" element={
          <ProtectedRoute>
            <MealBuilderPage />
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
  )
}

export default App 