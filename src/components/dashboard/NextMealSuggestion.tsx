import React from 'react';
import { Clock, CheckCircle, RefreshCw, ChefHat } from 'lucide-react';
import { MealItem } from '../../types/nutrition';

// Mock data - will be replaced with real data from hooks
const mockNextMeal: MealItem = {
  id: '1',
  name: 'Grilled Chicken Dinner',
  calories: 580,
  protein: 45,
  carbs: 35,
  fat: 28,
  type: 'dinner',
  image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop'
};

const NextMealSuggestion: React.FC = () => {
  const nextMeal = mockNextMeal;
  const suggestedTime = '7:00 PM';
  const currentTime = new Date().toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const handleMarkEaten = () => {
    // TODO: Implement mark as eaten functionality
    console.log('Mark meal as eaten:', nextMeal.id);
  };

  const handleChangeMeal = () => {
    // TODO: Implement change meal functionality
    console.log('Change meal:', nextMeal.id);
  };

  if (!nextMeal) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            All meals completed! 🎉
          </h3>
          <p className="text-gray-600">
            Great job staying on track with your nutrition goals today.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Clock size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">NEXT MEAL</h3>
        </div>
        <div className="text-sm text-gray-500">
          Suggested at {suggestedTime}
        </div>
      </div>

      {/* Meal Content */}
      <div className="flex space-x-4 mb-6">
        {/* Meal Image */}
        <div className="flex-shrink-0">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-200">
            {nextMeal.image_url ? (
              <img 
                src={nextMeal.image_url} 
                alt={nextMeal.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ChefHat size={24} className="text-gray-400" />
              </div>
            )}
          </div>
        </div>

        {/* Meal Info */}
        <div className="flex-1 min-w-0">
          <h4 className="text-xl font-semibold text-gray-900 mb-2 truncate">
            {nextMeal.name}
          </h4>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <span className="font-medium">{nextMeal.calories}</span>
              <span>calories</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="font-medium">{nextMeal.protein}g</span>
              <span>protein</span>
            </div>
          </div>

          <div className="mt-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              nextMeal.type === 'breakfast' ? 'bg-yellow-100 text-yellow-800' :
              nextMeal.type === 'lunch' ? 'bg-blue-100 text-blue-800' :
              nextMeal.type === 'dinner' ? 'bg-purple-100 text-purple-800' :
              'bg-green-100 text-green-800'
            }`}>
              {nextMeal.type.charAt(0).toUpperCase() + nextMeal.type.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button 
          onClick={handleMarkEaten}
          className="btn-primary flex-1"
        >
          <CheckCircle size={18} className="mr-2" />
          Mark as Eaten
        </button>
        
        <button 
          onClick={handleChangeMeal}
          className="btn-secondary flex-shrink-0"
        >
          <RefreshCw size={18} className="mr-2" />
          Change
        </button>
      </div>

      {/* Time Until Meal */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
          <Clock size={16} />
          <span>
            It's {currentTime} - perfect timing for {nextMeal.type}!
          </span>
        </div>
      </div>
    </div>
  );
};

export default NextMealSuggestion;