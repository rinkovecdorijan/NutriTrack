import React, { useState } from 'react';
import { Clock, CheckCircle, SkipForward, RefreshCw, Book, User, Calendar, ChefHat, Star, Timer } from 'lucide-react';

interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  scheduledTime: string;
  completed: boolean;
  image?: string;
  rating?: number;
  tags?: string[];
}

interface ModernMealsViewProps {
  userMealTypes: string[];
}

const ModernMealsView: React.FC<ModernMealsViewProps> = ({ userMealTypes }) => {
  const [currentMeal, setCurrentMeal] = useState<Meal>({
    id: '1',
    name: 'Greek Yogurt Power Bowl',
    type: 'breakfast',
    calories: 320,
    prepTime: 5,
    cookTime: 0,
    difficulty: 'easy',
    scheduledTime: '8:00 AM',
    completed: false,
    rating: 4.8,
    tags: ['high-protein', 'quick', 'healthy']
  });

  const [upcomingMeals] = useState<Meal[]>([
    {
      id: '2',
      name: 'Quinoa Power Salad',
      type: 'lunch',
      calories: 450,
      prepTime: 15,
      cookTime: 0,
      difficulty: 'easy',
      scheduledTime: '12:30 PM',
      completed: false,
      rating: 4.6,
      tags: ['vegetarian', 'fiber-rich']
    },
    {
      id: '3',
      name: 'Grilled Salmon & Vegetables',
      type: 'dinner',
      calories: 380,
      prepTime: 10,
      cookTime: 25,
      difficulty: 'medium',
      scheduledTime: '7:00 PM',
      completed: false,
      rating: 4.9,
      tags: ['protein', 'omega-3']
    }
  ].filter(meal => userMealTypes.includes(meal.type)));

  const [todayProgress] = useState({
    completed: 0,
    total: 3,
    percentage: 0
  });

  const getMealEmoji = (type: string) => {
    const emojis = {
      breakfast: '🥞',
      lunch: '🥙',
      dinner: '🍽️',
      snack: '🍎'
    };
    return emojis[type as keyof typeof emojis] || '🍴';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  const getGreeting = () => {
    const timeOfDay = getTimeOfDay();
    const greetings = {
      morning: 'Good morning! ☀️',
      afternoon: 'Good afternoon! 🌤️',
      evening: 'Good evening! 🌙'
    };
    return greetings[timeOfDay];
  };

  const handleMarkComplete = (mealId: string) => {
    console.log('Mark complete:', mealId);
    if (mealId === currentMeal.id) {
      setCurrentMeal(prev => ({ ...prev, completed: true }));
    }
  };

  const handleSkipMeal = (mealId: string) => {
    console.log('Skip meal:', mealId);
  };

  const handleViewRecipe = (meal: Meal) => {
    console.log('View recipe for:', meal.name);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{getGreeting()}</h1>
          <p className="text-gray-600">Ready to cook your next meal?</p>
        </div>

        {/* Current/Featured Meal */}
        {currentMeal && !currentMeal.completed && (
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-orange-100 rounded-2xl">
                  <ChefHat className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Up Next</h2>
                  <p className="text-gray-500 capitalize">{currentMeal.type} • {currentMeal.scheduledTime}</p>
                </div>
              </div>
              
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(currentMeal.difficulty)}`}>
                {currentMeal.difficulty}
              </span>
            </div>

            {/* Featured Meal Card */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 mb-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className="text-5xl">
                  {getMealEmoji(currentMeal.type)}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{currentMeal.name}</h3>
                  
                  {/* Stats Row */}
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <Timer className="w-4 h-4" />
                      <span>Prep: {currentMeal.prepTime}m</span>
                    </div>
                    {currentMeal.cookTime > 0 && (
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Cook: {currentMeal.cookTime}m</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-1">
                      <span className="font-medium text-orange-600">{currentMeal.calories} cal</span>
                    </div>
                    {currentMeal.rating && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span>{currentMeal.rating}</span>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  {currentMeal.tags && (
                    <div className="flex flex-wrap gap-2">
                      {currentMeal.tags.map((tag, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-white/80 text-orange-700 text-xs rounded-full font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button 
                onClick={() => handleViewRecipe(currentMeal)}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-colors font-medium"
              >
                <Book className="w-4 h-4" />
                <span>Recipe</span>
              </button>
              
              <button 
                onClick={() => handleMarkComplete(currentMeal.id)}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Complete</span>
              </button>
              
              <button className="flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-medium">
                <RefreshCw className="w-4 h-4" />
                <span>Swap</span>
              </button>
              
              <button 
                onClick={() => handleSkipMeal(currentMeal.id)}
                className="flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors font-medium"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip</span>
              </button>
            </div>
          </div>
        )}

        {/* Progress Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Today's Progress</h3>
            <div className="text-right">
              <div className="text-xl font-bold text-orange-600">{todayProgress.percentage}%</div>
              <div className="text-xs text-gray-500">Complete</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div 
              className="bg-orange-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${todayProgress.percentage}%` }}
            />
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span>{todayProgress.completed} completed</span>
            <span>{todayProgress.total - todayProgress.completed} remaining</span>
          </div>
        </div>

        {/* Upcoming Meals */}
        {upcomingMeals.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Coming Up</h3>
                <p className="text-sm text-gray-500">Your planned meals for today</p>
              </div>
            </div>

            <div className="space-y-4">
              {upcomingMeals.map((meal) => (
                <div 
                  key={meal.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => handleViewRecipe(meal)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {getMealEmoji(meal.type)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{meal.name}</h4>
                      <div className="flex items-center space-x-3 text-sm text-gray-600">
                        <span className="capitalize">{meal.type}</span>
                        <span>•</span>
                        <span>{meal.calories} cal</span>
                        <span>•</span>
                        <span>{meal.prepTime + meal.cookTime} min</span>
                        <span>•</span>
                        <span className="capitalize">{meal.difficulty}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Planned for {meal.scheduledTime}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {meal.rating && (
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span>{meal.rating}</span>
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewRecipe(meal);
                      }}
                      className="text-orange-600 hover:text-orange-700 text-sm font-medium px-3 py-1 rounded-lg hover:bg-orange-50 transition-colors"
                    >
                      Recipe
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievement/Motivation */}
        {todayProgress.percentage === 100 && (
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white text-center">
            <div className="text-4xl mb-3">🎉</div>
            <h3 className="text-xl font-bold mb-2">Fantastic Job!</h3>
            <p className="text-green-100">You've completed all your planned meals for today!</p>
          </div>
        )}

        {/* No Meals State */}
        {!currentMeal && upcomingMeals.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Meals Planned</h3>
            <p className="text-gray-600 mb-6">Create a meal plan to start cooking delicious meals!</p>
            <button className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
              Create Meal Plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernMealsView;