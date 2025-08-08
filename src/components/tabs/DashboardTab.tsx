import React from 'react';
import { 
  Flame, 
  Utensils, 
  Footprints, 
  Activity, 
  Droplets,
  TrendingUp,
  Clock,
  Target,
  Sparkles,
  ChevronRight,
  Plus,
  Moon,
  Zap
} from 'lucide-react';
import useDashboard from '../../hooks/useDashboard';
import LoadingSpinner from '../common/LoadingSpinner';
import useRecentMeals from '../../hooks/useRecentMeals';

const DashboardTab: React.FC = () => {
  const { activeMealPlan, healthMetrics, isLoading } = useDashboard();
  const { meals: recentMeals, isLoading: loadingRecent } = useRecentMeals();

  if (isLoading) return <LoadingSpinner />;

  // Calculate calories from today's meals
  const todayCalories = activeMealPlan?.today_meals.reduce((sum, meal) => 
    meal.is_completed ? sum + meal.calories : sum, 0
  ) || 0;

  const calories = {
    target: activeMealPlan?.weekly_stats.calories_goal ? Math.floor(activeMealPlan.weekly_stats.calories_goal / 7) : 2000,
    consumed: todayCalories,
    remaining: (activeMealPlan?.weekly_stats.calories_goal ? Math.floor(activeMealPlan.weekly_stats.calories_goal / 7) : 2000) - todayCalories,
    burned: healthMetrics?.calories_burned || 0
  };
  
  const percent = Math.round((calories.consumed / calories.target) * 100);
  const isOverTarget = calories.consumed > calories.target;

  const stats = {
    protein: { current: 65, target: 125, unit: 'g' },
    carbs: { current: 180, target: 250, unit: 'g' },
    fat: { current: 45, target: 65, unit: 'g' },
    fiber: { current: 22, target: 30, unit: 'g' }
  };

  const activities = {
    steps: { current: healthMetrics?.steps_today || 7245, target: healthMetrics?.steps_goal || 10000 },
    water: { current: (healthMetrics?.water_intake || 7) * 0.25, target: 2.5, unit: 'L' }, // Convert glasses to liters
    sleep: { current: 7.5, target: 8, unit: 'hrs' } // Sleep data not available in current hook
  };

  const todaysMeals = activeMealPlan?.today_meals.map(meal => ({
    id: meal.id,
    type: meal.meal_type,
    name: meal.name,
    calories: meal.calories,
    time: meal.planned_time || '12:00 PM',
    icon: meal.meal_type === 'breakfast' ? '🥣' : 
          meal.meal_type === 'lunch' ? '🥗' : 
          meal.meal_type === 'dinner' ? '🍗' : '🍎',
    is_completed: meal.is_completed
  })) || [
    { id: '1', type: 'breakfast', name: 'Greek Yogurt Bowl', calories: 320, time: '8:00 AM', icon: '🥣', is_completed: false },
    { id: '2', type: 'lunch', name: 'Grilled Chicken Salad', calories: 450, time: '12:30 PM', icon: '🥗', is_completed: false },
    { id: '3', type: 'dinner', name: 'Salmon & Vegetables', calories: 650, time: '7:00 PM', icon: '🍗', is_completed: false }
  ];

  const aiSuggestions = [
    { id: 1, text: 'Try swapping dinner for Grilled Tofu Bowl', impact: -150, type: 'swap' },
    { id: 2, text: "You're low on protein today", impact: 30, type: 'alert' },
    { id: 3, text: 'Tomorrow: Mediterranean Bowl for lunch?', impact: 0, type: 'suggestion' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 -m-6 p-6 overflow-y-auto">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl hover:bg-emerald-600 transition-colors">
            <Sparkles className="w-4 h-4" />
            <span className="font-medium">AI Coach Ready</span>
          </button>
        </div>
      </div>

      {/* Main Calorie Card */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-8">
        <div className="grid lg:grid-cols-[300px,1fr] gap-8">
          {/* Circular Progress */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <svg className="w-64 h-64 transform -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="16"
                  fill="none"
                  className="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - percent / 100)}`}
                  className={`transition-all duration-1000 ease-out ${
                    isOverTarget ? 'text-red-500' : 'text-emerald-500'
                  }`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-5xl font-bold text-gray-900 dark:text-white">{calories.remaining}</div>
                <div className="text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400 mt-1">Remaining</div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-sm font-medium mb-2">
                  <Target className="w-4 h-4" />
                  Goal
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{calories.target}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">calories</div>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 text-sm font-medium mb-2">
                  <Utensils className="w-4 h-4" />
                  Food
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{calories.consumed}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">consumed</div>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 text-sm font-medium mb-2">
                  <Zap className="w-4 h-4" />
                  Exercise
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{calories.burned}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">burned</div>
              </div>
            </div>

            {/* Macros Progress */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Macronutrients</h3>
              {Object.entries(stats).map(([key, stat]) => {
                const percentage = Math.round((stat.current / stat.target) * 100);
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize text-gray-600 dark:text-gray-400">{key}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {stat.current}{stat.unit} / {stat.target}{stat.unit}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Status */}
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center gap-2">
            {percent <= 100 ? (
              <>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">You're on track for your goals!</span>
              </>
            ) : (
              <>
                <Target className="w-5 h-5 text-red-500" />
                <span className="text-red-700 dark:text-red-400 font-medium">You've exceeded your calorie goal</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Activity Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">Steps</span>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Daily</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {activities.steps.current.toLocaleString()}
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full"
              style={{ width: `${(activities.steps.current / activities.steps.target) * 100}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {Math.round((activities.steps.current / activities.steps.target) * 100)}% of {activities.steps.target.toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">Water</span>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Daily</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {activities.water.current}{activities.water.unit}
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full"
              style={{ width: `${(activities.water.current / activities.water.target) * 100}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {Math.round((activities.water.current / activities.water.target) * 100)}% of {activities.water.target}{activities.water.unit}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center">
                <Moon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">Sleep</span>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">Last night</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {activities.sleep.current}{activities.sleep.unit}
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-2 rounded-full"
              style={{ width: `${(activities.sleep.current / activities.sleep.target) * 100}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {Math.round((activities.sleep.current / activities.sleep.target) * 100)}% of {activities.sleep.target}{activities.sleep.unit}
          </div>
        </div>
      </div>

      {/* Today's Meals & AI Suggestions */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Today's Meals */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Today's Meals</h2>
            <button className="text-sm text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium flex items-center gap-1">
              See All
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-3">
            {todaysMeals.map((meal) => (
              <div key={meal.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer">
                <div className="text-3xl">{meal.icon}</div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white">{meal.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{meal.time}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 dark:text-white">{meal.calories}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">cal</div>
                </div>
              </div>
            ))}
            
            <button className="w-full mt-2 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400">
              <Plus className="w-5 h-5" />
              <span className="font-medium">Add Meal</span>
            </button>
          </div>
        </div>

        {/* AI Suggestions */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl shadow-sm border border-emerald-200 dark:border-emerald-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">AI Suggestions</h2>
          </div>
          
          <div className="space-y-3">
            {aiSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-4 hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    suggestion.type === 'alert' ? 'bg-orange-500' : 
                    suggestion.type === 'swap' ? 'bg-blue-500' : 'bg-emerald-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-gray-700 dark:text-gray-300 text-sm">{suggestion.text}</p>
                    {suggestion.impact !== 0 && (
                      <span className={`text-xs font-medium mt-1 inline-block ${
                        suggestion.impact > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {suggestion.impact > 0 ? '+' : ''}{suggestion.impact} cal
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Meals */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Meals</h2>
          </div>
          {loadingRecent ? (
            <div className="text-sm text-gray-500 dark:text-gray-400">Loading...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentMeals.map((m) => (
                <div key={m.id} className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                  <div className="font-medium text-gray-900 dark:text-white truncate">{m.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between mt-1">
                    <span>{new Date(m.meal_date).toLocaleDateString()}</span>
                    <span className="font-medium">{m.calories} cal</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;