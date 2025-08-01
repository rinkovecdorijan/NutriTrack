import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Sparkles, ArrowLeft, Check } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'

const RegisterPage = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { signUp, signInWithGoogle, user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate('/onboarding', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    if (name.trim().length < 2) {
      toast.error('Please enter your full name')
      return
    }

    setLoading(true)

    const { error } = await signUp(email, password, name)
    
    if (error) {
      toast.error(error.message || 'Failed to create account')
    } else {
      toast.success('Account created successfully! Welcome!')
      // New users always need onboarding
      navigate('/onboarding')
    }
    
    setLoading(false)
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    const { error } = await signInWithGoogle()
    
    if (error) {
      toast.error(error.message || 'Failed to sign in with Google')
    }
    
    setLoading(false)
  }

  const passwordStrength = password.length >= 6 ? 'strong' : password.length >= 4 ? 'medium' : 'weak';
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 flex items-center justify-center px-6 relative overflow-hidden py-12">
      {/* Background Elements */}
      <div className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-r from-green-200 to-blue-200 rounded-full opacity-30 animate-pulse"></div>
      <div className="absolute bottom-20 left-20 w-28 h-28 bg-gradient-to-r from-blue-200 to-green-200 rounded-full opacity-25 animate-bounce"></div>
      <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-gradient-to-r from-green-300 to-blue-300 rounded-full opacity-20"></div>
      
      <div className="w-full max-w-lg relative">
        {/* Back Button */}
        <Link 
          to="/" 
          className="inline-flex items-center text-gray-600 hover:text-green-600 transition-colors mb-8"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to home
        </Link>

        <div className="text-center mb-10">
          <div className="inline-flex items-center space-x-3 mb-8">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center">
              <Sparkles size={24} className="text-white" />
            </div>
            <span className="text-3xl font-bold text-gradient">NutriTrack</span>
          </div>
          
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-100 to-blue-100 text-green-800 rounded-full px-4 py-2 shadow-sm mb-6 border border-green-200">
            <Sparkles size={16} className="text-green-600" />
            <span className="font-medium text-sm">Start your transformation</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-green-600 via-blue-600 to-green-500 bg-clip-text text-transparent">
              Begin Your Journey
            </span>
          </h1>
          <p className="text-gray-600 text-lg">Create your free account and get personalized nutrition in minutes</p>
        </div>

        <div className="card p-8 animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`input peer placeholder-transparent ${name ? 'pt-6' : ''}`}
                placeholder="Enter your full name"
                id="name"
                required
              />
              <label 
                htmlFor="name"
                className={`absolute left-4 text-gray-500 pointer-events-none transition-all duration-200 ${
                  name || document.activeElement?.id === 'name'
                    ? 'top-2 text-xs text-blue-600 font-medium' 
                    : 'top-1/2 -translate-y-1/2 text-base'
                }`}
              >
                Full name
              </label>
            </div>

            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input peer placeholder-transparent ${email ? 'pt-6' : ''}`}
                placeholder="your@email.com"
                id="email-register"
                required
              />
              <label 
                htmlFor="email-register"
                className={`absolute left-4 text-gray-500 pointer-events-none transition-all duration-200 ${
                  email || document.activeElement?.id === 'email-register'
                    ? 'top-2 text-xs text-blue-600 font-medium' 
                    : 'top-1/2 -translate-y-1/2 text-base'
                }`}
              >
                Email address
              </label>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`input peer placeholder-transparent pr-12 ${password ? 'pt-6' : ''}`}
                placeholder="Create a secure password"
                id="password-register"
                required
                minLength={6}
              />
              <label 
                htmlFor="password-register"
                className={`absolute left-4 text-gray-500 pointer-events-none transition-all duration-200 ${
                  password || document.activeElement?.id === 'password-register'
                    ? 'top-2 text-xs text-blue-600 font-medium' 
                    : 'top-1/2 -translate-y-1/2 text-base'
                }`}
              >
                Create password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-600 transition-colors interactive-element"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              
              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-3 animate-fade-in">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1 flex-1">
                      <div className={`progress-bar h-1 flex-1 ${
                        passwordStrength === 'weak' ? 'progress-bar-warning' : ''
                      }`}>
                        <div className={`progress-fill h-full ${
                          passwordStrength === 'weak' ? 'w-full' : 'w-0'
                        }`}></div>
                      </div>
                      <div className={`progress-bar h-1 flex-1 ${
                        passwordStrength === 'medium' || passwordStrength === 'strong' ? 'progress-bar-warning' : ''
                      }`}>
                        <div className={`progress-fill h-full ${
                          passwordStrength === 'medium' || passwordStrength === 'strong' ? 'w-full' : 'w-0'
                        }`}></div>
                      </div>
                      <div className={`progress-bar h-1 flex-1 ${
                        passwordStrength === 'strong' ? 'progress-bar-success' : ''
                      }`}>
                        <div className={`progress-fill h-full ${
                          passwordStrength === 'strong' ? 'w-full' : 'w-0'
                        }`}></div>
                      </div>
                    </div>
                    <span className={`text-xs font-medium animate-fade-in ${
                      passwordStrength === 'strong' ? 'text-green-600' : 
                      passwordStrength === 'medium' ? 'text-orange-600' : 'text-red-600'
                    }`}>
                      {passwordStrength === 'strong' ? 'Strong' : 
                       passwordStrength === 'medium' ? 'Fair' : 'Weak'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`input peer placeholder-transparent pr-16 ${
                  confirmPassword ? 'pt-6' : ''
                } ${
                  confirmPassword && passwordsMatch ? 'border-green-300 focus:border-green-500' : 
                  confirmPassword && !passwordsMatch ? 'border-red-300 focus:border-red-500' : ''
                }`}
                placeholder="Confirm your password"
                id="confirm-password"
                required
              />
              <label 
                htmlFor="confirm-password"
                className={`absolute left-4 text-gray-500 pointer-events-none transition-all duration-200 ${
                  confirmPassword || document.activeElement?.id === 'confirm-password'
                    ? 'top-2 text-xs text-blue-600 font-medium' 
                    : 'top-1/2 -translate-y-1/2 text-base'
                }`}
              >
                Confirm password
              </label>
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-green-600 transition-colors interactive-element"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              
              {/* Password Match Indicator */}
              {confirmPassword && (
                <div className="absolute right-12 top-1/2 transform -translate-y-1/2 animate-scale-in">
                  {passwordsMatch ? (
                    <Check size={16} className="text-green-500" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-red-300 animate-wiggle"></div>
                  )}
                </div>
              )}
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="loading-dots mr-2">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  Creating your account...
                </div>
              ) : (
                'Create your free account'
              )}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn btn-secondary w-full mt-4 flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-green-600 hover:text-green-700 transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
            By creating an account, you agree to our{' '}
            <span className="text-green-600 hover:text-green-700 cursor-pointer font-medium">Terms of Service</span> and{' '}
            <span className="text-green-600 hover:text-green-700 cursor-pointer font-medium">Privacy Policy</span>
          </p>
        </div>

        <div className="flex items-center justify-center mt-6 text-sm text-gray-500">
          <Sparkles size={16} className="text-green-500 mr-2" />
          <span>Free forever • AI-powered • 2-minute setup</span>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage