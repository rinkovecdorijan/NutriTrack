import React from 'react';
import { Plus, Camera, Droplets, Scale, TrendingUp, Utensils, Target, Award } from 'lucide-react';

const DashboardTab: React.FC = () => {
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="space-y-8">
      {/* Simplified Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Today's Progress</h1>
        <p className="text-gray-500 text-sm">{currentDate}</p>
      </div>

      {/* Main Progress Circle */}
      <div className="card p-8">
        <div className="flex items-center justify-center mb-6">
          <div className="relative w-56 h-56">
            <svg className="w-56 h-56 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#f3f4f6"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#calorieGradient)"
                strokeWidth="6"
                fill="none"
                strokeDasharray="264"
                strokeDashoffset="132"
                strokeLinecap="round"
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-1">1,260</div>
                <div className="text-sm text-gray-500 mb-1">of 2,000 cal</div>
                <div className="flex items-center justify-center text-xs text-green-600">
                  <Target className="w-3 h-3 mr-1" />
                  <span>740 left</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Macro Progress Bars */}
        <div className="grid grid-cols-3 gap-6">
          <div className="text-center">
            <div className="mb-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full transition-all duration-500" style={{ width: '58%' }}></div>
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900">142g</div>
            <div className="text-xs text-gray-500">Carbs (58%)</div>
          </div>
          <div className="text-center">
            <div className="mb-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: '84%' }}></div>
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900">94g</div>
            <div className="text-xs text-gray-500">Protein (84%)</div>
          </div>
          <div className="text-center">
            <div className="mb-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-400 to-cyan-600 h-2 rounded-full transition-all duration-500" style={{ width: '52%' }}></div>
              </div>
            </div>
            <div className="text-lg font-bold text-gray-900">35g</div>
            <div className="text-xs text-gray-500">Fat (52%)</div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button className="card p-6 hover:shadow-lg transition-all duration-200 group">
          <Plus className="w-8 h-8 mb-3 text-blue-600 group-hover:scale-110 transition-transform" />
          <div className="font-medium text-gray-900">Log Food</div>
          <div className="text-xs text-gray-500 mt-1">Add a meal</div>
        </button>
        <button className="card p-6 hover:shadow-lg transition-all duration-200 group">
          <Camera className="w-8 h-8 mb-3 text-green-600 group-hover:scale-110 transition-transform" />
          <div className="font-medium text-gray-900">Scan</div>
          <div className="text-xs text-gray-500 mt-1">Barcode scan</div>
        </button>
        <button className="card p-6 hover:shadow-lg transition-all duration-200 group">
          <Droplets className="w-8 h-8 mb-3 text-cyan-600 group-hover:scale-110 transition-transform" />
          <div className="font-medium text-gray-900">Water</div>
          <div className="text-xs text-gray-500 mt-1">Track intake</div>
        </button>
        <button className="card p-6 hover:shadow-lg transition-all duration-200 group">
          <Scale className="w-8 h-8 mb-3 text-purple-600 group-hover:scale-110 transition-transform" />
          <div className="font-medium text-gray-900">Weight</div>
          <div className="text-xs text-gray-500 mt-1">Log progress</div>
        </button>
      </div>

      {/* Health Score & Streak */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Health Score</h3>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">8.2/10</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-700" style={{ width: '82%' }}></div>
            </div>
            <div className="flex items-center justify-center text-xs text-green-600">
              <TrendingUp className="w-3 h-3 mr-1" />
              <span>+0.5 from yesterday</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Current Streak</h3>
            <div className="text-2xl">🔥</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">12 days</div>
            <div className="text-sm text-gray-600 mb-3">Keep it up!</div>
            <div className="text-xs text-gray-500">Personal best: 18 days</div>
          </div>
        </div>
      </div>

      {/* Today's Meals - Simplified */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Today's Meals</h3>
          <button className="btn btn-primary btn-sm">
            <Plus className="w-4 h-4 mr-1" />
            Add Meal
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Breakfast */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="text-2xl">🌅</div>
              <div>
                <div className="font-medium text-gray-900">Breakfast</div>
                <div className="text-sm text-gray-500">Oatmeal, Apple, Banana</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">430 kcal</div>
              <div className="text-xs text-gray-500">21% of goal</div>
            </div>
          </div>

          {/* Lunch */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="text-2xl">☀️</div>
              <div>
                <div className="font-medium text-gray-900">Lunch</div>
                <div className="text-sm text-gray-500">Chicken Breast, Brown Rice</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">680 kcal</div>
              <div className="text-xs text-gray-500">34% of goal</div>
            </div>
          </div>

          {/* Dinner - Empty State */}
          <div className="flex items-center justify-between p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-300 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="text-2xl">🌙</div>
              <div>
                <div className="font-medium text-gray-500">Dinner</div>
                <div className="text-sm text-gray-400">Plan your evening meal</div>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm">Plan Now</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;