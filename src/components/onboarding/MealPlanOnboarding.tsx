import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';

interface OnboardingData {
  foodPreferences: string[];
  dietaryRestrictions: string[];
  primaryGoal: string;
  mealsPerDay: string[];
}

interface MealPlanOnboardingProps {
  onComplete: (data: OnboardingData) => void;
  onSkip: () => void;
}

const MealPlanOnboarding: React.FC<MealPlanOnboardingProps> = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    foodPreferences: [],
    dietaryRestrictions: [],
    primaryGoal: '',
    mealsPerDay: ['breakfast', 'lunch', 'dinner']
  });

  const foodOptions = [
    { id: 'chicken', label: 'Chicken', emoji: '🐔' },
    { id: 'beef', label: 'Beef', emoji: '🥩' },
    { id: 'fish', label: 'Fish', emoji: '🐟' },
    { id: 'pasta', label: 'Pasta', emoji: '🍝' },
    { id: 'rice', label: 'Rice', emoji: '🍚' },
    { id: 'vegetables', label: 'Vegetables', emoji: '🥬' },
    { id: 'pizza', label: 'Pizza', emoji: '🍕' },
    { id: 'salads', label: 'Salads', emoji: '🥗' },
    { id: 'soup', label: 'Soup', emoji: '🍲' },
    { id: 'eggs', label: 'Eggs', emoji: '🥚' },
    { id: 'sandwiches', label: 'Sandwiches', emoji: '🥪' },
    { id: 'mexican', label: 'Mexican Food', emoji: '🌮' }
  ];

  const dietaryOptions = [
    { id: 'none', label: 'No restrictions', emoji: '✨' },
    { id: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
    { id: 'vegan', label: 'Vegan', emoji: '🌱' },
    { id: 'gluten-free', label: 'Gluten-free', emoji: '🌾' },
    { id: 'dairy-free', label: 'Dairy-free', emoji: '🥛' },
    { id: 'keto', label: 'Keto', emoji: '🥑' },
    { id: 'paleo', label: 'Paleo', emoji: '🦣' },
    { id: 'low-carb', label: 'Low-carb', emoji: '🥒' }
  ];

  const goalOptions = [
    { id: 'lose-weight', label: 'Lose Weight', emoji: '⚖️', desc: 'Healthy weight loss' },
    { id: 'build-muscle', label: 'Build Muscle', emoji: '💪', desc: 'Gain lean muscle' },
    { id: 'stay-healthy', label: 'Stay Healthy', emoji: '❤️', desc: 'Maintain current health' },
    { id: 'gain-weight', label: 'Gain Weight', emoji: '📈', desc: 'Healthy weight gain' }
  ];

  const mealOptions = [
    { id: 'breakfast', label: 'Breakfast', emoji: '🍳' },
    { id: 'lunch', label: 'Lunch', emoji: '🥪' },
    { id: 'dinner', label: 'Dinner', emoji: '🍽️' },
    { id: 'snacks', label: 'Snacks', emoji: '🍎' }
  ];

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item) 
      ? array.filter(i => i !== item)
      : [...array, item];
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(data);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return data.foodPreferences.length > 0;
      case 2: return data.dietaryRestrictions.length > 0;
      case 3: return data.primaryGoal !== '';
      case 4: return data.mealsPerDay.length > 0;
      default: return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What do you like to eat?</h2>
              <p className="text-gray-600">Select your favorite foods (choose as many as you like)</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {foodOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setData(prev => ({
                    ...prev,
                    foodPreferences: toggleArrayItem(prev.foodPreferences, option.id)
                  }))}
                  className={`p-4 rounded-xl border-2 transition-all text-center ${
                    data.foodPreferences.includes(option.id)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="text-sm font-medium">{option.label}</div>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Any dietary restrictions?</h2>
              <p className="text-gray-600">Let us know about any dietary preferences or restrictions</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dietaryOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setData(prev => ({
                    ...prev,
                    dietaryRestrictions: option.id === 'none' 
                      ? ['none'] 
                      : prev.dietaryRestrictions.includes('none')
                        ? [option.id]
                        : toggleArrayItem(prev.dietaryRestrictions.filter(r => r !== 'none'), option.id)
                  }))}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    data.dietaryRestrictions.includes(option.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="font-medium text-gray-900">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your main goal?</h2>
              <p className="text-gray-600">This helps us create the perfect meal plan for you</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goalOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setData(prev => ({ ...prev, primaryGoal: option.id }))}
                  className={`p-6 rounded-xl border-2 transition-all text-left ${
                    data.primaryGoal === option.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-3xl">{option.emoji}</span>
                    <div>
                      <div className="font-semibold text-gray-900">{option.label}</div>
                      <div className="text-sm text-gray-600">{option.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">How many meals per day?</h2>
              <p className="text-gray-600">Select which meals you'd like us to plan for you</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {mealOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setData(prev => ({
                    ...prev,
                    mealsPerDay: toggleArrayItem(prev.mealsPerDay, option.id)
                  }))}
                  className={`p-6 rounded-xl border-2 transition-all text-center ${
                    data.mealsPerDay.includes(option.id)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-3xl mb-2">{option.emoji}</div>
                  <div className="font-medium">{option.label}</div>
                </button>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Step {currentStep} of 4</span>
          <button 
            onClick={onSkip}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Skip setup
          </button>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
        {renderStep()}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8">
        <button
          onClick={handlePrev}
          disabled={currentStep === 1}
          className="flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <button
          onClick={handleNext}
          disabled={!canProceed()}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {currentStep === 4 ? (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Create My Plan</span>
            </>
          ) : (
            <>
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default MealPlanOnboarding;