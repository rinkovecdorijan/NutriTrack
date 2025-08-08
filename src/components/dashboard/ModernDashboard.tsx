import React, { useState } from 'react';
import { 
  Target, 
  Activity, 
  Footprints, 
  Clock, 
  CheckCircle, 
  Plus,
  TrendingUp,
  Heart,
  Zap,
  BarChart3
} from 'lucide-react';

interface HealthStats {
  steps: number;
  stepGoal: number;
  calories: {
    consumed: number;
    target: number;
    remaining: number;
  };
  water: {
    consumed: number; // in ml
    target: number;
  };
  activeMinutes: number;
  heartRate?: number;
}

interface TodaysMeal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  completed: boolean;
  scheduledTime: string;
}

interface ModernDashboardProps {
  userMealTypes: string[];
}

const ModernDashboard: React.FC<ModernDashboardProps> = ({ userMealTypes }) => {
  const [healthStats, setHealthStats] = useState<HealthStats>({
    steps: 7245,
    stepGoal: 10000,
    calories: {
      consumed: 1420,
      target: 2100,
      remaining: 680
    },
    water: {
      consumed: 1800,
      target: 2500
    },
    activeMinutes: 45,
    heartRate: 72
  });

  const [todaysMeals, setTodaysMeals] = useState<TodaysMeal[]>([
    {
      id: '1',
      name: 'Greek Yogurt Bowl',
      type: 'breakfast',
      calories: 320,
      completed: true,
      scheduledTime: '8:00 AM'
    },
    {
      id: '2', 
      name: 'Quinoa Power Salad',
      type: 'lunch',
      calories: 450,
      completed: true,
      scheduledTime: '12:30 PM'
    },
    {
      id: '3',
      name: 'Grilled Salmon',
      type: 'dinner',
      calories: 380,
      completed: false,
      scheduledTime: '7:00 PM'
    },
    {
      id: '4',
      name: 'Apple & Almonds',
      type: 'snack',
      calories: 160,
      completed: false,
      scheduledTime: '3:00 PM'
    }
  ].filter(meal => userMealTypes.includes(meal.type)));

  const getMealEmoji = (type: string) => {
    const emojis = {
      breakfast: '🥐',
      lunch: '🥗', 
      dinner: '🍽️',
      snack: '🍎'
    };
    return emojis[type as keyof typeof emojis] || '🍴';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'text-emerald-600';
    if (percentage >= 70) return 'text-emerald-500';
    return 'text-gray-600';
  };

  const ProgressRing: React.FC<{ percentage: number; size?: number; strokeWidth?: number }> = ({ 
    percentage, 
    size = 120, 
    strokeWidth = 8 
  }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDasharray = `${circumference} ${circumference}`;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          className="transform -rotate-90"
          width={size}
          height={size}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-orange-500 transition-all duration-300"
          />
        </svg>
      </div>
    );
  };

  const toggleMealComplete = (mealId: string) => {
    setTodaysMeals(prevMeals => {
      const updatedMeals = prevMeals.map(meal => {
        if (meal.id === mealId) {
          const updatedMeal = { ...meal, completed: !meal.completed };
          
          // Update calorie stats with animation
          setHealthStats(prevStats => {
            const calorieChange = updatedMeal.completed ? meal.calories : -meal.calories;
            const newConsumed = prevStats.calories.consumed + calorieChange;
            const newRemaining = prevStats.calories.target - newConsumed;
            
            // Trigger animation by adding a CSS class
            setTimeout(() => {
              const progressElement = document.querySelector('.calories-progress');
              if (progressElement) {
                progressElement.classList.add('animate-bounce');
                setTimeout(() => {
                  progressElement.classList.remove('animate-bounce');
                }, 1000);
              }
            }, 100);
            
            return {
              ...prevStats,
              calories: {
                ...prevStats.calories,
                consumed: newConsumed,
                remaining: newRemaining
              }
            };
          });
          
          return updatedMeal;
        }
        return meal;
      });
      
      return updatedMeals;
    });
  };

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  const caloriesPercentage = (healthStats.calories.consumed / healthStats.calories.target) * 100;
  const stepsPercentage = (healthStats.steps / healthStats.stepGoal) * 100;
  const waterPercentage = (healthStats.water.consumed / healthStats.water.target) * 100;

  return (
    <div className="min-h-screen bg-secondary pb-20">
      {/* Modern Header */}
      <div className="bg-primary px-6 pt-12 pb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-2">Good morning! 👋</h1>
            <p className="text-secondary opacity-80">{currentDate}</p>
          </div>
           <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-emerald-500 px-3 py-2 rounded-full">
              <span className="text-white font-bold text-sm">{Math.round(stepsPercentage)}%</span>
              <Footprints className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6 -mt-4">

        {/* Enhanced Daily Progress Card */}
        <div className="modern-card p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/10 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-primary mb-1">Daily Progress</h2>
              <p className="text-secondary text-sm">Track your nutrition goals</p>
            </div>
            <button className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Enhanced Progress Ring with Better Design */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              {/* Animated background circle */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-200 to-emerald-300 dark:from-emerald-900/30 dark:to-emerald-800/20 animate-pulse opacity-20"></div>
              
              {/* Main progress ring */}
              <div className="calories-progress">
                <ProgressRing percentage={caloriesPercentage} size={180} strokeWidth={12} />
              </div>
              
              {/* Center content with enhanced styling */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-4xl font-black text-primary mb-1 animate-fade-in calories-progress">
                  {healthStats.calories.remaining}
                </div>
                <div className="text-sm font-semibold text-secondary uppercase tracking-wide">
                  calories left
                </div>
                <div className="w-8 h-0.5 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full mt-2 animate-scale-in"></div>
              </div>
              
              {/* Progress percentage indicator */}
              <div className="absolute -top-4 right-0 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce-in">
                {Math.round(caloriesPercentage)}%
              </div>
            </div>
          </div>

          {/* Modern Nutrition Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-inner border border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-bold text-primary mb-4 text-center">Today's Breakdown</h3>
            
            <div className="grid grid-cols-3 gap-4 mb-6">
              {/* Goal */}
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10 rounded-2xl border border-blue-200 dark:border-blue-800">
                <div className="text-2xl font-bold text-blue-600 mb-1">{healthStats.calories.target}</div>
                <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">Goal</div>
              </div>
              
              {/* Consumed */}
              <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/10 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                <div className="text-2xl font-bold text-emerald-600 mb-1">{healthStats.calories.consumed}</div>
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Eaten</div>
              </div>
              
              {/* Remaining */}
              <div className={`text-center p-4 rounded-2xl border ${
                healthStats.calories.remaining > 0 
                   ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/10 border-emerald-200 dark:border-emerald-800' 
                  : 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/10 border-red-200 dark:border-red-800'
              }`}>
                <div className={`text-2xl font-bold mb-1 ${
                  healthStats.calories.remaining > 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {Math.abs(healthStats.calories.remaining)}
                </div>
                <div className={`text-xs font-semibold ${
                  healthStats.calories.remaining > 0 
                    ? 'text-emerald-700 dark:text-emerald-400' 
                    : 'text-red-700 dark:text-red-400'
                }`}>
                  {healthStats.calories.remaining > 0 ? 'Left' : 'Over'}
                </div>
              </div>
            </div>

            {/* Progress bars for macros */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-primary">Protein</span>
                  <span className="text-xs text-secondary">65g / 125g</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: '52%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-primary">Carbs</span>
                  <span className="text-xs text-secondary">120g / 165g</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: '73%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-primary">Fat</span>
                  <span className="text-xs text-secondary">45g / 65g</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: '69%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Steps Card */}
          <div className="modern-card p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Footprints className="w-6 h-6 text-emerald-600" />
              <div>
                <h3 className="font-semibold text-primary text-sm">Steps</h3>
              </div>
            </div>
            <div className="text-2xl font-bold text-primary">{healthStats.steps.toLocaleString()}</div>
            <div className="text-sm text-secondary">{Math.round(stepsPercentage)}% of goal</div>
          </div>

          {/* Water Card */}
          <div className="modern-card p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full"></div>
              </div>
              <div>
                <h3 className="font-semibold text-primary text-sm">Water</h3>
              </div>
            </div>
            <div className="text-2xl font-bold text-primary">{(healthStats.water.consumed / 1000).toFixed(1)}L</div>
            <div className="text-sm text-secondary">{Math.round(waterPercentage)}% of goal</div>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="modern-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Clock className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary">Today's Meals</h3>
                <p className="text-sm text-secondary">
                  {todaysMeals.filter(m => m.completed).length} of {todaysMeals.length} completed
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todaysMeals.map((meal) => (
              <div
                key={meal.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                  meal.completed 
                    ? 'border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-700' 
                    : 'border-gray-200 dark:border-gray-700 bg-tertiary hover:border-emerald-200 dark:hover:border-emerald-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getMealEmoji(meal.type)}</span>
                    <div>
                      <h4 className={`font-medium ${meal.completed ? 'text-emerald-900 dark:text-emerald-100' : 'text-primary'}`}>
                        {meal.name}
                      </h4>
                      <div className="flex items-center space-x-2 text-sm text-secondary">
                        <span className="capitalize">{meal.type}</span>
                        <span>•</span>
                        <span>{meal.calories} cal</span>
                        <span>•</span>
                        <span>{meal.scheduledTime}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => toggleMealComplete(meal.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      meal.completed
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/50'
                        : 'bg-tertiary text-secondary hover:bg-emerald-100 dark:hover:bg-emerald-900/30 hover:text-emerald-700'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ModernDashboard;