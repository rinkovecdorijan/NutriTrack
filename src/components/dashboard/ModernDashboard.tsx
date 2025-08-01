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
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Good morning! 👋</h1>
          <p className="text-gray-600">{currentDate}</p>
        </div>

        {/* Health Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Calories Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Target className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Calories</h3>
                  <p className="text-sm text-gray-500">Daily target</p>
                </div>
              </div>
              <ProgressRing percentage={caloriesPercentage} size={60} strokeWidth={4} />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-gray-900">
                  {healthStats.calories.remaining}
                </span>
                <span className="text-sm text-gray-500">calories left</span>
              </div>
              <div className="text-sm text-gray-600">
                {healthStats.calories.consumed} / {healthStats.calories.target} consumed
              </div>
            </div>
          </div>

          {/* Steps Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Footprints className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Steps</h3>
                  <p className="text-sm text-gray-500">Daily goal</p>
                </div>
              </div>
              <ProgressRing percentage={stepsPercentage} size={60} strokeWidth={4} />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-gray-900">
                  {healthStats.steps.toLocaleString()}
                </span>
                <span className="text-sm text-gray-500">steps</span>
              </div>
              <div className="text-sm text-gray-600">
                {Math.round(stepsPercentage)}% of {healthStats.stepGoal.toLocaleString()} goal
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Activity</h3>
                <p className="text-sm text-gray-500">Today's stats</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-gray-900">
                  {healthStats.activeMinutes}
                </span>
                <span className="text-sm text-gray-500">active mins</span>
              </div>
              {healthStats.heartRate && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span>{healthStats.heartRate} bpm avg</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Today's Meals</h3>
                <p className="text-sm text-gray-500">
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
                    ? 'border-green-200 bg-green-50' 
                    : 'border-gray-200 bg-white hover:border-orange-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getMealEmoji(meal.type)}</span>
                    <div>
                      <h4 className={`font-medium ${meal.completed ? 'text-green-900' : 'text-gray-900'}`}>
                        {meal.name}
                      </h4>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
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
                        ? 'bg-green-100 text-green-600 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-400 hover:bg-orange-100 hover:text-orange-600'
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
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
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