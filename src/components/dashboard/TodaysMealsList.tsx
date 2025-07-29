import React from 'react';
import { CheckCircle, Clock, MoreHorizontal } from 'lucide-react';
import { MealItem } from '../../types/nutrition';

// Mock data - will be replaced with real data from hooks
const mockTodaysMeals: (MealItem & { isCompleted: boolean })[] = [
  {
    id: '1',
    name: 'Oatmeal with Berries',
    calories: 420,
    protein: 15,
    carbs: 65,
    fat: 8,
    type: 'breakfast',
    isCompleted: true,
  },
  {
    id: '2',
    name: 'Turkey & Avocado Sandwich',
    calories: 620,
    protein: 35,
    carbs: 45,
    fat: 28,
    type: 'lunch',
    isCompleted: true,
  },
  {
    id: '3',
    name: 'Grilled Chicken Dinner',
    calories: 580,
    protein: 45,
    carbs: 35,
    fat: 28,
    type: 'dinner',
    isCompleted: false,
  },
  {
    id: '4',
    name: 'Apple with Almonds',
    calories: 180,
    protein: 6,
    carbs: 20,
    fat: 12,
    type: 'snack',
    isCompleted: false,
  },
];

const TodaysMealsList: React.FC = () => {
  const meals = mockTodaysMeals;
  const completedMeals = meals.filter(meal => meal.isCompleted).length;
  const totalMeals = meals.length;

  const handleToggleMeal = (mealId: string) => {
    // TODO: Implement toggle meal completion
    console.log('Toggle meal completion:', mealId);
  };

  const handleMealOptions = (mealId: string) => {
    // TODO: Implement meal options (edit, replace, remove)
    console.log('Show meal options:', mealId);
  };

  const getMealTypeIcon = (type: MealItem['type']) => {
    const icons = {
      breakfast: '🌅',
      lunch: '☀️',
      dinner: '🌆',
      snack: '🍎',
    };
    return icons[type] || '🍽️';
  };

  const getMealTypeColor = (type: MealItem['type']) => {
    const colors = {
      breakfast: 'bg-yellow-100 text-yellow-800',
      lunch: 'bg-blue-100 text-blue-800',
      dinner: 'bg-purple-100 text-purple-800',
      snack: 'bg-green-100 text-green-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Today's Meals</h3>
          <p className="text-sm text-gray-600">
            {completedMeals} of {totalMeals} meals completed
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
            <div className="relative w-8 h-8">
              <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--color-primary-green)"
                  strokeWidth="3"
                  strokeDasharray={`${(completedMeals / totalMeals) * 100}, 100`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-gray-700">
                  {Math.round((completedMeals / totalMeals) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-3">
        {meals.map((meal) => (
          <div
            key={meal.id}
            className={`flex items-center space-x-4 p-4 rounded-xl border-2 transition-all duration-200 ${
              meal.isCompleted
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            {/* Completion Status */}
            <button
              onClick={() => handleToggleMeal(meal.id)}
              className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                meal.isCompleted
                  ? 'bg-green-500 border-green-500'
                  : 'border-gray-300 hover:border-green-400'
              }`}
            >
              {meal.isCompleted && (
                <CheckCircle size={14} className="text-white" />
              )}
            </button>

            {/* Meal Type Icon */}
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-lg">
                {getMealTypeIcon(meal.type)}
              </div>
            </div>

            {/* Meal Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className={`font-medium truncate ${
                  meal.isCompleted ? 'text-gray-600 line-through' : 'text-gray-900'
                }`}>
                  {meal.name}
                </h4>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  getMealTypeColor(meal.type)
                }`}>
                  {meal.type}
                </span>
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <span>{meal.calories} cal</span>
                <span>•</span>
                <span>{meal.protein}g protein</span>
              </div>
            </div>

            {/* Status Icon */}
            <div className="flex-shrink-0">
              {meal.isCompleted ? (
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle size={16} className="text-green-600" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                  <Clock size={16} className="text-orange-600" />
                </div>
              )}
            </div>

            {/* Options Menu */}
            <button
              onClick={() => handleMealOptions(meal.id)}
              className="flex-shrink-0 p-1 rounded-full hover:bg-gray-200 transition-colors"
            >
              <MoreHorizontal size={16} className="text-gray-400" />
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-xl">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-gray-900">
              {meals.reduce((sum, meal) => sum + (meal.isCompleted ? meal.calories : 0), 0)}
            </div>
            <div className="text-xs text-gray-600">Calories Logged</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-900">
              {meals.reduce((sum, meal) => sum + (meal.isCompleted ? meal.protein : 0), 0)}g
            </div>
            <div className="text-xs text-gray-600">Protein Consumed</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-900">
              {completedMeals}/{totalMeals}
            </div>
            <div className="text-xs text-gray-600">Meals Complete</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodaysMealsList;