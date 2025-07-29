import { Link, useNavigate } from 'react-router-dom'
import { User, LogOut, Plus } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'

const DashboardPage = () => {
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    navigate('/')
  }

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-gradient">NutriTrack</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/meal-builder" className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Meal
              </Link>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {user?.email}
                </span>
                <div className="flex items-center space-x-2">
                  <Link to="/profile" className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
                    <User className="w-5 h-5" />
                  </Link>
                  <button 
                    onClick={handleSignOut}
                    className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Quick Actions */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link to="/meal-builder" className="btn-primary w-full text-center">
                  Build New Meal
                </Link>
                <button className="btn-secondary w-full">
                  Quick Add Food
                </button>
                <button className="btn-success w-full">
                  View Progress
                </button>
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Calories</span>
                  <span className="font-semibold">1,200 / 2,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Protein</span>
                  <span className="font-semibold">85g / 120g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Carbs</span>
                  <span className="font-semibold">150g / 250g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fat</span>
                  <span className="font-semibold">45g / 65g</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Today's Meals</h2>
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-900">Breakfast</h3>
                    <span className="text-sm text-gray-500">450 kcal</span>
                  </div>
                  <p className="text-gray-600">Oatmeal with berries and nuts</p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-900">Lunch</h3>
                    <span className="text-sm text-gray-500">650 kcal</span>
                  </div>
                  <p className="text-gray-600">Grilled chicken with rice and vegetables</p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-900">Dinner</h3>
                    <span className="text-sm text-gray-500">Not logged</span>
                  </div>
                  <p className="text-gray-500">No dinner logged yet</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Meals</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Protein Bowl</h4>
                    <p className="text-sm text-gray-600">Yesterday</p>
                  </div>
                  <span className="text-sm font-medium text-gray-900">720 kcal</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Salmon Salad</h4>
                    <p className="text-sm text-gray-600">2 days ago</p>
                  </div>
                  <span className="text-sm font-medium text-gray-900">580 kcal</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Chicken Stir Fry</h4>
                    <p className="text-sm text-gray-600">3 days ago</p>
                  </div>
                  <span className="text-sm font-medium text-gray-900">650 kcal</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default DashboardPage 