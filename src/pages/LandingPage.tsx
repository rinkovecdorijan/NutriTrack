import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Utensils, Target, BarChart3, Users, ArrowRight, CheckCircle } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'

const LandingPage = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])
  const features = [
    {
      icon: <Target className="w-8 h-8 text-primary-500" />,
      title: "Smart Calorie Tracking",
      description: "Track your daily nutrition with precision. Our advanced calculator helps you monitor calories, protein, carbs, and fats."
    },
    {
      icon: <Utensils className="w-8 h-8 text-success-500" />,
      title: "Easy Meal Building",
      description: "Build meals by selecting ingredients from our comprehensive database. Add custom foods and track everything you eat."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-warning-500" />,
      title: "Progress Analytics",
      description: "View detailed reports and charts of your nutrition progress. Set goals and track your achievements over time."
    },
    {
      icon: <Users className="w-8 h-8 text-secondary-500" />,
      title: "Personalized Experience",
      description: "Customize your profile, set nutrition goals, and get personalized recommendations based on your preferences."
    }
  ]

  const benefits = [
    "Real-time calorie calculation",
    "Comprehensive food database",
    "Beautiful, intuitive interface",
    "Mobile-responsive design",
    "Secure user authentication",
    "Progress tracking & analytics"
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Utensils className="w-8 h-8 text-primary-500" />
              <span className="text-2xl font-bold text-gradient">Meal Planner</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-600 hover:text-primary-600 transition-colors">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Track Your Nutrition with
            <span className="text-gradient block">Ease & Precision</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Build meals, track calories, and achieve your nutrition goals with our intuitive meal planning app. 
            Perfect for anyone serious about their health and fitness journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-8 py-4">
              Start Planning Today
              <ArrowRight className="w-5 h-5 ml-2 inline" />
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for
              <span className="text-gradient"> Perfect Nutrition</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our comprehensive tools help you build healthy meals, track your progress, and achieve your nutrition goals.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center group hover:scale-105 transition-transform duration-200">
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 gradient-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Choose
                <span className="text-gradient"> Meal Planner?</span>
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Join thousands of users who have transformed their nutrition tracking experience with our powerful and user-friendly platform.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-8">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Ready to Start?
                </h3>
                <p className="text-gray-600 mb-6">
                  Create your free account and start tracking your nutrition today.
                </p>
                <Link to="/register" className="btn-primary w-full">
                  Create Free Account
                </Link>
                <p className="text-sm text-gray-500 mt-4">
                  No credit card required • Free forever
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Utensils className="w-6 h-6 text-primary-400" />
              <span className="text-xl font-bold">Meal Planner</span>
            </div>
            <p className="text-gray-400 mb-6">
              Track your nutrition, achieve your goals, and live a healthier life.
            </p>
            <div className="flex justify-center space-x-6">
              <Link to="/login" className="text-gray-400 hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
                Register
              </Link>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8">
              <p className="text-gray-500 text-sm">
                © 2024 Meal Planner. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage 