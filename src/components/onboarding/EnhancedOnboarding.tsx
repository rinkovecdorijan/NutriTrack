import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, User, Target, Utensils, Sparkles, Check, Scale, ChefHat, Heart } from 'lucide-react';
import useEnhancedMealPlanner from '../../hooks/useEnhancedMealPlanner';

interface EnhancedProfileData {
  // Personal Info
  name: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  
  // Body Stats
  weight: number; // kg
  height: number; // cm
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  
  // Goals
  primaryGoal: 'lose-weight' | 'maintain-weight' | 'gain-weight' | 'build-muscle';
  targetWeight?: number;
  timeline: '1-month' | '3-months' | '6-months' | '1-year';
  
  // Food Profile
  allergies: string[];
  dietaryRestrictions: string[];
  cookingSkills: 'beginner' | 'intermediate' | 'advanced';
  maxPrepTime: number; // minutes
  kitchenEquipment: string[];
  
  // Meal Preferences  
  favouriteCuisines: string[];
  dislikedFoods: string[];
  mealsPerDay: string[];
  snackPreference: boolean;
  mealPrepStyle: 'daily' | 'batch' | 'mixed';
  
  // Calculated targets (auto-generated)
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

interface EnhancedOnboardingProps {
  onComplete: () => void;
}

const EnhancedOnboarding: React.FC<EnhancedOnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const { generateEnhancedMealPlan } = useEnhancedMealPlanner();
  
  const [profileData, setProfileData] = useState<EnhancedProfileData>({
    // Personal Info
    name: '',
    gender: 'male',
    age: 25,
    
    // Body Stats
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    
    // Goals
    primaryGoal: 'lose-weight',
    timeline: '3-months',
    
    // Food Profile
    allergies: [],
    dietaryRestrictions: [],
    cookingSkills: 'intermediate',
    maxPrepTime: 30,
    kitchenEquipment: ['stovetop', 'oven'],
    
    // Meal Preferences
    favouriteCuisines: [],
    dislikedFoods: [],
    mealsPerDay: ['breakfast', 'lunch', 'dinner'],
    snackPreference: false,
    mealPrepStyle: 'daily',
    
    // Calculated (will be auto-generated)
    bmr: 0,
    tdee: 0,
    targetCalories: 0,
    targetProtein: 0,
    targetCarbs: 0,
    targetFat: 0
  });

  // Calculate nutrition targets when body stats or goals change
  useEffect(() => {
    calculateNutritionTargets();
  }, [profileData.weight, profileData.height, profileData.age, profileData.gender, profileData.activityLevel, profileData.primaryGoal, calculateNutritionTargets]);

  const updateProfileData = (updates: Partial<EnhancedProfileData>) => {
    setProfileData(prev => ({ ...prev, ...updates }));
  };

  const calculateNutritionTargets = () => {
    const { weight, height, age, gender, activityLevel, primaryGoal } = profileData;
    
    // BMR calculation (Mifflin-St Jeor)
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
    
    // Activity multipliers
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    
    const tdee = bmr * activityMultipliers[activityLevel];
    
    // Goal-based calorie adjustments
    const goalMultipliers = {
      'lose-weight': 0.8, // 20% deficit
      'maintain-weight': 1.0,
      'gain-weight': 1.2, // 20% surplus
      'build-muscle': 1.1 // 10% surplus
    };
    
    const targetCalories = Math.round(tdee * goalMultipliers[primaryGoal]);
    
    // Macro calculations
    let proteinMultiplier = 1.6; // Base protein (g per kg body weight)
    if (primaryGoal === 'build-muscle') proteinMultiplier = 2.2;
    if (primaryGoal === 'lose-weight') proteinMultiplier = 2.0; // Higher protein for muscle preservation
    
    const targetProtein = Math.round(weight * proteinMultiplier);
    const targetFat = Math.round(targetCalories * 0.25 / 9); // 25% of calories from fat
    const targetCarbs = Math.round((targetCalories - (targetProtein * 4) - (targetFat * 9)) / 4);
    
    updateProfileData({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      targetCalories,
      targetProtein,
      targetCarbs,
      targetFat
    });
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

  const handleComplete = async () => {
    setIsGeneratingPlan(true);
    
    try {
      // Use the complete enhanced profile data
      await generateEnhancedMealPlan(profileData);
      onComplete();
    } catch (error) {
      console.error('Error generating enhanced meal plan:', error);
      onComplete(); // Still complete onboarding
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Option arrays
  const genderOptions = [
    { value: 'male', label: 'Male', emoji: '👨' },
    { value: 'female', label: 'Female', emoji: '👩' },
    { value: 'other', label: 'Other', emoji: '👤' }
  ];

  const activityOptions = [
    { value: 'sedentary', label: 'Sedentary', desc: 'Desk job, minimal exercise', multiplier: '1.2x' },
    { value: 'light', label: 'Light Activity', desc: 'Light exercise 1-3 days/week', multiplier: '1.4x' },
    { value: 'moderate', label: 'Moderate', desc: 'Exercise 3-5 days/week', multiplier: '1.6x' },
    { value: 'active', label: 'Active', desc: 'Exercise 6-7 days/week', multiplier: '1.7x' },
    { value: 'very_active', label: 'Very Active', desc: 'Intense exercise daily', multiplier: '1.9x' }
  ];

  const goalOptions = [
    { value: 'lose-weight', label: 'Lose Weight', emoji: '⬇️', desc: 'Create calorie deficit', color: 'text-red-600' },
    { value: 'maintain-weight', label: 'Stay Healthy', emoji: '⚖️', desc: 'Maintain current weight', color: 'text-green-600' },
    { value: 'gain-weight', label: 'Gain Weight', emoji: '⬆️', desc: 'Build mass gradually', color: 'text-blue-600' },
    { value: 'build-muscle', label: 'Build Muscle', emoji: '💪', desc: 'Optimize for strength', color: 'text-purple-600' }
  ];

  const timelineOptions = [
    { value: '1-month', label: '1 Month', desc: 'Quick results' },
    { value: '3-months', label: '3 Months', desc: 'Balanced approach' },
    { value: '6-months', label: '6 Months', desc: 'Sustainable change' },
    { value: '1-year', label: '1 Year', desc: 'Long-term transformation' }
  ];

  const allergyOptions = [
    'None', 'Dairy', 'Eggs', 'Fish', 'Shellfish', 'Tree Nuts', 'Peanuts', 'Wheat', 'Soy', 'Sesame'
  ];

  const restrictionOptions = [
    { id: 'none', label: 'No restrictions', emoji: '✨' },
    { id: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
    { id: 'vegan', label: 'Vegan', emoji: '🌱' },
    { id: 'gluten-free', label: 'Gluten-free', emoji: '🌾' },
    { id: 'dairy-free', label: 'Dairy-free', emoji: '🥛' },
    { id: 'keto', label: 'Keto', emoji: '🥑' },
    { id: 'paleo', label: 'Paleo', emoji: '🦣' },
    { id: 'low-carb', label: 'Low-carb', emoji: '🥒' }
  ];

  const skillOptions = [
    { value: 'beginner', label: 'Beginner', desc: 'Simple recipes only', emoji: '🌱' },
    { value: 'intermediate', label: 'Intermediate', desc: 'Some cooking experience', emoji: '👨‍🍳' },  
    { value: 'advanced', label: 'Advanced', desc: 'Complex recipes OK', emoji: '👨‍🍳⭐' }
  ];

  // const equipmentOptions = [
  //   'Stovetop', 'Oven', 'Microwave', 'Air Fryer', 'Slow Cooker', 'Blender', 'Food Processor', 'Grill'
  // ];

  const cuisineOptions = [
    { id: 'italian', label: 'Italian', emoji: '🍝' },
    { id: 'asian', label: 'Asian', emoji: '🍜' },
    { id: 'mexican', label: 'Mexican', emoji: '🌮' },
    { id: 'indian', label: 'Indian', emoji: '🍛' },
    { id: 'mediterranean', label: 'Mediterranean', emoji: '🫒' },
    { id: 'american', label: 'American', emoji: '🍔' },
    { id: 'middle-eastern', label: 'Middle Eastern', emoji: '🥙' },
    { id: 'thai', label: 'Thai', emoji: '🍤' }
  ];

  const mealOptions = [
    { id: 'breakfast', label: 'Breakfast', emoji: '🍳' },
    { id: 'lunch', label: 'Lunch', emoji: '🥪' },
    { id: 'dinner', label: 'Dinner', emoji: '🍽️' }
  ];

  const prepStyleOptions = [
    { value: 'daily', label: 'Daily Fresh', desc: 'Cook fresh each day', emoji: '🔥' },
    { value: 'batch', label: 'Batch Prep', desc: 'Cook in batches', emoji: '📦' },
    { value: 'mixed', label: 'Mixed', desc: 'Combination approach', emoji: '🔄' }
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
      subtitle: "Let's create your perfect meal plan in just 7 steps",
      canProceed: true,
      content: (
        <div className="text-center py-8">
          <div className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center animate-pulse">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Your personalized nutrition journey starts here
          </h2>
          <p className="text-lg text-gray-600 max-w-lg mx-auto mb-8">
            We'll collect some key information to create realistic, delicious meals that fit your lifestyle and help you reach your goals.
          </p>
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="bg-green-50 rounded-xl p-4">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">Goal-Based</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <ChefHat className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">AI-Powered</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <Heart className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">Personalized</div>
            </div>
          </div>
        </div>
      )
    },

    // Step 2: Personal Info
    {
      title: "Tell us about yourself",
      subtitle: "Basic information for accurate calculations",
      canProceed: profileData.name && profileData.name.trim().length >= 2,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <User size={48} className="mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Gender</label>
            <div className="grid grid-cols-3 gap-3">
              {genderOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ gender: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.gender === option.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="font-medium text-gray-900">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
            <input
              type="number"
              value={profileData.age || 25}
              onChange={(e) => updateProfileData({ age: parseInt(e.target.value) || 25 })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-lg"
              min="16" max="80"
            />
          </div>
        </div>
      )
    },

    // Step 3: Body Stats
    {
      title: "Your body stats",
      subtitle: "We need this to calculate your nutrition targets",
      canProceed: true,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Scale size={48} className="mx-auto text-blue-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Body Statistics</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
              <input
                type="number"
                value={profileData.weight || 70}
                onChange={(e) => updateProfileData({ weight: parseInt(e.target.value) || 70 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg"
                min="40" max="200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
              <input
                type="number"
                value={profileData.height || 170}
                onChange={(e) => updateProfileData({ height: parseInt(e.target.value) || 170 })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg"
                min="140" max="220"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Activity Level</label>
            <div className="space-y-3">
              {activityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ activityLevel: option.value as any })}
                  className={`w-full p-4 text-left rounded-xl border-2 transition-colors ${
                    profileData.activityLevel === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-gray-900">{option.label}</div>
                      <div className="text-sm text-gray-600">{option.desc}</div>
                    </div>
                    <div className="text-sm font-medium text-blue-600">{option.multiplier}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Real-time BMR preview */}
          {profileData.bmr > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-100">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Your estimated daily calories</div>
                <div className="text-2xl font-bold text-blue-600">{profileData.tdee} calories</div>
                <div className="text-xs text-gray-500">BMR: {profileData.bmr} × Activity: {activityOptions.find(o => o.value === profileData.activityLevel)?.multiplier}</div>
              </div>
            </div>
          )}
        </div>
      )
    },

    // Step 4: Health Goals
    {
      title: "What's your main goal?",
      subtitle: "This helps us customize your meal plan and portions",
      canProceed: true,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Target size={48} className="mx-auto text-purple-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Your Health Goal</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {goalOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => updateProfileData({ primaryGoal: option.value as any })}
                className={`p-6 text-center rounded-xl border-2 transition-colors ${
                  profileData.primaryGoal === option.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-3xl mb-3">{option.emoji}</div>
                <div className="font-medium text-gray-900 mb-1">{option.label}</div>
                <div className="text-sm text-gray-600">{option.desc}</div>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Timeline</label>
            <div className="grid grid-cols-2 gap-3">
              {timelineOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ timeline: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.timeline === option.value
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-600">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Goal-based calorie preview */}
          {profileData.targetCalories > 0 && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Your target daily calories</div>
                <div className="text-2xl font-bold text-purple-600">{profileData.targetCalories} calories</div>
                <div className="text-xs text-gray-500">
                  Protein: {profileData.targetProtein}g | Carbs: {profileData.targetCarbs}g | Fat: {profileData.targetFat}g
                </div>
              </div>
            </div>
          )}
        </div>
      )
    },

    // Step 5: Food Profile
    {
      title: "Food preferences & restrictions",
      subtitle: "Tell us about allergies, restrictions, and cooking style",
      canProceed: true,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <Utensils size={48} className="mx-auto text-orange-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Food Profile</h3>
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Food Allergies</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {allergyOptions.map(allergy => (
                <button
                  key={allergy}  
                  onClick={() => updateProfileData({
                    allergies: allergy === 'None' 
                      ? [] 
                      : profileData.allergies.includes(allergy)
                        ? profileData.allergies.filter(a => a !== allergy)
                        : [...profileData.allergies.filter(a => a !== 'None'), allergy]
                  })}
                  className={`p-3 rounded-lg border-2 text-sm transition-colors ${
                    (allergy === 'None' && profileData.allergies.length === 0) || profileData.allergies.includes(allergy)
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  {allergy}
                </button>
              ))}
            </div>
          </div>

          {/* Dietary Restrictions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Dietary Restrictions</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {restrictionOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => updateProfileData({
                    dietaryRestrictions: option.id === 'none' 
                      ? ['none'] 
                      : profileData.dietaryRestrictions.includes('none')
                        ? [option.id]
                        : toggleArrayItem(profileData.dietaryRestrictions.filter(r => r !== 'none'), option.id)
                  })}
                  className={`p-3 rounded-lg border-2 text-center transition-colors ${
                    profileData.dietaryRestrictions.includes(option.id)
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xl mb-1">{option.emoji}</div>
                  <div className="text-sm font-medium text-gray-900">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Cooking Skills */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Cooking Skills</label>
            <div className="grid grid-cols-3 gap-3">
              {skillOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ cookingSkills: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.cookingSkills === option.value
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="font-medium text-gray-900 mb-1">{option.label}</div>
                  <div className="text-xs text-gray-600">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Max Prep Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Cooking Time: {profileData.maxPrepTime} minutes
            </label>
            <input
              type="range"
              min="15"
              max="90"
              step="15"
              value={profileData.maxPrepTime}
              onChange={(e) => updateProfileData({ maxPrepTime: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>15 min</span>
              <span>45 min</span>
              <span>90 min</span>
            </div>
          </div>
        </div>
      )
    },

    // Step 6: Meal Preferences
    {
      title: "Your meal preferences",
      subtitle: "What cuisines do you enjoy and how do you like to eat?",
      canProceed: profileData.favouriteCuisines.length >= 2 && profileData.mealsPerDay.length >= 2,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <ChefHat size={48} className="mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Meal Preferences</h3>
          </div>

          {/* Favourite Cuisines */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Favourite Cuisines (select at least 2)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {cuisineOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => updateProfileData({
                    favouriteCuisines: toggleArrayItem(profileData.favouriteCuisines, option.id)
                  })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.favouriteCuisines.includes(option.id)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="text-sm font-medium">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Meals Per Day */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Meals to plan</label>
            <div className="grid grid-cols-3 gap-4">
              {mealOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => updateProfileData({
                    mealsPerDay: toggleArrayItem(profileData.mealsPerDay, option.id)
                  })}
                  className={`p-6 text-center rounded-xl border-2 transition-colors ${
                    profileData.mealsPerDay.includes(option.id)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-3xl mb-2">{option.emoji}</div>
                  <div className="font-medium">{option.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Snack Preference */}
          <div>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profileData.snackPreference}
                onChange={(e) => updateProfileData({ snackPreference: e.target.checked })}
                className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm font-medium text-gray-700">Include healthy snacks in my plan</span>
            </label>
          </div>

          {/* Meal Prep Style */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Meal Prep Style</label>
            <div className="grid grid-cols-3 gap-3">
              {prepStyleOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateProfileData({ mealPrepStyle: option.value as any })}
                  className={`p-4 text-center rounded-xl border-2 transition-colors ${
                    profileData.mealPrepStyle === option.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-2">{option.emoji}</div>
                  <div className="font-medium text-gray-900 mb-1">{option.label}</div>
                  <div className="text-xs text-gray-600">{option.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )
    },

    // Step 7: Review & Generate
    {
      title: "Review your nutrition plan",
      subtitle: "Everything looks good? Let's create your personalized meal plan!",
      canProceed: true,
      content: (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
              <Check size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Your Personalized Plan</h3>
            <p className="text-gray-600 mt-2">Ready for AI-powered meal recommendations</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4 border border-green-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{profileData.targetCalories}</div>
                <div className="text-sm text-gray-600">Daily Calories</div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{profileData.targetProtein}g</div>
                <div className="text-sm text-gray-600">Daily Protein</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border border-orange-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{profileData.targetCarbs}g</div>
                <div className="text-sm text-gray-600">Daily Carbs</div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{profileData.targetFat}g</div>
                <div className="text-sm text-gray-600">Daily Fat</div>
              </div>
            </div>
          </div>

          {/* Plan Summary */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Plan Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Goal:</span>
                <span className="ml-2 font-medium">{goalOptions.find(g => g.value === profileData.primaryGoal)?.label}</span>
              </div>
              <div>
                <span className="text-gray-600">Timeline:</span>
                <span className="ml-2 font-medium">{timelineOptions.find(t => t.value === profileData.timeline)?.label}</span>
              </div>
              <div>
                <span className="text-gray-600">Cuisines:</span>
                <span className="ml-2 font-medium">{profileData.favouriteCuisines.length} selected</span>
              </div>
              <div>
                <span className="text-gray-600">Meals:</span>
                <span className="ml-2 font-medium">{profileData.mealsPerDay.length} per day</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-600 mb-4">
              ✨ We'll use AI to create realistic, delicious meals that match your preferences and help you reach your {goalOptions.find(g => g.value === profileData.primaryGoal)?.label.toLowerCase()} goal.
            </p>
          </div>
        </div>
      )
    }
  ];

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  if (isGeneratingPlan) {
    return (
      <div className="fixed inset-0 bg-gray-50 flex items-center justify-center z-50 overflow-hidden">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-8"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Creating Your AI Meal Plan</h2>
          <p className="text-gray-600 mb-6">Using your profile to generate personalized recommendations...</p>
          <div className="bg-blue-50 rounded-lg p-6 max-w-md mx-auto text-left">
            <p className="text-blue-700 text-sm">
              🧠 Analyzing your nutrition needs<br />
              🍽️ Generating balanced meal options<br />
              📊 Optimizing for your {goalOptions.find(g => g.value === profileData.primaryGoal)?.label.toLowerCase()} goal<br />
              🎯 Creating your weekly schedule
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-50 flex flex-col z-50 overflow-hidden">
      {/* Fixed Header with Progress */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex-shrink-0">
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

      {/* Fixed Main Content Area */}
      <main className="flex-1 px-6 py-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto h-full flex flex-col">
          <div className="text-center mb-8 flex-shrink-0">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{step.title}</h1>
            <p className="text-gray-600">{step.subtitle}</p>
          </div>
          
          <div className="flex-1 animate-scale-in">
            {step.content}
          </div>
        </div>
      </main>

      {/* Fixed Footer Navigation */}
      <footer className="bg-white border-t border-gray-200 px-6 py-4 flex-shrink-0">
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

export default EnhancedOnboarding;