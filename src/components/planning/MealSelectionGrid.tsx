import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Plus, Clock, Sparkles } from 'lucide-react';
import { MealSuggestion } from '../../lib/openai';

interface MealSelectionGridProps {
  meals: MealSuggestion[];
  userPreferences: { [key: string]: 'like' | 'dislike' };
  onMealFeedback: (meal: MealSuggestion, feedback: 'like' | 'dislike') => void;
  onAddToPlan: (meal: MealSuggestion) => void;
  isLoading?: boolean;
}

const MealSelectionGrid: React.FC<MealSelectionGridProps> = ({
  meals,
  userPreferences,
  onMealFeedback,
  onAddToPlan,
  isLoading = false
}) => {
  const [hoveredMeal, setHoveredMeal] = useState<string | null>(null);

  const getMealEmoji = (category: string) => {
    switch (category) {
      case 'breakfast': return '🍳';
      case 'lunch': return '🥗';
      case 'dinner': return '🍽️';
      case 'snack': return '🍎';
      default: return '🍴';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getUserFeedback = (mealName: string) => {
    return userPreferences[mealName];
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="bg-gray-200 rounded-xl h-64"></div>
          </div>
        ))}
      </div>
    );
  }

  if (meals.length === 0) {
    return (
      <div className="text-center py-12">
        <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No meal suggestions yet</h3>
        <p className="text-gray-600">Generate AI-powered meal suggestions to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {meals.map((meal) => {
        const userFeedback = getUserFeedback(meal.name);
        const isHovered = hoveredMeal === meal.id;
        
        return (
          <div
            key={meal.id}
            className={`relative bg-white rounded-xl border-2 transition-all duration-300 cursor-pointer group ${
              userFeedback === 'like' 
                ? 'border-green-400 bg-green-50' 
                : userFeedback === 'dislike'
                ? 'border-red-400 bg-red-50'
                : 'border-gray-200 hover:border-blue-300 hover:shadow-lg'
            }`}
            onMouseEnter={() => setHoveredMeal(meal.id)}
            onMouseLeave={() => setHoveredMeal(null)}
          >
            {/* Meal Category Badge */}
            <div className="absolute top-3 left-3 z-10">
              <span className="bg-white/90 backdrop-blur-sm text-gray-700 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                <span className="mr-1">{getMealEmoji(meal.category)}</span>
                {meal.category}
              </span>
            </div>

            {/* Feedback Buttons */}
            <div className={`absolute top-3 right-3 z-10 flex space-x-2 transition-opacity duration-200 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMealFeedback(meal, 'like');
                }}
                className={`p-2 rounded-full transition-all ${
                  userFeedback === 'like'
                    ? 'bg-green-500 text-white'
                    : 'bg-white/90 text-gray-600 hover:bg-green-500 hover:text-white'
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMealFeedback(meal, 'dislike');
                }}
                className={`p-2 rounded-full transition-all ${
                  userFeedback === 'dislike'
                    ? 'bg-red-500 text-white'
                    : 'bg-white/90 text-gray-600 hover:bg-red-500 hover:text-white'
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>

            {/* Meal Card Content */}
            <div className="p-6">
              {/* Meal Header */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {meal.name}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3">
                  {meal.description}
                </p>
              </div>

              {/* Nutrition Info */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{meal.calories}</div>
                  <div className="text-xs text-gray-500">calories</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">{meal.protein}g</div>
                  <div className="text-xs text-gray-500">protein</div>
                </div>
              </div>

              {/* Meal Details */}
              <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{(meal.prepTime || 0) + (meal.cookTime || 0)} min</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(meal.difficulty || 'easy')}`}>
                  {meal.difficulty || 'easy'}
                </span>
              </div>

              {/* Ingredients Preview */}
              <div className="mb-4">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Ingredients: </span>
                  {meal.ingredients && meal.ingredients.length > 0 
                    ? `${meal.ingredients.slice(0, 3).join(', ')}${meal.ingredients.length > 3 ? ` +${meal.ingredients.length - 3} more` : ''}`
                    : 'Ingredients not specified'
                  }
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  console.log('Add to Plan clicked for meal:', meal.name);
                  onAddToPlan(meal);
                }}
                className={`w-full py-2 px-4 rounded-lg font-medium transition-all ${
                  userFeedback === 'like'
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Add to Plan
              </button>
            </div>

            {/* Liked/Disliked Overlay */}
            {userFeedback && (
              <div className={`absolute inset-0 rounded-xl flex items-center justify-center transition-opacity ${
                userFeedback === 'like' 
                  ? 'bg-green-500/10' 
                  : 'bg-red-500/10'
              }`}>
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                  userFeedback === 'like'
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                }`}>
                  {userFeedback === 'like' ? (
                    <>
                      <ThumbsUp className="w-5 h-5" />
                      <span className="font-medium">Liked</span>
                    </>
                  ) : (
                    <>
                      <ThumbsDown className="w-5 h-5" />
                      <span className="font-medium">Not Interested</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MealSelectionGrid;