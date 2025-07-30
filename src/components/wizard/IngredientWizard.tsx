import React, { useState } from 'react';
import { Camera, Type, Target, Calendar, Sparkles, Plus, X, Check } from 'lucide-react';
import useIngredientDetection from '../../hooks/useIngredientDetection';
import CameraCapture from '../common/CameraCapture';

const IngredientWizard: React.FC = () => {
  const {
    currentStep,
    capturedImage,
    confirmedIngredients,
    selectedGoals,
    selectedTimeframe,
    generatedMeals,
    isLoading,
    error,
    capturePhoto,
    addIngredient,
    removeIngredient,
    updateGoals,
    updateTimeframe,
    generateMeals,
    nextStep,
    prevStep,
    resetWizard
  } = useIngredientDetection();

  const [showCamera, setShowCamera] = useState(false);
  const [manualIngredient, setManualIngredient] = useState('');

  const availableGoals = [
    { id: 'high-protein', label: '🏋️ High Protein', description: 'Build muscle and stay satisfied' },
    { id: 'low-carb', label: '🥗 Low Carb', description: 'Reduce carbohydrates' },
    { id: 'quick-easy', label: '⚡ Quick & Easy', description: 'Ready in 30 minutes or less' },
    { id: 'weight-loss', label: '🎯 Weight Loss', description: 'Lower calorie options' },
    { id: 'family-friendly', label: '👨‍👩‍👧‍👦 Family Friendly', description: 'Kid-approved meals' },
    { id: 'budget-friendly', label: '💰 Budget Friendly', description: 'Affordable ingredients' }
  ];

  const timeframeOptions = [
    { id: 'today', label: 'Just Today', description: 'One meal for today' },
    { id: '3-days', label: 'Next 3 Days', description: 'Plan ahead for 3 days' },
    { id: 'week', label: 'This Week', description: 'Full week meal plan' }
  ];

  const handleAddManualIngredient = () => {
    if (manualIngredient.trim()) {
      addIngredient(manualIngredient.trim());
      setManualIngredient('');
    }
  };

  const toggleGoal = (goalId: string) => {
    const newGoals = selectedGoals.includes(goalId)
      ? selectedGoals.filter(g => g !== goalId)
      : [...selectedGoals, goalId];
    updateGoals(newGoals);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="text-center py-8">
            <Camera className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h4 className="text-xl font-semibold text-gray-900 mb-2">Take a Photo</h4>
            <p className="text-gray-600 mb-6">Capture your fridge, pantry, or available ingredients</p>
            
            <div className="space-y-3">
              <button 
                onClick={() => setShowCamera(true)}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <Camera className="w-5 h-5 inline mr-2" />
                Open Camera
              </button>
              <button 
                onClick={nextStep}
                className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                <Type className="w-5 h-5 inline mr-2" />
                Type Ingredients Instead
              </button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <h4 className="text-xl font-semibold text-gray-900 mb-2">
                {capturedImage ? 'Detected Ingredients' : 'Enter Your Ingredients'}
              </h4>
              <p className="text-gray-600">
                {capturedImage ? 'Review and edit the detected ingredients' : 'Add ingredients you have available'}
              </p>
            </div>

            {capturedImage && (
              <div className="mb-6 text-center">
                <img 
                  src={capturedImage} 
                  alt="Captured ingredients" 
                  className="max-w-full h-48 object-cover rounded-lg mx-auto"
                />
              </div>
            )}

            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Analyzing ingredients...</p>
              </div>
            ) : (
              <>
                {/* Current ingredients */}
                <div className="mb-6">
                  <h5 className="font-medium text-gray-900 mb-3">Your Ingredients:</h5>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {confirmedIngredients.map((ingredient, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        {ingredient}
                        <button
                          onClick={() => removeIngredient(ingredient)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Add ingredient manually */}
                <div className="mb-4">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={manualIngredient}
                      onChange={(e) => setManualIngredient(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddManualIngredient()}
                      placeholder="Add an ingredient..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddManualIngredient}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <Target className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h4 className="text-xl font-semibold text-gray-900 mb-2">Set Your Goals</h4>
              <p className="text-gray-600">What are you trying to achieve with your meals?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableGoals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => toggleGoal(goal.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    selectedGoals.includes(goal.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-semibold text-gray-900 mb-1">{goal.label}</h5>
                      <p className="text-sm text-gray-600">{goal.description}</p>
                    </div>
                    {selectedGoals.includes(goal.id) && (
                      <Check className="w-5 h-5 text-blue-500 mt-1" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <Calendar className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <h4 className="text-xl font-semibold text-gray-900 mb-2">Choose Timeframe</h4>
              <p className="text-gray-600">How long do you want to plan meals for?</p>
            </div>

            <div className="space-y-3">
              {timeframeOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => updateTimeframe(option.id)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                    selectedTimeframe === option.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-semibold text-gray-900">{option.label}</h5>
                      <p className="text-sm text-gray-600">{option.description}</p>
                    </div>
                    {selectedTimeframe === option.id && (
                      <Check className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <Sparkles className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h4 className="text-xl font-semibold text-gray-900 mb-2">Your Personalized Meals</h4>
              <p className="text-gray-600">AI-generated meals based on your ingredients and goals</p>
            </div>

            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Generating your perfect meals...</p>
              </div>
            ) : generatedMeals.length > 0 ? (
              <div className="space-y-4">
                {generatedMeals.map((meal, index) => (
                  <div key={index} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-gray-900">{meal.name}</h5>
                      <span className="text-sm text-blue-600">{meal.calories} cal</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{meal.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>⏱️ {meal.prepTime + meal.cookTime} min</span>
                      <span>📊 {meal.difficulty}</span>
                      <span className="capitalize">🍽️ {meal.category}</span>
                    </div>
                  </div>
                ))}
                
                <div className="text-center pt-4">
                  <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                    Use This Meal Plan
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No meals generated yet.</p>
                <button
                  onClick={generateMeals}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Generate Meals
                </button>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Step {currentStep} of 5</h3>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={`w-3 h-3 rounded-full transition-colors ${
                  step <= currentStep ? 'bg-blue-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step Content */}
        {renderStepContent()}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-4 py-2 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:text-gray-800 transition-colors"
          >
            Previous
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={resetWizard}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Start Over
            </button>
            
            {currentStep < 4 && confirmedIngredients.length > 0 && (
              <button
                onClick={nextStep}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Next
              </button>
            )}
            
            {currentStep === 4 && (
              <button
                onClick={generateMeals}
                disabled={isLoading}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                Generate Meals
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Camera Modal */}
      <CameraCapture
        isOpen={showCamera}
        onCapture={(imageData) => {
          capturePhoto(imageData);
          setShowCamera(false);
        }}
        onClose={() => setShowCamera(false)}
      />
    </div>
  );
};

export default IngredientWizard;