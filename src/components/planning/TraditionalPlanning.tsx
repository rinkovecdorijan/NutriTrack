import React, { useState, useEffect } from 'react';
import { Sparkles, ShoppingCart, RefreshCw, Save } from 'lucide-react';
import useMealPlanner from '../../hooks/useMealPlanner';
import MealSelectionGrid from './MealSelectionGrid';
import ShoppingListModal from '../shopping/ShoppingListModal';

const TraditionalPlanning: React.FC = () => {
  const {
    mealSuggestions,
    userPreferences,
    selectedMeals,
    planDuration,
    isLoading,
    error,
    generateMealSuggestions,
    handleMealFeedback,
    setPlanDuration,
    addMealToPlan,
    removeMealFromPlan,
    regenerateSuggestions,
    saveMealPlan
  } = useMealPlanner();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [planName, setPlanName] = useState('');
  const [hasGeneratedInitial, setHasGeneratedInitial] = useState(false);
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null);
  const [savedPlanName, setSavedPlanName] = useState<string>('');

  // Generate initial suggestions when component mounts
  useEffect(() => {
    if (!hasGeneratedInitial && mealSuggestions.length === 0) {
      generateMealSuggestions();
      setHasGeneratedInitial(true);
    }
  }, [generateMealSuggestions, hasGeneratedInitial, mealSuggestions.length]);

  const handleSavePlan = async () => {
    if (!planName.trim()) return;
    
    const result = await saveMealPlan(planName.trim());
    if (result?.success) {
      setSavedPlanId(result.planId || null);
      setSavedPlanName(planName.trim());
      setShowSaveDialog(false);
      setPlanName('');
      // Could add success toast here
    }
  };

  const getDurationText = (duration: string) => {
    switch (duration) {
      case 'week': return '1 Week';
      case '2weeks': return '2 Weeks';
      case 'month': return '1 Month';
      default: return duration;
    }
  };

  return (
    <div className="space-y-6">
      {/* Plan Duration Selection */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Duration</h3>
        <div className="grid grid-cols-3 gap-3">
          {(['week', '2weeks', 'month'] as const).map((duration) => (
            <button
              key={duration}
              onClick={() => setPlanDuration(duration)}
              className={`py-3 px-4 rounded-lg font-medium transition-colors ${
                planDuration === duration
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getDurationText(duration)}
            </button>
          ))}
        </div>
      </div>

      {/* AI Meal Suggestions */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              AI Meal Suggestions
            </h3>
            <p className="text-gray-600 text-sm">
              Personalized recommendations based on your preferences
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={regenerateSuggestions}
              disabled={isLoading}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {mealSuggestions.length === 0 && (
              <button
                onClick={() => generateMealSuggestions()}
                disabled={isLoading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Suggestions
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <MealSelectionGrid
          meals={mealSuggestions}
          userPreferences={userPreferences}
          onMealFeedback={handleMealFeedback}
          onAddToPlan={addMealToPlan}
          isLoading={isLoading}
        />
      </div>

      {/* Selected Meals Preview */}
      {selectedMeals.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Your Meal Plan ({selectedMeals.length} meals)
            </h3>
            <button
              onClick={() => setShowSaveDialog(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Plan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedMeals.map((meal) => (
              <div key={meal.id} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{meal.name}</h4>
                  <button
                    onClick={() => removeMealFromPlan(meal.id)}
                    className="text-red-600 hover:text-red-800 text-xs"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex items-center space-x-3 text-xs text-gray-600">
                  <span>{meal.calories} cal</span>
                  <span>{meal.protein}g protein</span>
                  <span className="capitalize">{meal.category}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Nutrition Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Plan Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {selectedMeals.reduce((sum, meal) => sum + meal.calories, 0)}
                </div>
                <div className="text-gray-500">Total Calories</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {selectedMeals.reduce((sum, meal) => sum + meal.protein, 0)}g
                </div>
                <div className="text-gray-500">Total Protein</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">
                  {selectedMeals.reduce((sum, meal) => sum + meal.carbs, 0)}g
                </div>
                <div className="text-gray-500">Total Carbs</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">
                  {selectedMeals.reduce((sum, meal) => sum + meal.fat, 0)}g
                </div>
                <div className="text-gray-500">Total Fat</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate Shopping List */}
      {selectedMeals.length > 0 && (
        <div className="text-center">
          <button 
            onClick={() => setShowShoppingList(true)}
            disabled={!savedPlanId}
            className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium text-sm hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4 inline mr-2" />
            {savedPlanId ? 'Generate Shopping List' : 'Save Plan First'}
          </button>
          {!savedPlanId && (
            <p className="text-gray-500 text-xs mt-2">Save your meal plan to generate a shopping list</p>
          )}
        </div>
      )}

      {/* Save Plan Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Save Meal Plan</h3>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="Enter plan name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              onKeyPress={(e) => e.key === 'Enter' && handleSavePlan()}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePlan}
                disabled={!planName.trim() || isLoading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save Plan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping List Modal */}
      {savedPlanId && (
        <ShoppingListModal
          isOpen={showShoppingList}
          onClose={() => setShowShoppingList(false)}
          mealPlanId={savedPlanId}
          mealPlanName={savedPlanName || 'Meal Plan'}
        />
      )}
    </div>
  );
};

export default TraditionalPlanning;