import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Brain, Calendar, MessageCircle, ArrowRight, CheckCircle, Sparkles } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import Logo from '../components/common/Logo'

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
      icon: <Brain className="w-12 h-12 text-orange-500" />,
      title: "AI Meal Planning",
      description: "Let AI create personalized meal plans based on your preferences, goals, and dietary needs."
    },
    {
      icon: <Calendar className="w-12 h-12 text-green-500" />,
      title: "Smart Calendar",
      description: "Your meals organized in a beautiful calendar. Plan ahead and never wonder what's for dinner again."
    },
    {
      icon: <MessageCircle className="w-12 h-12 text-blue-500" />,
      title: "AI Assistant",
      description: "Chat with your personal nutrition assistant. Get instant recipe suggestions and meal modifications."
    }
  ]

  const benefits = [
    "Personalized meal recommendations",
    "AI-powered weekly meal plans", 
    "Smart grocery lists",
    "Recipe variations and substitutions",
    "Nutrition goal tracking",
    "Dietary preference learning"
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Logo size="md" />
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-orange-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="flex items-center space-x-2 bg-white rounded-full px-4 py-2 shadow-sm border border-orange-100">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium text-gray-700">AI-Powered Nutrition</span>
              </div>
            </div>
            
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Your Personal
              <span className="text-gradient"> AI Nutritionist</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Let artificial intelligence create personalized meal plans, suggest recipes, and guide your nutrition journey. 
              Simply chat with your AI assistant and watch your meals organize themselves.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Start Your Journey
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <p className="text-sm text-gray-500">Free forever • No credit card required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Nutrition Made Simple with AI
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the future of meal planning with intelligent recommendations tailored just for you.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-8 rounded-2xl hover:bg-gray-50 transition-colors">
                <div className="flex justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Everything you need for healthy eating
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Our AI learns your preferences and creates meal plans that fit your lifestyle, 
                dietary needs, and taste preferences.
              </p>
              
              <div className="grid grid-cols-1 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-sm text-gray-800">"Create a healthy meal plan for this week"</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Brain className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-sm text-gray-800">I've created a personalized 7-day meal plan with Mediterranean-inspired dishes that match your preferences...</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-sm text-gray-800">"I don't like salmon, can you substitute it?"</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Brain className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-sm text-gray-800">I've replaced salmon with grilled chicken and herb-crusted cod. Your meal plan has been updated!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-green-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to transform your nutrition?
            </h2>
            <p className="text-xl text-orange-100 mb-8">
              Join thousands of users who've discovered the joy of AI-powered meal planning.
            </p>
            <Link to="/register" className="bg-white text-orange-600 font-semibold py-4 px-8 rounded-xl hover:bg-gray-100 transition-colors shadow-lg text-lg">
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Logo size="sm" className="justify-center mb-4" />
            <p className="text-gray-400 mb-6">
              AI-powered nutrition planning for a healthier you.
            </p>
            <div className="flex justify-center space-x-6">
              <Link to="/login" className="text-gray-400 hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage