import React from 'react';
import { Plus, Camera, Droplets, Scale, TrendingUp, Utensils } from 'lucide-react';

const DashboardTab: React.FC = () => {
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">{currentDate}</p>
        </div>
        <button className="btn btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Log Food
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="stat-number text-gradient">1,260</div>
          <div className="stat-label">🔥 Calories Today</div>
          <div className="text-xs text-gray-400 mt-1">740 remaining</div>
        </div>
        <div className="stat-card">
          <div className="stat-number text-green-600">142g</div>
          <div className="stat-label">🍞 Carbs</div>
          <div className="text-xs text-gray-400 mt-1">58% of goal</div>
        </div>
        <div className="stat-card">
          <div className="stat-number text-blue-600">94g</div>
          <div className="stat-label">🥩 Protein</div>
          <div className="text-xs text-gray-400 mt-1">84% of goal</div>
        </div>
        <div className="stat-card">
          <div className="stat-number text-orange-600">35g</div>
          <div className="stat-label">🥑 Fat</div>
          <div className="text-xs text-gray-400 mt-1">52% of goal</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calorie Progress - Large Card */}
        <div className="xl:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Daily Progress</h3>
              <p className="card-subtitle">Track your nutrition goals for today</p>
            </div>
            
            {/* Circular Progress */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative w-48 h-48">
                <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray="251.2"
                    strokeDashoffset="125.6"
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#667eea" />
                      <stop offset="100%" stopColor="#764ba2" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">1,260</div>
                    <div className="text-sm text-gray-500">calories eaten</div>
                    <div className="text-xs text-gray-400 mt-1">Goal: 2,000</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Macro Bars */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="progress-bar mb-2">
                  <div className="progress-fill bg-gradient-to-r from-blue-400 to-blue-600" style={{ width: '58%' }}></div>
                </div>
                <div className="text-sm font-medium text-gray-900">142g</div>
                <div className="text-xs text-gray-500">Carbs</div>
              </div>
              <div className="text-center">
                <div className="progress-bar mb-2">
                  <div className="progress-fill bg-gradient-to-r from-green-400 to-green-600" style={{ width: '84%' }}></div>
                </div>
                <div className="text-sm font-medium text-gray-900">94g</div>
                <div className="text-xs text-gray-500">Protein</div>
              </div>
              <div className="text-center">
                <div className="progress-bar mb-2">
                  <div className="progress-fill bg-gradient-to-r from-orange-400 to-orange-600" style={{ width: '52%' }}></div>
                </div>
                <div className="text-sm font-medium text-gray-900">35g</div>
                <div className="text-xs text-gray-500">Fat</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="action-card p-4">
                <Plus className="w-6 h-6 mb-2 text-blue-600" />
                <div className="text-sm font-medium">Log Food</div>
              </div>
              <div className="action-card p-4">
                <Camera className="w-6 h-6 mb-2 text-green-600" />
                <div className="text-sm font-medium">Scan Barcode</div>
              </div>
              <div className="action-card p-4">
                <Droplets className="w-6 h-6 mb-2 text-cyan-600" />
                <div className="text-sm font-medium">Log Water</div>
              </div>
              <div className="action-card p-4">
                <Scale className="w-6 h-6 mb-2 text-purple-600" />
                <div className="text-sm font-medium">Log Weight</div>
              </div>
            </div>
          </div>

          {/* Health Score */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Health Score</h3>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">7/10</div>
              <div className="text-sm text-gray-600 mb-4">Great progress today!</div>
              
              <div className="progress-bar mb-2">
                <div className="progress-fill" style={{ width: '70%' }}></div>
              </div>
              
              <div className="flex items-center justify-center space-x-1 text-xs text-gray-500">
                <TrendingUp className="w-3 h-3" />
                <span>+0.5 from yesterday</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Meals */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Today's Meals</h3>
          <p className="card-subtitle">Track what you've eaten today</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Breakfast */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-900">🌅 Breakfast</h4>
              <span className="text-sm text-gray-500">430 kcal</span>
            </div>
            
            <div className="space-y-3">
              <div className="food-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">🥣</span>
                    <div>
                      <div className="font-medium text-sm">Oatmeal</div>
                      <div className="text-xs text-gray-500">60g</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">-</button>
                    <span className="text-sm w-8 text-center">1</span>
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">+</button>
                  </div>
                </div>
              </div>
              
              <div className="food-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">🍎</span>
                    <div>
                      <div className="font-medium text-sm">Apple</div>
                      <div className="text-xs text-gray-500">150g</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">-</button>
                    <span className="text-sm w-8 text-center">1</span>
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">+</button>
                  </div>
                </div>
              </div>
            </div>
            
            <button className="w-full btn btn-ghost text-sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Food
            </button>
          </div>

          {/* Lunch */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-900">☀️ Lunch</h4>
              <span className="text-sm text-gray-500">680 kcal</span>
            </div>
            
            <div className="space-y-3">
              <div className="food-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">🍗</span>
                    <div>
                      <div className="font-medium text-sm">Chicken Breast</div>
                      <div className="text-xs text-gray-500">200g</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">-</button>
                    <span className="text-sm w-8 text-center">1</span>
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">+</button>
                  </div>
                </div>
              </div>
              
              <div className="food-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">🍚</span>
                    <div>
                      <div className="font-medium text-sm">Brown Rice</div>
                      <div className="text-xs text-gray-500">90g</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">-</button>
                    <span className="text-sm w-8 text-center">1</span>
                    <button className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm">+</button>
                  </div>
                </div>
              </div>
            </div>
            
            <button className="w-full btn btn-ghost text-sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Food
            </button>
          </div>

          {/* Dinner */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-gray-900">🌙 Dinner</h4>
              <span className="text-sm text-gray-500">Plan ahead</span>
            </div>
            
            <div className="text-center py-8">
              <Utensils className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm mb-4">No meals logged yet</p>
              <button className="btn btn-secondary">
                <Plus className="w-4 h-4 mr-2" />
                Plan Dinner
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">🤖 AI Suggestions</h3>
          <p className="card-subtitle">Personalized recommendations based on your goals</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="action-card">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-2xl">🥗</span>
              <div>
                <div className="font-medium">Greek Salad</div>
                <div className="text-sm text-gray-500">Perfect for dinner</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">320 kcal • High protein</div>
          </div>
          
          <div className="action-card">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-2xl">🐟</span>
              <div>
                <div className="font-medium">Salmon with Quinoa</div>
                <div className="text-sm text-gray-500">Balanced meal</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">450 kcal • Omega-3 rich</div>
          </div>
          
          <div className="action-card">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-2xl">🥤</span>
              <div>
                <div className="font-medium">Protein Smoothie</div>
                <div className="text-sm text-gray-500">Post-workout</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">280 kcal • 25g protein</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;