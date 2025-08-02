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
  const [healthStats] = useState<HealthStats>({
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

  const [todaysMeals] = useState<TodaysMeal[]>([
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
    if (percentage >= 100) return 'text-green-600';
    if (percentage >= 70) return 'text-orange-600';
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
    // Update meal completion status
    console.log('Toggle meal:', mealId);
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
            <div className="flex items-center space-x-2 bg-orange-500 px-3 py-2 rounded-full">
              <span className="text-white font-bold text-sm">{Math.round(stepsPercentage)}%</span>
              <Footprints className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6 -mt-4">

        {/* Main Calorie Progress Card */}
        <div className="modern-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-primary">Daily Progress</h2>
            <button className="p-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <ProgressRing percentage={caloriesPercentage} size={160} strokeWidth={8} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-bold text-primary">{healthStats.calories.remaining}</div>
                <div className="text-sm text-secondary">calories left</div>
              </div>
            </div>
          </div>

          {/* Calorie Equation - MyFitnessPal Style */}
          <div className="bg-tertiary rounded-2xl p-4">
            <div className="flex items-center justify-between text-sm">
              <div className="text-center">
                <div className="font-bold text-primary text-lg">{healthStats.calories.target}</div>
                <div className="text-secondary">Goal</div>
              </div>
              <div className="text-2xl text-secondary">-</div>
              <div className="text-center">
                <div className="font-bold text-orange-500 text-lg">{healthStats.calories.consumed}</div>
                <div className="text-secondary">Food</div>
              </div>
              <div className="text-2xl text-secondary">+</div>
              <div className="text-center">
                <div className="font-bold text-green-500 text-lg">0</div>
                <div className="text-secondary">Exercise</div>
              </div>
              <div className="text-2xl text-secondary">=</div>
              <div className="text-center">
                <div className={`font-bold text-lg ${
                  healthStats.calories.remaining > 0 ? 'text-blue-500' : 'text-red-500'
                }`}>
                  {Math.abs(healthStats.calories.remaining)}
                </div>
                <div className="text-secondary">
                  {healthStats.calories.remaining > 0 ? 'Remaining' : 'Over'}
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
              <Footprints className="w-6 h-6 text-orange-500" />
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
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="w-5 h-5 text-orange-600" />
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
                    ? 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-700' 
                    : 'border-gray-200 dark:border-gray-700 bg-tertiary hover:border-orange-200 dark:hover:border-orange-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getMealEmoji(meal.type)}</span>
                    <div>
                      <h4 className={`font-medium ${meal.completed ? 'text-green-900 dark:text-green-100' : 'text-primary'}`}>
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
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                        : 'bg-tertiary text-secondary hover:bg-orange-100 dark:hover:bg-orange-900/30 hover:text-orange-600'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Health Integration CTA */}
        <div className="modern-card p-6 bg-gradient-to-r from-orange-500 to-orange-600 text-white border-none">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Connect Health Apps</h3>
              <p className="text-orange-100 text-sm mb-4">
                Sync with Apple Health or Google Fit for automatic tracking
              </p>
              <button className="bg-white text-orange-600 px-4 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors">
                Connect Now
              </button>
            </div>
            <div className="text-6xl opacity-20">
              <Heart />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernDashboard;