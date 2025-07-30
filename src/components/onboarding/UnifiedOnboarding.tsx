import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, User, Target, Utensils, Sparkles, Check } from 'lucide-react';
import useCostEffectiveMealPlanner from '../../hooks/useCostEffectiveMealPlanner';

interface ProfileData {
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
}

interface MealPlanData {
  foodPreferences: string[];
  dietaryRestrictions: string[];
  primaryGoal: string;
  mealsPerDay: string[];
}

interface UnifiedOnboardingProps {
  onComplete: () => void;
}

const UnifiedOnboarding: React.FC<UnifiedOnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const { generateMealPlan } = useCostEffectiveMealPlanner();
  
  const [profileData, setProfileData] = useState<Partial<ProfileData>>({
    name: '',
    age: 25,
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    goal: 'maintain_weight',
    dailyCalories: 1650,
    targetProtein: 125,
    targetCarbs: 165,
    targetFat: 65
  });

  const [mealPlanData, setMealPlanData] = useState<MealPlanData>({
    foodPreferences: [],
    dietaryRestrictions: [],
    primaryGoal: '',
    mealsPerDay: ['breakfast', 'lunch', 'dinner']
  });

  const updateProfileData = (updates: Partial<ProfileData>) => {
    setProfileData(prev => ({ ...prev, ...updates }));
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

  const calculateCalories = () => {
    const { weight = 70, height = 170, age = 25, activityLevel = 'moderate', goal = 'maintain_weight' } = profileData;
    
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
    
    updateProfileData({
      dailyCalories: targetCalories,
      targetProtein: Math.round(weight * 1.8), // 1.8g per kg
      targetCarbs: Math.round(targetCalories * 0.4 / 4), // 40% of calories
      targetFat: Math.round(targetCalories * 0.3 / 9) // 30% of calories
    });

    // Map goals to meal plan goals
    const goalMapping = {
      lose_weight: 'lose-weight',
      maintain_weight: 'stay-healthy',
      gain_weight: 'gain-weight',
      build_muscle: 'build-muscle'
    };

    setMealPlanData(prev => ({
      ...prev,
      primaryGoal: goalMapping[goal]
    }));
  };

  const handleComplete = async () => {
    setIsGeneratingPlan(true);
    
    try {
      // Ensure profile data is calculated and meal plan data is properly set
      calculateCalories();
      
      // Ensure we have a valid primary goal
      if (!mealPlanData.primaryGoal) {
        const goalMapping = {
          lose_weight: 'lose-weight',
          maintain_weight: 'stay-healthy',
          gain_weight: 'gain-weight',
          build_muscle: 'build-muscle'
        };
        
        const mappedGoal = goalMapping[profileData.goal as keyof typeof goalMapping] || 'stay-healthy';
        setMealPlanData(prev => ({
          ...prev,
          primaryGoal: mappedGoal
        }));
      }
      
      // Small delay to ensure state updates are applied
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Generate meal plan with combined data
      await generateMealPlan({
        ...mealPlanData,
        primaryGoal: mealPlanData.primaryGoal || 'stay-healthy'
      });
      onComplete();
    } catch (error) {
      console.error('Error generating meal plan:', error);
      // Still complete onboarding even if meal plan generation fails
      onComplete();
    } finally {
      setIsGeneratingPlan(false);
    }
  };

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

  const steps = [
    // Step 1: Welcome
    {
      title: "Welcome to NutriTrack!",
      subtitle: "Let's create your personalized plan in 2 minutes",
      canProceed: true,
      content: (
        <div className="text-center py-8">
          <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Your journey to better nutrition starts here
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            We'll create a personalized meal plan and nutrition targets that fit perfectly with your lifestyle and goals.
          </p>
        </div>
      )
    },

    // Step 2: Basic Info
    {
      title: "Tell us about yourself",
      subtitle: "Basic information to get started",
      canProceed: profileData.name && profileData.name.length > 0,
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
              value={profileData.name || ''}
              onChange={(e) => updateProfileData({ name: e.target.value })}
              placeholder="Enter your name"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
              <input
                type="number"
                value={profileData.age || 25}
                onChange={(e) => updateProfileData({ age: parseInt(e.target.value) || 25 })}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
              <input
                type="number"
                value={profileData.weight || 70}
                onChange={(e) => updateProfileData({ weight: parseInt(e.target.value) || 70 })}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
              <input
                type="number"
                value={profileData.height || 170}
                onChange={(e) => updateProfileData({ height: parseInt(e.target.value) || 170 })}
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
      canProceed: true,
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
                  onClick={() => updateProfileData({ activityLevel: option.value as any })}
                  className={`p-3 text-left rounded-xl border-2 transition-colors ${
                    profileData.activityLevel === option.value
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
                { value: 'maintain_weight', label: 'Stay Healthy', emoji: '⚖️' },
                { value: 'gain_weight', label: 'Gain Weight', emoji: '⬆️' },
                { value: 'build_muscle', label: 'Build Muscle', emoji: '💪' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ goal: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.goal === option.value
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

    // Step 4: Food Preferences
    {
      title: "What do you like to eat?",
      subtitle: "Select your favorite foods",
      canProceed: mealPlanData.foodPreferences.length > 0,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Utensils size={48} className="mx-auto text-orange-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Choose your favorites</h3>
            <p className="text-gray-600 mt-2">Select as many as you like</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {foodOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setMealPlanData(prev => ({
                  ...prev,
                  foodPreferences: toggleArrayItem(prev.foodPreferences, option.id)
                }))}
                className={`p-4 rounded-xl border-2 transition-all text-center ${
                  mealPlanData.foodPreferences.includes(option.id)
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
      )
    },

    // Step 5: Dietary Restrictions
    {
      title: "Any dietary restrictions?",
      subtitle: "Let us know about any dietary preferences",
      canProceed: mealPlanData.dietaryRestrictions.length > 0,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold text-gray-900">Dietary preferences</h3>
            <p className="text-gray-600 mt-2">This helps us filter meal options</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dietaryOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setMealPlanData(prev => ({
                  ...prev,
                  dietaryRestrictions: option.id === 'none' 
                    ? ['none'] 
                    : prev.dietaryRestrictions.includes('none')
                      ? [option.id]
                      : toggleArrayItem(prev.dietaryRestrictions.filter(r => r !== 'none'), option.id)
                }))}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  mealPlanData.dietaryRestrictions.includes(option.id)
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
      )
    },

    // Step 6: Meal Planning
    {
      title: "How many meals per day?",
      subtitle: "Select which meals you'd like us to plan",
      canProceed: mealPlanData.mealsPerDay.length > 0,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold text-gray-900">Meal planning</h3>
            <p className="text-gray-600 mt-2">Choose which meals to include in your plan</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mealOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setMealPlanData(prev => ({
                  ...prev,
                  mealsPerDay: toggleArrayItem(prev.mealsPerDay, option.id)
                }))}
                className={`p-6 rounded-xl border-2 transition-all text-center ${
                  mealPlanData.mealsPerDay.includes(option.id)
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
      )
    },

    // Step 7: Your Targets (Auto-calculated)
    {
      title: "Your personalized targets",
      subtitle: "Based on your information, here are your daily goals",
      canProceed: true,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
              <Check size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Your nutrition targets</h3>
            <p className="text-gray-600 mt-2">You can adjust these anytime in your profile</p>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 border border-green-100">
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{profileData.dailyCalories}</div>
                <div className="text-sm text-gray-600">Daily Calories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{profileData.targetProtein}g</div>
                <div className="text-sm text-gray-600">Daily Protein</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{profileData.targetCarbs}g</div>
                <div className="text-sm text-gray-600">Daily Carbs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{profileData.targetFat}g</div>
                <div className="text-sm text-gray-600">Daily Fat</div>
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

    // Step 8: Ready to Go
    {
      title: "You're all set!",
      subtitle: "Creating your personalized meal plan",
      canProceed: true,
      content: (
        <div className="text-center py-8">
          <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome aboard, {profileData.name}! 🎉
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto mb-8">
            We're creating your personalized meal plan with realistic meals that match your preferences and goals.
          </p>
          
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-600">{profileData.dailyCalories}</div>
              <div className="text-xs text-gray-600">Daily Calories</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-600">{mealPlanData.foodPreferences.length}</div>
              <div className="text-xs text-gray-600">Food Types</div>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-orange-600">{mealPlanData.mealsPerDay.length}</div>
              <div className="text-xs text-gray-600">Meals/Day</div>
            </div>
          </div>
        </div>
      )
    }
  ];

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  if (isGeneratingPlan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-8"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Creating Your Meal Plan</h2>
          <p className="text-gray-600 mb-6">This will take just a moment...</p>
          <div className="bg-blue-50 rounded-lg p-6 max-w-md mx-auto">
            <p className="text-blue-700 text-sm">
              ✨ Analyzing your preferences<br />
              🍽️ Selecting balanced meals<br />
              📅 Creating your weekly schedule<br />
              🎯 Optimizing for your goals
            </p>
          </div>
        </div>
      </div>
    );
  }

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
        <div className="max-w-2xl mx-auto">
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
        <div className="max-w-2xl mx-auto flex justify-between items-center">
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
              disabled={!step.canProceed || isGeneratingPlan}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Create My Plan</span>
              <Sparkles size={20} />
            </button>
          ) : (
            <button
              onClick={nextStep}
              disabled={!step.canProceed}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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

export default UnifiedOnboarding;