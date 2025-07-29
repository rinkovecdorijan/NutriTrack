import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, User, Target, Utensils, Sparkles } from 'lucide-react';

interface OnboardingData {
  name: string;
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  dailyCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  dietaryRestrictions: string[];
  foodPreferences: string[];
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<Partial<OnboardingData>>({
    name: '',
    age: 25,
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    goal: 'maintain_weight',
    dailyCalories: 1650,
    targetProtein: 125,
    targetCarbs: 165,
    targetFat: 65,
    dietaryRestrictions: [],
    foodPreferences: []
  });

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    onComplete(data as OnboardingData);
  };

  // Calculate calories based on user inputs
  const calculateCalories = () => {
    const { weight = 70, height = 170, age = 25, activityLevel = 'moderate', goal = 'maintain_weight' } = data;
    
    // BMR calculation (Mifflin-St Jeor)
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5; // Male formula for simplicity
    
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    
    const tdee = bmr * activityMultipliers[activityLevel];
    
    const goalMultipliers = {
      lose_weight: 0.8,
      maintain_weight: 1.0,
      gain_weight: 1.2,
      build_muscle: 1.15
    };
    
    const targetCalories = Math.round(tdee * goalMultipliers[goal]);
    
    updateData({
      dailyCalories: targetCalories,
      targetProtein: Math.round(weight * 1.8), // 1.8g per kg
      targetCarbs: Math.round(targetCalories * 0.4 / 4), // 40% of calories
      targetFat: Math.round(targetCalories * 0.3 / 9) // 30% of calories
    });
  };

  const steps = [
    // Step 1: Welcome
    {
      title: "Welcome to NutriTrack!",
      subtitle: "Let's create your personalized nutrition plan",
      content: (
        <div className="text-center py-8">
          <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Your nutrition journey starts here
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            In just a few simple steps, we'll create a meal plan that fits perfectly with your lifestyle and goals.
          </p>
        </div>
      )
    },

    // Step 2: Basic Info
    {
      title: "Tell us about yourself",
      subtitle: "Basic information to get started",
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <User size={48} className="mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Let's get to know you</h3>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">What's your name?</label>
            <input
              type="text"
              value={data.name || ''}
              onChange={(e) => updateData({ name: e.target.value })}
              placeholder="Enter your name"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
              <input
                type="number"
                value={data.age || 25}
                onChange={(e) => updateData({ age: parseInt(e.target.value) || 25 })}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
              <input
                type="number"
                value={data.weight || 70}
                onChange={(e) => updateData({ weight: parseInt(e.target.value) || 70 })}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
              <input
                type="number"
                value={data.height || 170}
                onChange={(e) => updateData({ height: parseInt(e.target.value) || 170 })}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
              />
            </div>
          </div>
        </div>
      )
    },

    // Step 3: Activity & Goals
    {
      title: "Your activity level & goals",
      subtitle: "Help us understand your lifestyle",
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Target size={48} className="mx-auto text-blue-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">What's your goal?</h3>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Activity Level</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                { value: 'sedentary', label: 'Sedentary', desc: 'Desk job, minimal exercise' },
                { value: 'light', label: 'Light Activity', desc: 'Light exercise 1-3 days/week' },
                { value: 'moderate', label: 'Moderate', desc: 'Exercise 3-5 days/week' },
                { value: 'active', label: 'Active', desc: 'Exercise 6-7 days/week' },
                { value: 'very_active', label: 'Very Active', desc: 'Intense exercise daily' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateData({ activityLevel: option.value as any })}
                  className={`p-3 text-left rounded-xl border-2 transition-colors ${
                    data.activityLevel === option.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-600">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Primary Goal</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'lose_weight', label: 'Lose Weight', emoji: '⬇️' },
                { value: 'maintain_weight', label: 'Maintain', emoji: '⚖️' },
                { value: 'gain_weight', label: 'Gain Weight', emoji: '⬆️' },
                { value: 'build_muscle', label: 'Build Muscle', emoji: '💪' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateData({ goal: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    data.goal === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="font-medium text-gray-900">{option.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )
    },

    // Step 4: Calorie Targets
    {
      title: "Your nutrition targets",
      subtitle: "We've calculated your daily needs",
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Utensils size={48} className="mx-auto text-orange-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Your personalized targets</h3>
            <p className="text-gray-600 mt-2">You can adjust these anytime later</p>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 border border-green-100">
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{data.dailyCalories}</div>
                <div className="text-sm text-gray-600">Daily Calories</div>
                <input
                  type="range"
                  min="1200"
                  max="3000"
                  value={data.dailyCalories || 1650}
                  onChange={(e) => updateData({ dailyCalories: parseInt(e.target.value) })}
                  className="w-full mt-2"
                />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{data.targetProtein}g</div>
                <div className="text-sm text-gray-600">Daily Protein</div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={data.targetProtein || 125}
                  onChange={(e) => updateData({ targetProtein: parseInt(e.target.value) })}
                  className="w-full mt-2"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{data.targetCarbs}g</div>
                <div className="text-sm text-gray-600">Daily Carbs</div>
                <input
                  type="range"
                  min="50"
                  max="300"
                  value={data.targetCarbs || 165}
                  onChange={(e) => updateData({ targetCarbs: parseInt(e.target.value) })}
                  className="w-full mt-2"
                />
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{data.targetFat}g</div>
                <div className="text-sm text-gray-600">Daily Fat</div>
                <input
                  type="range"
                  min="30"
                  max="150"
                  value={data.targetFat || 65}
                  onChange={(e) => updateData({ targetFat: parseInt(e.target.value) })}
                  className="w-full mt-2"
                />
              </div>
            </div>
          </div>

          <button
            onClick={calculateCalories}
            className="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 transition-colors"
          >
            🔄 Recalculate based on my info
          </button>
        </div>
      )
    },

    // Step 5: Ready to Go
    {
      title: "You're all set!",
      subtitle: "Your personalized meal plan is ready",
      content: (
        <div className="text-center py-8">
          <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome aboard, {data.name}! 🎉
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto mb-8">
            Your personalized nutrition plan is ready. We've created meal suggestions, set your targets, and prepared everything you need to succeed.
          </p>
          
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-600">{data.dailyCalories}</div>
              <div className="text-xs text-gray-600">Daily Calories</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-600">{data.targetProtein}g</div>
              <div className="text-xs text-gray-600">Protein Target</div>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-orange-600">AI</div>
              <div className="text-xs text-gray-600">Powered</div>
            </div>
          </div>
        </div>
      )
    }
  ];

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header with Progress */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-600">
            Step {currentStep + 1} of {steps.length}
          </div>
          <div className="text-sm font-medium text-green-600">
            {Math.round(progress)}% Complete
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Step Content */}
      <main className="flex-1 px-6 py-8">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{step.title}</h1>
            <p className="text-gray-600">{step.subtitle}</p>
          </div>
          
          <div className="animate-scale-in">
            {step.content}
          </div>
        </div>
      </main>

      {/* Navigation */}
      <footer className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors ${
              currentStep === 0
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ChevronLeft size={20} />
            <span>Back</span>
          </button>

          {currentStep === steps.length - 1 ? (
            <button
              onClick={handleComplete}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 font-medium"
            >
              <span>Start My Journey</span>
              <Sparkles size={20} />
            </button>
          ) : (
            <button
              onClick={nextStep}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 font-medium"
            >
              <span>Next</span>
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

export default OnboardingFlow;