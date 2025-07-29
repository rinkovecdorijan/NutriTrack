import { useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { supabase } from './lib/supabase'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import MealBuilderPage from './pages/MealBuilderPage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Handle OAuth callback
    const handleAuthCallback = async () => {
      // Check if we have auth tokens in the URL hash
      if (location.hash && location.hash.includes('access_token')) {
        console.log('Detected OAuth callback with tokens')
        
        try {
          // Let Supabase process the tokens from the URL
          const { data, error } = await supabase.auth.getSession()
          
          if (error) {
            console.error('Auth session error:', error)
            navigate('/login')
            return
          }

          if (data.session) {
            console.log('OAuth session established successfully')
            // Clean up the URL and redirect to dashboard
            navigate('/dashboard', { replace: true })
          } else {
            console.log('No session found, redirecting to login')
            navigate('/login')
          }
        } catch (error) {
          console.error('OAuth callback error:', error)
          navigate('/login')
        }
      }
    }

    handleAuthCallback()
  }, [location.hash, navigate])
  return (
    <div className="min-h-screen gradient-bg">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected Routes */}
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