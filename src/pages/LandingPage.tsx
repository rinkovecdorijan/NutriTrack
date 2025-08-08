import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { ArrowRight, Sparkles, Shield, ChefHat, Calendar, Utensils } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'

const LandingPage = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed w-full top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-gradient">NutriTrack</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-gray-700 hover:text-green-600 font-medium transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2 rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 font-medium shadow-lg">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-emerald-100"></div>
        <div className="max-w-6xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block bg-gradient-to-r from-green-100 to-blue-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold mb-6 border border-green-200">
                🎯 AI-Powered Nutrition for Real People
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6">
                Your Personal
                <br />
                <span className="bg-gradient-to-r from-green-600 via-blue-600 to-green-500 bg-clip-text text-transparent">
                  Nutrition Coach
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Skip the guesswork. Get personalized meal plans, AI-powered suggestions, and reach your goals with Netflix-simple nutrition tracking.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-600 hover:to-blue-600 transition-all duration-200 inline-flex items-center justify-center shadow-lg"
                >
                  Start Your Journey
                  <Sparkles className="w-5 h-5 ml-2" />
                </Link>
                <Link to="/login" className="border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-white hover:border-emerald-300 transition-all duration-200 inline-flex items-center justify-center">
                  Explore the app
                </Link>
              </div>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  Free to start
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" />
                  Loved by thousands
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-orange-500" />
                  AI-powered
                </div>
              </div>
            </div>
            
            <div className="relative">
              {/* Phone Mockup */}
              <div className="mx-auto w-80 h-[640px] bg-gray-900 rounded-3xl p-2 shadow-2xl">
                <div className="w-full h-full bg-gray-50 rounded-2xl overflow-hidden relative">
                  {/* Status Bar */}
                  <div className="bg-white px-4 py-2 flex justify-between items-center text-xs text-gray-900">
                    <span>9:41</span>
                    <span>●●●</span>
                  </div>
                  
                   {/* App Header */}
                  <div className="bg-white px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">🍽️ NutriTrack</h3>
                        <p className="text-xs text-gray-600">Tuesday, January 29</p>
                      </div>
                       <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-full"></div>
                    </div>
                  </div>
                  
                  {/* Calorie Progress */}
                  <div className="p-6">
                     <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-2xl p-6 border border-emerald-100">
                      <div className="text-center mb-4">
                         <div className="text-3xl font-bold text-emerald-600">1,420</div>
                        <div className="text-sm text-gray-600">of 1,650 calories</div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                         <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 h-3 rounded-full" style={{width: '86%'}}></div>
                      </div>
                    </div>
                    
                    {/* Next Meal */}
                     <div className="mt-4 bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex items-center gap-3">
                         <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center">
                           <ChefHat className="w-5 h-5 text-emerald-700"/>
                        </div>
                        <div className="flex-1">
                           <p className="font-semibold text-gray-900 text-sm">Grilled Chicken Dinner</p>
                          <p className="text-xs text-gray-600">580 cal • 45g protein</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                   {/* Bottom Navigation */}
                  <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
                    <div className="flex justify-around">
                      <div className="flex flex-col items-center">
                        <Calendar size={20} className="text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500">Calendar</span>
                      </div>
                      <div className="flex flex-col items-center">
                         <div className="w-6 h-6 bg-gradient-to-r from-emerald-500 to-emerald-700 rounded flex items-center justify-center mb-1">
                          <div className="w-4 h-4 bg-white rounded"></div>
                        </div>
                         <span className="text-xs text-emerald-700 font-medium">Dashboard</span>
                      </div>
                      <div className="flex flex-col items-center">
                         <Utensils size={20} className="text-gray-400 mb-1" />
                         <span className="text-xs text-gray-500">Meals</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 bg-gradient-to-r from-green-500 to-blue-500 text-white p-3 rounded-xl shadow-lg">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} />
                  <span className="text-sm font-medium">AI Powered</span>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -left-4 bg-white border border-gray-200 p-3 rounded-xl shadow-lg">
                <div className="flex items-center gap-2">
                  <Camera size={16} className="text-orange-500" />
                  <span className="text-sm text-gray-700">Scan to Track</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From Netflix-simple onboarding to AI-powered meal suggestions, we've thought of everything.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles size={28} className="text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Powered Suggestions</h3>
              <p className="text-gray-600">
                Get personalized meal recommendations based on your remaining calories, preferences, and goals.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-100 to-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Camera size={28} className="text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Scan & Track</h3>
              <p className="text-gray-600">
                Point your camera at any food label or barcode for instant nutrition info and easy logging.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Bot size={28} className="text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">24/7 Nutrition Coach</h3>
              <p className="text-gray-600">
                Chat with our AI nutritionist anytime for meal ideas, nutrition questions, and motivation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gradient-to-br from-green-50/50 via-white to-blue-50/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple as Netflix
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Just like your favorite streaming service, we keep it simple. Next, next, done.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Tell Us About You</h3>
              <p className="text-gray-600 mb-6">
                Share your goals, activity level, and food preferences in our 2-minute onboarding.
              </p>
              <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="text-sm text-gray-600 mb-2">Daily Calories</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full w-3/4"></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">1,650 calories</div>
              </div>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Your Plan</h3>
              <p className="text-gray-600 mb-6">
                Our AI creates a personalized meal plan with foods you actually want to eat.
              </p>
              <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span>🍗</span>
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium text-gray-900">Grilled Chicken</div>
                    <div className="text-xs text-gray-600">580 cal • 45g protein</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Track & Succeed</h3>
              <p className="text-gray-600 mb-6">
                Log meals with our camera scanner or chat with AI for suggestions and support.
              </p>
              <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Progress</span>
                  <span className="text-sm font-medium text-green-600">86% complete</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" style={{width: '86%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by thousands
            </h2>
            <p className="text-xl text-gray-600">
              Real people, real results, real simple.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6 border border-green-100">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-orange-400">★</span>
                ))}
              </div>
              <p className="text-gray-700 mb-6 text-lg">
                "Finally, a nutrition app that actually works with my busy schedule. The AI suggestions are spot-on!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                  SC
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Sarah Chen</p>
                  <p className="text-sm text-gray-600">Marketing Manager</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-100">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-orange-400">★</span>
                ))}
              </div>
              <p className="text-gray-700 mb-6 text-lg">
                "Lost 15 pounds in 3 months without feeling deprived. The meal suggestions actually taste good!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center text-white font-semibold">
                  MR
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Mike Rodriguez</p>
                  <p className="text-sm text-gray-600">Software Engineer</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-orange-400">★</span>
                ))}
              </div>
              <p className="text-gray-700 mb-6 text-lg">
                "As a busy mom, this saves me hours of meal planning. My whole family loves the recipes!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white font-semibold">
                  JP
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Jessica Park</p>
                  <p className="text-sm text-gray-600">Working Mom</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-gradient-to-br from-green-600 via-blue-600 to-green-500 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-block p-3 bg-white/20 rounded-full mb-6">
            <Sparkles size={32} className="text-white" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to transform your nutrition?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands who've discovered the easiest way to eat healthy with AI-powered meal planning.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="bg-white text-green-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 inline-flex items-center justify-center shadow-lg"
            >
              Start Free Today
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              to="/login" 
              className="border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all duration-200 inline-flex items-center justify-center"
            >
              Sign In
            </Link>
          </div>
          <p className="text-white/70 text-sm mt-6">
            Free to start • No credit card required • 2-minute setup
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center">
                  <Sparkles size={18} className="text-white" />
                </div>
                <span className="text-2xl font-bold text-white">NutriTrack</span>
              </div>
              <p className="text-gray-400">Your personal nutrition coach, powered by AI.</p>
            </div>
            <div className="flex gap-8">
              <Link to="/login" className="text-gray-400 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage