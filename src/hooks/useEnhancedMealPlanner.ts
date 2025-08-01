import { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
import { smartMealPlanEngine } from '../engines/smartMealPlanEngine';
import { UserNutritionProfile } from '../engines/nutritionEngine';
import mealDatabase from '../data/mealDatabase.json';

interface EnhancedOnboardingData {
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
  
  // Calculated targets
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

interface MealPlannerState {
  isGeneratingPlan: boolean;
  currentPlan: any | null;
  error: string | null;
  hasCompletedOnboarding: boolean;
}

const useEnhancedMealPlanner = () => {
  const { user } = useAuthStore();
  const [state, setState] = useState<MealPlannerState>({
    isGeneratingPlan: false,
    currentPlan: null,
    error: null,
    hasCompletedOnboarding: false
  });

  const generateEnhancedMealPlan = useCallback(async (enhancedData: EnhancedOnboardingData) => {
    if (!user) {
      console.error('No user found for meal plan generation');
      return;
    }

    console.log('Starting enhanced meal plan generation with data:', enhancedData);
    setState(prev => ({ ...prev, isGeneratingPlan: true, error: null }));

    try {
      const userEmail = user.email || user.user_metadata?.email || '';
      
      if (!userEmail) {
        throw new Error('User email is required but not found');
      }

      // Create comprehensive nutrition profile from enhanced onboarding data
      const userProfile: UserNutritionProfile = {
        // Personal info
        age: enhancedData.age,
        gender: enhancedData.gender,
        weight: enhancedData.weight,
        height: enhancedData.height,
        activityLevel: enhancedData.activityLevel === 'very_active' ? 'very-active' : enhancedData.activityLevel as any,
        
        // Goals
        primaryGoal: enhancedData.primaryGoal === 'maintain-weight' ? 'maintain' : enhancedData.primaryGoal as any,
        
        // Enhanced preferences
        foodPreferences: enhancedData.favouriteCuisines,
        cuisinePreferences: enhancedData.favouriteCuisines,
        dietaryRestrictions: enhancedData.dietaryRestrictions.filter(r => r !== 'none'),
        allergies: enhancedData.allergies.filter(a => a !== 'None'),
        dislikedFoods: enhancedData.dislikedFoods,
        
        // Meal timing with enhanced data
        mealTimingPreferences: {
          mealsPerDay: enhancedData.mealsPerDay.length + (enhancedData.snackPreference ? 1 : 0),
          preferredMealTimes: ['08:00', '12:00', '18:00', '15:00'], // Simplified to array
          intermittentFasting: {
            startHour: 20,
            endHour: 12
          }
        }
      };

      console.log('Created comprehensive user profile:', userProfile);

      // Generate meal plan using smart engine with GPT
      const smartPlan = await smartMealPlanEngine.generateSmartMealPlan(
        userProfile,
        mealDatabase.meals as any[],
        {
          useGPT: true,
          fallbackToDatabase: true,
          gptMealPercentage: 80, // Higher GPT usage for better quality
          prioritizeHealthScore: true,
          allowTreatGeneration: enhancedData.primaryGoal !== 'lose-weight' // No treats for weight loss
        }
      );

      if (!smartPlan || smartPlan.dailyPlans.length === 0) {
        throw new Error('Failed to generate meal plan');
      }

      console.log('Smart meal plan generated successfully');

      // Save enhanced profile to database
      await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: userEmail,
          profile: {
            // Personal info
            name: enhancedData.name,
            age: enhancedData.age,
            gender: enhancedData.gender,
            weight: enhancedData.weight,
            height: enhancedData.height,
            activity_level: enhancedData.activityLevel,
            
            // Goals
            primary_goal: enhancedData.primaryGoal,
            target_weight: enhancedData.targetWeight,
            timeline: enhancedData.timeline,
            
            // Nutrition targets
            calorie_goal: enhancedData.targetCalories,
            bmr: enhancedData.bmr,
            tdee: enhancedData.tdee,
            target_protein: enhancedData.targetProtein,
            target_carbs: enhancedData.targetCarbs,
            target_fat: enhancedData.targetFat,
            
            // Food profile
            allergies: enhancedData.allergies,
            dietary_restrictions: enhancedData.dietaryRestrictions,
            cooking_skills: enhancedData.cookingSkills,
            max_prep_time: enhancedData.maxPrepTime,
            kitchen_equipment: enhancedData.kitchenEquipment,
            
            // Meal preferences
            favourite_cuisines: enhancedData.favouriteCuisines,
            disliked_foods: enhancedData.dislikedFoods,
            meals_per_day: enhancedData.mealsPerDay,
            snack_preference: enhancedData.snackPreference,
            meal_prep_style: enhancedData.mealPrepStyle
          },
          updated_at: new Date().toISOString(),
        });

      // Save meal plan to database
      const savedPlan = await saveMealPlanToDatabase(smartPlan);

      setState(prev => ({
        ...prev,
        currentPlan: savedPlan,
        isGeneratingPlan: false,
        hasCompletedOnboarding: true
      }));

      console.log('Enhanced meal plan generation completed successfully');
      return savedPlan;

    } catch (error) {
      console.error('Error generating enhanced meal plan:', error);
      setState(prev => ({
        ...prev,
        error: `Failed to generate meal plan: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        isGeneratingPlan: false
      }));
      return null;
    }
  }, [user]);

  // Save meal plan to database
  const saveMealPlanToDatabase = async (plan: any) => {
    if (!user) throw new Error('User not authenticated');

    // Save meal plan
    const { data: savedPlan, error: planError } = await supabase
      .from('meal_plans')
      .insert({
        user_id: user.id,
        name: plan.name || 'AI-Generated Meal Plan',
        start_date: plan.startDate.toISOString().split('T')[0],
        end_date: plan.endDate.toISOString().split('T')[0],
        is_active: true
      })
      .select()
      .single();

    if (planError) throw planError;

    // Save individual meals and plan items
    for (const dailyPlan of plan.dailyPlans) {
      for (const [mealType, meal] of Object.entries(dailyPlan.meals)) {
        if (!meal) continue;

        // Save meal
        const { data: savedMeal, error: mealError } = await supabase
          .from('meals')
          .insert({
            user_id: user.id,
            name: (meal as any).name,
            total_calories: (meal as any).calories,
            total_protein: (meal as any).protein,
            total_carbs: (meal as any).carbs,
            total_fat: (meal as any).fat,
            meal_date: dailyPlan.date.toISOString().split('T')[0]
          })
          .select()
          .single();

        if (mealError) throw mealError;

        // Save plan item
        await supabase
          .from('meal_plan_items')
          .insert({
            meal_plan_id: savedPlan.id,
            meal_id: savedMeal.id,
            day_of_week: dailyPlan.date.getDay(),
            meal_type: mealType as any,
            planned_date: dailyPlan.date.toISOString().split('T')[0],
            is_completed: false
          });
      }
    }

    return { ...plan, id: savedPlan.id };
  };

  // Check if user has completed onboarding
  const checkOnboardingStatus = useCallback(async () => {
    if (!user) return false;

    try {
      console.log('Checking enhanced onboarding status for user:', user.id);
      
      const [profileResult, mealPlanResult] = await Promise.all([
        supabase
          .from('users')
          .select('profile')
          .eq('id', user.id)
          .single(),
        supabase
          .from('meal_plans')
          .select('id, name, created_at')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1)
      ]);

      const { data: userProfile, error: profileError } = profileResult;
      const { data: mealPlans, error: mealPlanError } = mealPlanResult;

      // Check for comprehensive profile data
      let hasValidProfile = false;
      if (!profileError && userProfile?.profile) {
        const profile = userProfile.profile;
        hasValidProfile = !!(
          profile.name && 
          profile.age && 
          profile.weight && 
          profile.height &&
          profile.calorie_goal &&
          profile.favourite_cuisines &&
          profile.meals_per_day
        );
      }

      let hasMealPlans = false;
      if (!mealPlanError && mealPlans && mealPlans.length > 0) {
        hasMealPlans = true;
      }

      const hasCompletedOnboarding = hasValidProfile || hasMealPlans;
      
      setState(prev => ({ ...prev, hasCompletedOnboarding }));
      return hasCompletedOnboarding;
      
    } catch (error) {
      console.error('Error checking enhanced onboarding status:', error);
      setState(prev => ({ ...prev, hasCompletedOnboarding: false }));
      return false;
    }
  }, [user]);

  return {
    ...state,
    generateEnhancedMealPlan,
    checkOnboardingStatus
  };
};

export default useEnhancedMealPlanner;