import React, { useState } from 'react';
import { Clock, CheckCircle, SkipForward, RefreshCw, Book, TrendingUp } from 'lucide-react';
import useProgressiveMeals from '../../hooks/useProgressiveMeals';
import RecipeModal from '../recipes/RecipeModal';

const MealsTab: React.FC = () => {
  const {
    currentMeal,
    nextMeal,
    upcomingMeals,
    todayProgress,
    isLoading,
    error,
    completeMeal,
    skipMeal,
    fetchTodaysMeals,
    getTimeGreeting
  } = useProgressiveMeals();

  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<any>(null);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getMealEmoji = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return '🍳';
      case 'lunch': return '🥗';
      case 'dinner': return '🍽️';
      case 'snack': return '🍎';
      default: return '🍴';
    }
  };

  const handleViewRecipe = (meal: any) => {
    setSelectedMeal(meal);
    setShowRecipeModal(true);
  };

  const handleMarkComplete = (mealId: string) => {
    completeMeal(mealId);
  };

  const handleSkipMeal = (mealId: string) => {
    skipMeal(mealId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your meals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center pt-4">
        <div className="flex items-center justify-center space-x-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{getTimeGreeting()}!</h1>
            <p className="text-gray-500 text-sm mt-1">Ready to cook your next meal?</p>
          </div>
          <button
            onClick={fetchTodaysMeals}
            disabled={isLoading}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {!currentMeal && !nextMeal && upcomingMeals.length === 0 ? (
        /* No Meals Planned */
        <div className="card p-8 text-center">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Meals Planned Today</h3>
          <p className="text-gray-600 mb-4">Create a meal plan to start cooking!</p>
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Create Meal Plan
          </button>
        </div>
      ) : (
        <>
          {/* Current Meal */}
          {currentMeal && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Current Meal</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(currentMeal.difficulty)}`}>
                  {currentMeal.difficulty}
                </span>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="text-4xl">{getMealEmoji(currentMeal.meal_type)}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">{currentMeal.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Prep: {currentMeal.prep_time}m</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Cook: {currentMeal.cook_time}m</span>
                      </div>
                      <span>•</span>
                      <span>{currentMeal.calories} cal</span>
                    </div>
                    <p className="text-sm text-blue-600 mt-2 capitalize">
                      {currentMeal.meal_type} • Planned for {currentMeal.planned_time}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button 
                  onClick={() => handleViewRecipe(currentMeal)}
                  className="bg-blue-600 text-white py-3 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  <Book className="w-4 h-4 inline mr-2" />
                  View Recipe
                </button>
                <button 
                  onClick={() => handleMarkComplete(currentMeal.id)}
                  className="bg-green-500 text-white py-3 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                >
                  <CheckCircle className="w-4 h-4 inline mr-2" />
                  Mark Complete
                </button>
                <button className="bg-gray-100 text-gray-700 py-3 px-4 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                  <RefreshCw className="w-4 h-4 inline mr-2" />
                  Swap Meal
                </button>
                <button 
                  onClick={() => handleSkipMeal(currentMeal.id)}
                  className="bg-gray-100 text-gray-700 py-3 px-4 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                >
                  <SkipForward className="w-4 h-4 inline mr-2" />
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* Up Next */}
          {nextMeal && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Up Next</h3>
                <Clock className="w-5 h-5 text-gray-400" />
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-4">
                  <div className="text-2xl">{getMealEmoji(nextMeal.meal_type)}</div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{nextMeal.name}</h4>
                    <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                      <span className="capitalize">{nextMeal.meal_type}</span>
                      <span>•</span>
                      <span>{nextMeal.prep_time + nextMeal.cook_time} min total</span>
                      <span>•</span>
                      <span className="capitalize">{nextMeal.difficulty}</span>
                      <span>•</span>
                      <span>{nextMeal.calories} cal</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Planned for {nextMeal.planned_time}</p>
                  </div>
                  <button
                    onClick={() => handleViewRecipe(nextMeal)}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Preview Recipe
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Progress Summary */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Today's Progress</h3>
              <div className="text-right">
                <div className="text-lg font-bold text-blue-600">{todayProgress.percentage}%</div>
                <div className="text-xs text-gray-500">Complete</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-700"
                style={{ width: `${todayProgress.percentage}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-sm text-gray-600 mb-4">
              <span>{todayProgress.completed} completed</span>
              <span>{todayProgress.total - todayProgress.completed} remaining</span>
            </div>
            
            <div className="space-y-3">
              {upcomingMeals.map((meal) => (
                <div 
                  key={meal.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    meal.is_completed
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {meal.is_completed ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                    )}
                    <div>
                      <span className="font-medium text-gray-900 capitalize">{meal.meal_type}</span>
                      <div className="text-sm text-gray-600">{meal.name}</div>
                      {meal.completed_at && (
                        <div className="text-xs text-green-600">
                          Completed at {new Date(meal.completed_at).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`text-sm font-medium ${
                      meal.is_completed ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {meal.calories} cal
                    </span>
                    {!meal.is_completed && (
                      <button
                        onClick={() => handleViewRecipe(meal)}
                        className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                      >
                        Recipe
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievement/Encouragement */}
          {todayProgress.percentage === 100 && (
            <div className="card p-6 bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <div className="text-center">
                <div className="text-4xl mb-2">🎉</div>
                <h3 className="text-lg font-semibold text-green-900 mb-1">Great Job!</h3>
                <p className="text-green-700 text-sm">You've completed all your planned meals for today!</p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Recipe Modal */}
      <RecipeModal
        isOpen={showRecipeModal}
        onClose={() => setShowRecipeModal(false)}
        mealName={selectedMeal?.name || ''}
        ingredients={selectedMeal?.ingredients || []}
        onMarkComplete={selectedMeal?.is_completed ? undefined : () => handleMarkComplete(selectedMeal?.id)}
      />
    </div>
  );
};

export default MealsTab;