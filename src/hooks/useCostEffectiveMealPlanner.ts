import { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
// import { openai, callOpenAI } from '../lib/openai'; // Disabled for cost optimization
import mealDatabase from '../data/mealDatabase.json';
import { mealPlanEngine, MealItem as EngineMealItem } from '../engines/mealPlanEngine';
import { smartMealPlanEngine } from '../engines/smartMealPlanEngine';
import { UserNutritionProfile } from '../engines/nutritionEngine';
import { gptMealService } from '../services/gptService';

interface OnboardingData {
  foodPreferences: string[];
  dietaryRestrictions: string[];
  primaryGoal: string;
  mealsPerDay: string[];
}

interface MealItem {
  id: string;
  name: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: string[];
  tags: string[];
  cuisine: string;
}

interface WeeklyMealPlan {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  dailyPlans: DailyMealPlan[];
  totalCalories: number;
  avgDailyCalories: number;
  selectedMealTypes?: string[]; // User's selected meal types from onboarding
}

interface DailyMealPlan {
  date: Date;
  meals: {
    breakfast?: MealItem;
    lunch?: MealItem;
    dinner?: MealItem;
    snack?: MealItem;
  };
  totalCalories: number;
}

interface MealPlannerState {
  isGeneratingPlan: boolean;
  currentPlan: WeeklyMealPlan | null;
  error: string | null;
  hasCompletedOnboarding: boolean;
}

const useCostEffectiveMealPlanner = () => {
  const { user } = useAuthStore();
  const [state, setState] = useState<MealPlannerState>({
    isGeneratingPlan: false,
    currentPlan: null,
    error: null,
    hasCompletedOnboarding: false
  });

  // Check if user has completed onboarding - consolidated and reliable check
  const checkOnboardingStatus = useCallback(async () => {
    if (!user) return false;

    try {
      console.log('Checking onboarding status for user:', user.id);
      
      // Check both user profile and meal plans to determine onboarding completion
      const [profileResult, mealPlanResult] = await Promise.all([
        // Check user profile
        supabase
          .from('users')
          .select('profile')
          .eq('id', user.id)
          .single(),
        // Check meal plans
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

      // Handle profile errors specifically
      let hasValidProfile = false;
      if (profileError) {
        if (profileError.code === 'PGRST116') {
          // No rows returned - user has no profile record (needs onboarding)
          console.log('No user profile found - user needs onboarding');
          hasValidProfile = false;
        } else {
          console.error('Profile query error:', profileError);
          hasValidProfile = false;
        }
      } else {
        // Profile exists, check if it's valid
        hasValidProfile = userProfile?.profile && 
                         userProfile.profile.name && 
                         userProfile.profile.age && 
                         userProfile.profile.calorie_goal;
      }

      // Handle meal plan errors specifically
      let hasMealPlans = false;
      if (mealPlanError) {
        if (mealPlanError.code === 'PGRST116') {
          // No rows returned - user has no meal plans (needs onboarding)
          console.log('No meal plans found - user needs onboarding');
          hasMealPlans = false;
        } else {
          console.error('Meal plan query error:', mealPlanError);
          hasMealPlans = false;
        }
      } else {
        hasMealPlans = mealPlans && mealPlans.length > 0;
      }

      console.log('Profile check:', { 
        hasValidProfile, 
        profile: userProfile?.profile,
        profileError: profileError?.code 
      });
      console.log('Meal plan check:', { 
        hasMealPlans, 
        count: mealPlans?.length || 0,
        mealPlanError: mealPlanError?.code 
      });

      // User has completed onboarding if they have EITHER a valid profile OR meal plans
      const hasCompletedOnboarding = hasValidProfile || hasMealPlans;

      console.log('Final onboarding status:', hasCompletedOnboarding);
      
      setState(prev => ({ ...prev, hasCompletedOnboarding }));
      return hasCompletedOnboarding;
      
    } catch (error) {
      console.error('Unexpected error in checkOnboardingStatus:', error);
      // On unexpected errors, assume user needs onboarding for safety
      setState(prev => ({ ...prev, hasCompletedOnboarding: false }));
      return false;
    }
  }, [user]);

  // Generate meal plan using smart engines (no AI required)
  const generateMealPlan = useCallback(async (onboardingData: OnboardingData) => {
    if (!user) {
      console.error('No user found for meal plan generation');
      return;
    }

    console.log('Starting meal plan generation with data:', onboardingData);
    setState(prev => ({ ...prev, isGeneratingPlan: true, error: null }));

    // Save plan to database - moved inside to avoid dependency issues
    const saveMealPlanToDatabase = async (plan: WeeklyMealPlan) => {
      if (!user) throw new Error('User not authenticated');

      // Save meal plan
      const { data: savedPlan, error: planError } = await supabase
        .from('meal_plans')
        .insert({
          user_id: user.id,
          name: plan.name,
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
              name: meal.name,
              total_calories: meal.calories,
              total_protein: meal.protein,
              total_carbs: meal.carbs,
              total_fat: meal.fat,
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

    try {
      // Debug user object
      console.log('User object:', {
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
        aud: user.aud,
        confirmed_at: user.confirmed_at
      });

      // Get email from user object - try multiple sources
      const userEmail = user.email || user.user_metadata?.email || user.identities?.[0]?.identity_data?.email || '';
      
      if (!userEmail) {
        console.error('No email found for user:', user);
        throw new Error('User email is required but not found');
      }

      // First, ensure user profile exists before creating meals
      const { error: profileError } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: userEmail,
          profile: {
            name: user.user_metadata?.name || userEmail.split('@')[0] || 'User',
            age: 25, // Default age
            calorie_goal: 2000 // Will be updated with proper goal below
          },
          updated_at: new Date().toISOString(),
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError);
        throw new Error(`Failed to create user profile: ${profileError.message}`);
      }

      console.log('User profile created/updated successfully');

      // TEMPORARY: Skip advanced engines and go directly to fallback for debugging
      console.log('Skipping advanced engines temporarily for debugging - going to fallback algorithm');

      // Fallback to original algorithm
      console.log('Using fallback original algorithm...');
      
      // Get meal template based on goal
      const validGoals = ['lose-weight', 'build-muscle', 'stay-healthy', 'gain-weight'] as const;
      const goal = validGoals.includes(onboardingData.primaryGoal as any) 
        ? onboardingData.primaryGoal as keyof typeof mealDatabase.mealPlanTemplates
        : 'stay-healthy'; // Default goal
      
      console.log('Selected goal template:', goal);
      
      const template = mealDatabase.mealPlanTemplates[goal];
      
      if (!template) {
        throw new Error(`Invalid meal plan template for goal: ${goal}`);
      }
      
      // Filter meals based on preferences and restrictions
      const availableMeals = mealDatabase.meals.filter(meal => {
        // Check if meal matches food preferences
        const matchesPreferences = onboardingData.foodPreferences.some(pref => 
          meal.ingredients.some(ingredient => 
            ingredient.toLowerCase().includes(pref.toLowerCase()) ||
            meal.name.toLowerCase().includes(pref.toLowerCase()) ||
            meal.tags.includes(pref.toLowerCase())
          )
        );

        // Check dietary restrictions
        const meetsRestrictions = onboardingData.dietaryRestrictions.every(restriction => {
          if (restriction === 'none') return true;
          if (restriction === 'vegetarian') return !meal.tags.includes('meat') && !meal.ingredients.some(ing => ['chicken', 'beef', 'fish', 'pork', 'turkey'].includes(ing.toLowerCase()));
          if (restriction === 'vegan') return meal.tags.includes('vegan');
          if (restriction === 'gluten-free') return meal.tags.includes('gluten-free') || meal.tags.includes('gluten-free-optional');
          if (restriction === 'dairy-free') return !meal.ingredients.some(ing => ['milk', 'cheese', 'yogurt', 'butter'].includes(ing.toLowerCase()));
          if (restriction === 'keto') return meal.carbs < 10;
          if (restriction === 'low-carb') return meal.carbs < 20;
          return true;
        });

        return matchesPreferences || meetsRestrictions;
      });

      // Use smart algorithm to create balanced week with user's selected meal types
      const weeklyPlan = generateSmartWeeklyPlan(
        availableMeals,
        onboardingData.mealsPerDay,
        template.dailyCalories,
        template.preferredTags
      );

      // Only use AI for final optimization and variety (single call)
      const optimizedPlan = await optimizePlanWithAI(weeklyPlan);

      // Save plan to database
      const savedPlan = await saveMealPlanToDatabase(optimizedPlan);

      // Update user profile with proper onboarding data
      await supabase
        .from('users')
        .update({
          profile: {
            name: user.user_metadata?.name || userEmail.split('@')[0] || 'User',
            age: 25, // You might want to collect this in onboarding
            calorie_goal: template.dailyCalories,
            food_preferences: onboardingData.foodPreferences,
            dietary_restrictions: onboardingData.dietaryRestrictions,
            primary_goal: onboardingData.primaryGoal,
            meals_per_day: onboardingData.mealsPerDay
          },
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      console.log('Fallback meal plan completed, updating state with plan:', savedPlan);
      
      setState(prev => ({
        ...prev,
        currentPlan: savedPlan,
        isGeneratingPlan: false,
        hasCompletedOnboarding: true
      }));

      console.log('State updated successfully, returning plan');
      return savedPlan;

    } catch (error) {
      console.error('Error generating meal plan:', error);
      setState(prev => ({
        ...prev,
        error: `Failed to generate meal plan: ${error.message}. Please try again.`,
        isGeneratingPlan: false
      }));
      
      // Make sure to return something even on error
      return null;
    }
  }, [user]);

  // Advanced GPT-powered meal plan generation
  const generateAdvancedMealPlan = async (onboardingData: OnboardingData, userEmail: string, saveFn: Function) => {
    try {
      if (!user) throw new Error('User not authenticated');

      console.log('Creating advanced GPT-powered meal plan...');
      console.log('User email:', userEmail);
      console.log('Onboarding data:', onboardingData);

    // Create comprehensive user nutrition profile from onboarding
    const nutritionProfile: UserNutritionProfile = {
      // Basic stats - these should ideally be collected in onboarding
      age: 30, // TODO: Add to onboarding form
      weight: 70, // TODO: Add to onboarding form  
      height: 170, // TODO: Add to onboarding form
      gender: 'other', // TODO: Add to onboarding form
      activityLevel: 'moderate', // TODO: Add to onboarding form
      
      // Goals from onboarding
      primaryGoal: onboardingData.primaryGoal as any,
      weeklyWeightChangeGoal: getWeightChangeGoal(onboardingData.primaryGoal),
      
      // Preferences from onboarding
      dietaryRestrictions: onboardingData.dietaryRestrictions,
      foodPreferences: onboardingData.foodPreferences,
      dislikedFoods: [], // TODO: Add to onboarding
      allergies: [], // TODO: Add to onboarding
      cuisinePreferences: inferCuisinePreferences(onboardingData.foodPreferences),
      mealTimingPreferences: {
        mealsPerDay: onboardingData.mealsPerDay.length,
        preferredMealTimes: onboardingData.mealsPerDay
      }
    };

    // Convert meal database to engine format with enhanced data
    const engineMeals: EngineMealItem[] = mealDatabase.meals.map(meal => ({
      id: meal.id,
      name: meal.name,
      category: meal.category as any,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      fiber: (meal as any).fiber || 5, // Use database value or default
      prepTime: meal.prepTime,
      cookTime: meal.cookTime,
      difficulty: meal.difficulty as any,
      ingredients: meal.ingredients,
      tags: meal.tags,
      cuisine: meal.cuisine,
      cost: (meal as any).cost || 5,
      season: (meal as any).season || ['all'],
      healthScore: meal.healthScore,
      quality: meal.quality as any
    }));

    // Configure smart meal plan options
    const smartOptions = {
      useGPT: gptMealService.isAvailable(),
      fallbackToDatabase: true,
      gptMealPercentage: 60, // 60% GPT-generated meals for optimal variety
      prioritizeHealthScore: true,
      allowTreatGeneration: false // Keep treats database-only for safety
    };

    console.log('GPT Service Available:', smartOptions.useGPT);
    console.log('Smart Options:', smartOptions);

    // Generate meal plan using advanced smart engine
    const smartPlan = await smartMealPlanEngine.generateSmartMealPlan(
      nutritionProfile, 
      engineMeals, 
      smartOptions
    );
    
    // Convert back to our hook's format
    const convertedPlan = {
      ...smartPlan,
      dailyPlans: smartPlan.dailyPlans.map(day => ({
        date: day.date,
        meals: Object.fromEntries(
          Object.entries(day.meals).map(([type, meal]) => [
            type,
            {
              id: meal.id,
              name: meal.name,
              category: meal.category,
              calories: meal.calories,
              protein: meal.protein,
              carbs: meal.carbs,
              fat: meal.fat,
              prepTime: meal.prepTime,
              cookTime: meal.cookTime,
              difficulty: meal.difficulty,
              ingredients: meal.ingredients,
              tags: meal.tags,
              cuisine: meal.cuisine
            }
          ])
        ),
        totalCalories: day.totalCalories
      }))
    };

    // Save to database
    const savedPlan = await saveFn(convertedPlan);

    // Update user profile with comprehensive nutrition data
    await supabase
      .from('users')
      .update({
        profile: {
          name: user.user_metadata?.name || userEmail.split('@')[0] || 'User',
          age: nutritionProfile.age,
          weight: nutritionProfile.weight,
          height: nutritionProfile.height,
          gender: nutritionProfile.gender,
          activity_level: nutritionProfile.activityLevel,
          calorie_goal: smartPlan.nutritionTargets.targetCalories,
          food_preferences: onboardingData.foodPreferences,
          dietary_restrictions: onboardingData.dietaryRestrictions,
          primary_goal: onboardingData.primaryGoal,
          meals_per_day: onboardingData.mealsPerDay,
          bmr: smartPlan.nutritionTargets.baseMetabolicRate,
          tdee: smartPlan.nutritionTargets.totalDailyEnergyExpenditure,
          macro_targets: smartPlan.nutritionTargets.macroTargets,
          gpt_enabled: smartOptions.useGPT,
          health_score: smartPlan.overallScore
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    setState(prev => ({
      ...prev,
      currentPlan: savedPlan,
      isGeneratingPlan: false,
      hasCompletedOnboarding: true
    }));

    console.log('Advanced GPT meal plan generated successfully with score:', smartPlan.overallScore);
    return savedPlan;
    } catch (error) {
      console.error('Error in generateAdvancedMealPlan:', error);
      throw error;
    }
  };

  // Helper functions for advanced meal planning
  const getWeightChangeGoal = (primaryGoal: string): number => {
    switch (primaryGoal) {
      case 'lose-weight': return -1; // Lose 1 lb per week
      case 'gain-weight': return 1; // Gain 1 lb per week
      case 'build-muscle': return 0.5; // Slight gain for muscle building
      default: return 0; // Maintain weight
    }
  };

  const inferCuisinePreferences = (foodPreferences: string[]): string[] => {
    const cuisineMap: { [key: string]: string[] } = {
      'italian': ['pizza', 'pasta', 'italian', 'mediterranean'],
      'mexican': ['taco', 'burrito', 'mexican', 'spicy'],
      'asian': ['rice', 'noodle', 'asian', 'stir-fry', 'curry'],
      'american': ['burger', 'sandwich', 'american', 'comfort'],
      'mediterranean': ['mediterranean', 'greek', 'healthy', 'olive'],
      'indian': ['curry', 'indian', 'spicy', 'rice']
    };

    const inferredCuisines = new Set<string>();
    
    foodPreferences.forEach(pref => {
      Object.entries(cuisineMap).forEach(([cuisine, keywords]) => {
        if (keywords.some(keyword => pref.toLowerCase().includes(keyword))) {
          inferredCuisines.add(cuisine);
        }
      });
    });

    // Default cuisines if none inferred
    if (inferredCuisines.size === 0) {
      return ['american', 'italian', 'mexican', 'asian'];
    }

    return Array.from(inferredCuisines);
  };

  // Smart meal plan generation using basic engines (non-GPT fallback)
  const generateSmartMealPlan = async (onboardingData: OnboardingData, userEmail: string, saveFn: Function) => {
    if (!user) throw new Error('User not authenticated');

    console.log('Generating smart meal plan...');

    // Create user nutrition profile
    const nutritionProfile: UserNutritionProfile = {
      // Basic stats (we'll need to collect these in onboarding eventually)
      age: 30, // Default - should be collected in onboarding
      weight: 70, // Default - should be collected in onboarding  
      height: 170, // Default - should be collected in onboarding
      gender: 'other', // Default - should be collected in onboarding
      activityLevel: 'moderate', // Default - should be collected in onboarding
      
      // Goals from onboarding
      primaryGoal: onboardingData.primaryGoal as any,
      weeklyWeightChangeGoal: 1, // Default 1 lb per week
      
      // Preferences from onboarding
      dietaryRestrictions: onboardingData.dietaryRestrictions,
      foodPreferences: onboardingData.foodPreferences,
      dislikedFoods: [],
      allergies: [],
      cuisinePreferences: ['american', 'italian', 'mexican', 'asian'], // Default
      mealTimingPreferences: {
        mealsPerDay: onboardingData.mealsPerDay.length,
        preferredMealTimes: onboardingData.mealsPerDay
      }
    };

    // Convert meal database to engine format
    const engineMeals: EngineMealItem[] = mealDatabase.meals.map(meal => ({
      id: meal.id,
      name: meal.name,
      category: meal.category as any,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      fiber: 5, // Default fiber content
      prepTime: meal.prepTime,
      cookTime: meal.cookTime,
      difficulty: meal.difficulty as any,
      ingredients: meal.ingredients,
      tags: meal.tags,
      cuisine: meal.cuisine,
      cost: 5, // Default cost
      season: ['all'] // Default season
    }));

    // Generate meal plan using smart engine
    const smartPlan = await mealPlanEngine.generateMealPlan(nutritionProfile, engineMeals);
    
    // Convert back to our format and save
    const convertedPlan = {
      ...smartPlan,
      dailyPlans: smartPlan.dailyPlans.map(day => ({
        date: day.date,
        meals: day.meals,
        totalCalories: day.totalCalories
      }))
    };

    // Save to database
    const savedPlan = await saveFn(convertedPlan);

    // Update user profile with nutrition targets
    await supabase
      .from('users')
      .update({
        profile: {
          name: user.user_metadata?.name || userEmail.split('@')[0] || 'User',
          age: nutritionProfile.age,
          calorie_goal: smartPlan.nutritionTargets.targetCalories,
          food_preferences: onboardingData.foodPreferences,
          dietary_restrictions: onboardingData.dietaryRestrictions,
          primary_goal: onboardingData.primaryGoal,
          meals_per_day: onboardingData.mealsPerDay,
          bmr: smartPlan.nutritionTargets.baseMetabolicRate,
          tdee: smartPlan.nutritionTargets.totalDailyEnergyExpenditure,
          macro_targets: smartPlan.nutritionTargets.macroTargets
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    setState(prev => ({
      ...prev,
      currentPlan: savedPlan,
      isGeneratingPlan: false,
      hasCompletedOnboarding: true
    }));

    console.log('Smart meal plan generated successfully:', savedPlan);
    return savedPlan;
  };

  // Health scoring function for fallback algorithm
  const calculateMealHealthScore = (meal: any): number => {
    let score = 0;
    
    // Use healthScore from database if available
    if (meal.healthScore) {
      return meal.healthScore * 0.8; // Scale to 0-80 points (highest weight)
    }
    
    // Fallback scoring based on quality and tags
    if (meal.quality === 'healthy') {
      score += 70;
    } else if (meal.quality === 'moderate') {
      score += 40;
    } else if (meal.quality === 'treat') {
      score += 10; // Very low score for treats
    }
    
    // Tag-based health bonuses
    const healthyTags = ['healthy', 'nutrient-dense', 'omega-3', 'high-fiber', 'antioxidant-rich', 'probiotic', 'lean-protein'];
    const matchingHealthyTags = meal.tags.filter((tag: string) => healthyTags.includes(tag));
    score += matchingHealthyTags.length * 8;
    
    // Penalty for unhealthy tags
    const unhealthyTags = ['cheat-meal', 'fast-food', 'fried', 'processed', 'comfort-food'];
    const matchingUnhealthyTags = meal.tags.filter((tag: string) => unhealthyTags.includes(tag));
    score -= matchingUnhealthyTags.length * 15;
    
    return Math.max(0, score);
  };

  // Smart algorithm to create balanced week without AI - Enhanced for variety
  const generateSmartWeeklyPlan = (
    availableMeals: any[],
    mealsPerDay: string[],
    targetCalories: number,
    preferredTags: string[]
  ): WeeklyMealPlan => {
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const dailyPlans: DailyMealPlan[] = [];
    const caloriesPerMeal = Math.floor(targetCalories / mealsPerDay.length);
    
    // Track used meals to ensure variety across the week
    const usedMeals = new Set<string>();
    const usedCuisines = new Map<string, number>(); // Track cuisine frequency
    const usedTags = new Map<string, number>(); // Track tag frequency
    const mealFamilies = new Map<string, Set<string>>(); // Track meal families (pizza variants, pancake types, etc.)
    const recentMeals = new Map<string, number>(); // Track when meals were last used (day index)

    // Helper function to get meal family (group similar meals)
    const getMealFamily = (mealName: string): string => {
      const name = mealName.toLowerCase();
      if (name.includes('pizza')) return 'pizza';
      if (name.includes('pancake')) return 'pancake';
      if (name.includes('burger')) return 'burger';
      if (name.includes('taco')) return 'taco';
      if (name.includes('pasta') || name.includes('noodle')) return 'pasta';
      if (name.includes('salad')) return 'salad';
      if (name.includes('sandwich') || name.includes('wrap')) return 'sandwich';
      if (name.includes('chicken') && (name.includes('fried') || name.includes('wing'))) return 'fried-chicken';
      if (name.includes('soup')) return 'soup';
      if (name.includes('curry')) return 'curry';
      return mealName; // Unique family for meals that don't fit patterns
    };

    // Categorize meals by type for better selection
    const mealsByType = mealsPerDay.reduce((acc, mealType) => {
      acc[mealType] = availableMeals.filter(meal => 
        meal.category === mealType &&
        Math.abs(meal.calories - caloriesPerMeal) < 200 // Slightly more flexible calorie range
      );
      return acc;
    }, {} as Record<string, any[]>);

    for (let day = 0; day < 7; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);

      const dayMeals: any = {};
      let dayCalories = 0;
      const isWeekend = day === 5 || day === 6; // Friday and Saturday for cheat meals

      // Select meals for each meal type with enhanced variety logic
      mealsPerDay.forEach(mealType => {
        const mealOptions = mealsByType[mealType] || [];
        
        if (mealOptions.length === 0) return;

        // Filter out recently used meals and meal families to ensure variety
        const mealFamily = getMealFamily(mealOptions[0]?.name || '');
        const familyUsedRecently = mealFamilies.has(mealFamily) && 
          Array.from(mealFamilies.get(mealFamily) || []).some(mealId => {
            const lastUsed = recentMeals.get(mealId) || -999;
            return day - lastUsed < 3; // Minimum 3 days between family repeats
          });

        // Strong filtering for variety
        let candidateMeals = mealOptions.filter(meal => {
          // Exclude exact meal repeats
          if (usedMeals.has(meal.id)) return false;
          
          // Exclude meals from same family used recently
          const mealFam = getMealFamily(meal.name);
          if (familyUsedRecently && mealFam === mealFamily) return false;
          
          // Exclude same cuisine if used in last 2 days
          const lastCuisineUse = recentMeals.get(`cuisine-${meal.cuisine}`) || -999;
          if (day - lastCuisineUse < 2) return false;
          
          return true;
        });

        // Fallback to all options if we filtered too aggressively
        if (candidateMeals.length === 0) {
          candidateMeals = mealOptions.filter(meal => !usedMeals.has(meal.id));
        }
        
        // Last resort fallback
        if (candidateMeals.length === 0) {
          candidateMeals = mealOptions;
        }

        // Weekend logic: 30% chance for cheat meals on weekends
        if (isWeekend && Math.random() < 0.3) {
          const cheatMeals = candidateMeals.filter(meal => 
            meal.tags.includes('cheat-meal') || meal.tags.includes('comfort-food')
          );
          if (cheatMeals.length > 0) {
            candidateMeals = cheatMeals;
          }
        }

        // Apply preference scoring system with enhanced variety prioritization
        const scoredMeals = candidateMeals.map(meal => {
          let score = 0;
          
          // HEALTH SCORE - Now the PRIMARY factor (highest weight)
          const healthScore = calculateMealHealthScore(meal);
          score += healthScore;
          
          // Massive bonus for meals not used recently (14+ days)
          const lastUsed = recentMeals.get(meal.id) || -999;
          if (day - lastUsed > 14) score += 30; // Reduced from 50
          else if (day - lastUsed > 7) score += 15; // Reduced from 25
          else if (day - lastUsed > 3) score += 5; // Reduced from 10
          
          // Prefer meals with preferred tags
          const matchingTags = meal.tags.filter((tag: string) => preferredTags.includes(tag));
          score += matchingTags.length * 8; // Reduced from 10
          
          // Boost healthy alternatives significantly
          if (meal.tags.includes('healthy') || meal.tags.includes('lean-protein') || 
              meal.tags.includes('nutrient-dense') || meal.name.toLowerCase().includes('healthy')) {
            score += 15;
          }
          
          // Penalize cheat meals unless it's weekend
          if (meal.tags.includes('cheat-meal') && !isWeekend) {
            score -= 10;
          }
          
          // Strong boost for diverse cuisines
          const cuisineUsage = usedCuisines.get(meal.cuisine) || 0;
          score += Math.max(0, 15 - cuisineUsage * 5); // Much stronger penalty for overused cuisines
          
          // Boost score for diverse tags
          meal.tags.forEach((tag: string) => {
            const tagUsage = usedTags.get(tag) || 0;
            score += Math.max(0, 6 - tagUsage * 2); // Stronger tag diversity encouragement
          });
          
          // Meal family diversity bonus
          const mealFam = getMealFamily(meal.name);
          const familySet = mealFamilies.get(mealFam) || new Set();
          score += Math.max(0, 20 - familySet.size * 8); // Strongly discourage family repetition
          
          // Calorie proximity bonus
          const calorieDistance = Math.abs(meal.calories - caloriesPerMeal);
          score += Math.max(0, 12 - (calorieDistance / 8));
          
          // Massive penalty for exact meal repetition
          if (usedMeals.has(meal.id)) {
            score -= 100; // Very harsh penalty
          }
          
          // Reduced randomness for more predictable variety
          score += Math.random() * 1;
          
          return { meal, score };
        });

        // Sort by score and select from top candidates
        scoredMeals.sort((a, b) => b.score - a.score);
        
        // Select from top 3 candidates to maintain some randomness
        const topCandidates = scoredMeals.slice(0, Math.min(3, scoredMeals.length));
        const selectedMealData = topCandidates[Math.floor(Math.random() * topCandidates.length)];
        const selectedMeal = selectedMealData.meal;

        // Update tracking with enhanced variety tracking
        usedMeals.add(selectedMeal.id);
        usedCuisines.set(selectedMeal.cuisine, (usedCuisines.get(selectedMeal.cuisine) || 0) + 1);
        selectedMeal.tags.forEach((tag: string) => {
          usedTags.set(tag, (usedTags.get(tag) || 0) + 1);
        });
        
        // Track meal families
        const mealFam = getMealFamily(selectedMeal.name);
        if (!mealFamilies.has(mealFam)) {
          mealFamilies.set(mealFam, new Set());
        }
        mealFamilies.get(mealFam)!.add(selectedMeal.id);
        
        // Track recent usage
        recentMeals.set(selectedMeal.id, day);
        recentMeals.set(`cuisine-${selectedMeal.cuisine}`, day);

        // Prioritize healthy alternatives and reduce repetition
        // Only clear used meals if we have very limited options
        if (usedMeals.size > Math.max(12, mealOptions.length * 0.85)) {
          // Clear only half the used meals to maintain better variety
          const halfUsed = Array.from(usedMeals).slice(0, Math.floor(usedMeals.size / 2));
          usedMeals.clear();
          halfUsed.forEach(id => usedMeals.add(id));
        }

        dayMeals[mealType] = selectedMeal;
        dayCalories += selectedMeal.calories;
      });

      dailyPlans.push({
        date,
        meals: dayMeals,
        totalCalories: dayCalories
      });
    }

    const totalCalories = dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0);

    return {
      id: `plan-${Date.now()}`,
      name: 'My Weekly Meal Plan',
      startDate,
      endDate,
      dailyPlans,
      totalCalories,
      avgDailyCalories: Math.round(totalCalories / 7),
      selectedMealTypes: mealsPerDay // Store user's selected meal types
    };
  };

  // Single AI call for final optimization - currently disabled for cost savings
  const optimizePlanWithAI = async (plan: WeeklyMealPlan) => {
    try {
      // Optional AI optimization - currently disabled to save costs
      // This could be re-enabled for premium users or as an optional feature
      // const planSummary = plan.dailyPlans.map(day => ({...}));
      // const prompt = `Optimize this weekly meal plan for variety and nutrition...`;
      // const response = await callOpenAI(...);

      // For now, we just return the original plan without AI optimization
      // The static database approach already provides good meal variety
      
      return plan; // Return original plan without AI modifications
    } catch (error) {
      console.warn('Plan optimization failed, using original plan:', error);
      return plan; // Graceful fallback
    }
  };


  // Load existing meal plan
  const loadExistingPlan = useCallback(async () => {
    if (!user) return;

    try {
      const { data: plan, error } = await supabase
        .from('meal_plans')
        .select(`
          *,
          meal_plan_items (
            *,
            meals (*)
          )
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !plan) return;

      // Transform database data to WeeklyMealPlan format
      const dailyPlans: DailyMealPlan[] = [];
      
      // Group items by date
      const itemsByDate: { [date: string]: any[] } = {};
      
      plan.meal_plan_items.forEach((item: any) => {
        const date = item.planned_date;
        if (!itemsByDate[date]) itemsByDate[date] = [];
        itemsByDate[date].push(item);
      });

      // Create daily plans
      Object.entries(itemsByDate).forEach(([dateStr, items]) => {
        const date = new Date(dateStr);
        const dayMeals: any = {};
        let totalCalories = 0;

        items.forEach(item => {
          dayMeals[item.meal_type] = {
            ...item.meals,
            id: item.meals.id,
            name: item.meals.name,
            calories: item.meals.total_calories || 0, // Fix: Map total_calories to calories
            protein: item.meals.total_protein || 0,
            carbs: item.meals.total_carbs || 0,
            fat: item.meals.total_fat || 0,
            category: item.meal_type,
            difficulty: 'medium', // Default values
            prepTime: 15,
            cookTime: 20,
            ingredients: [],
            tags: []
          };
          totalCalories += item.meals.total_calories || 0;
        });

        dailyPlans.push({
          date,
          meals: dayMeals,
          totalCalories
        });
      });

      const weeklyPlan: WeeklyMealPlan = {
        id: plan.id,
        name: plan.name,
        startDate: new Date(plan.start_date),
        endDate: new Date(plan.end_date),
        dailyPlans: dailyPlans.sort((a, b) => a.date.getTime() - b.date.getTime()),
        totalCalories: dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0),
        avgDailyCalories: Math.round(dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0) / dailyPlans.length)
      };

      setState(prev => ({
        ...prev,
        currentPlan: weeklyPlan,
        hasCompletedOnboarding: true
      }));

      return weeklyPlan;
    } catch (error) {
      console.error('Error loading existing plan:', error);
    }
  }, [user]);

  // Debug function to force reset onboarding status
  const resetOnboardingStatus = useCallback(() => {
    console.log('Forcing onboarding status reset');
    setState(prev => ({ ...prev, hasCompletedOnboarding: false, currentPlan: null }));
  }, []);

  return {
    ...state,
    generateMealPlan,
    loadExistingPlan,
    checkOnboardingStatus,
    resetOnboardingStatus
  };
};

export default useCostEffectiveMealPlanner;