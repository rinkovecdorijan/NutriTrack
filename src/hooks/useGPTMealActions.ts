// GPT-powered meal actions hook
// Provides recipe generation, meal substitution, and detailed cooking instructions

import { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { gptMealService } from '../services/gptService';
import { UserNutritionProfile } from '../engines/nutritionEngine';
import { MealItem } from '../engines/mealPlanEngine';
import { supabase } from '../lib/supabase';

interface RecipeDetails {
  name: string;
  servings: number;
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
    notes?: string;
  }>;
  instructions: Array<{
    step: number;
    instruction: string;
    time?: number;
    temperature?: number;
  }>;
  tips: string[];
  variations: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}

interface MealAction {
  id: string;
  type: 'generate_recipe' | 'substitute_meal' | 'get_alternatives';
  meal: MealItem;
  result?: any;
  status: 'pending' | 'loading' | 'completed' | 'error';
  error?: string;
}

const useGPTMealActions = () => {
  const { user } = useAuthStore();
  const [actions, setActions] = useState<MealAction[]>([]);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  const [isSubstitutingMeal, setIsSubstitutingMeal] = useState(false);

  // Generate detailed recipe with GPT
  const generateRecipe = useCallback(async (
    meal: MealItem, 
    servings: number = 1
  ): Promise<RecipeDetails | null> => {
    if (!gptMealService.isAvailable()) {
      console.warn('GPT service not available for recipe generation');
      return null;
    }

    setIsGeneratingRecipe(true);
    
    const actionId = `recipe-${Date.now()}`;
    const newAction: MealAction = {
      id: actionId,
      type: 'generate_recipe',
      meal,
      status: 'loading'
    };

    setActions(prev => [...prev, newAction]);

    try {
      console.log(`Generating detailed recipe for: ${meal.name} (${servings} servings)`);
      
      const recipeData = await gptMealService.generateDetailedRecipe(meal.name, servings);
      
      if (recipeData) {
        const updatedAction = {
          ...newAction,
          status: 'completed' as const,
          result: recipeData.recipe
        };

        setActions(prev => prev.map(action => 
          action.id === actionId ? updatedAction : action
        ));

        // Save recipe to database for future reference
        if (user) {
          await saveRecipeToDatabase(recipeData.recipe, meal);
        }

        console.log('Recipe generated successfully:', recipeData.recipe.name);
        return recipeData.recipe;
      } else {
        throw new Error('Failed to generate recipe - no data returned');
      }
    } catch (error) {
      console.error('Recipe generation failed:', error);
      
      const errorAction = {
        ...newAction,
        status: 'error' as const,
        error: 'Failed to generate recipe. Please try again.'
      };

      setActions(prev => prev.map(action => 
        action.id === actionId ? errorAction : action
      ));

      return null;
    } finally {
      setIsGeneratingRecipe(false);
    }
  }, [user]);

  // Substitute a meal with GPT suggestions
  const substituteMeal = useCallback(async (
    originalMeal: MealItem,
    reason: string = 'user preference'
  ): Promise<MealItem[]> => {
    if (!gptMealService.isAvailable()) {
      console.warn('GPT service not available for meal substitution');
      return [];
    }

    if (!user) {
      console.warn('User not authenticated for meal substitution');
      return [];
    }

    setIsSubstitutingMeal(true);
    
    const actionId = `substitute-${Date.now()}`;
    const newAction: MealAction = {
      id: actionId,
      type: 'substitute_meal',
      meal: originalMeal,
      status: 'loading'
    };

    setActions(prev => [...prev, newAction]);

    try {
      console.log(`Finding substitutes for: ${originalMeal.name} (Reason: ${reason})`);
      
      // Get user profile for personalized substitutions
      const userProfile = await getUserNutritionProfile();
      
      if (!userProfile) {
        throw new Error('Could not retrieve user profile for substitution');
      }

      const substitutions = await gptMealService.suggestSubstitutions(
        originalMeal,
        reason,
        userProfile
      );

      const updatedAction = {
        ...newAction,
        status: 'completed' as const,
        result: substitutions
      };

      setActions(prev => prev.map(action => 
        action.id === actionId ? updatedAction : action
      ));

      console.log(`Found ${substitutions.length} substitution options`);
      return substitutions;
    } catch (error) {
      console.error('Meal substitution failed:', error);
      
      const errorAction = {
        ...newAction,
        status: 'error' as const,
        error: 'Failed to find substitutions. Please try again.'
      };

      setActions(prev => prev.map(action => 
        action.id === actionId ? errorAction : action
      ));

      return [];
    } finally {
      setIsSubstitutingMeal(false);
    }
  }, [user]);

  // Generate multiple meal alternatives with GPT
  const generateMealAlternatives = useCallback(async (
    targetCalories: number,
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack',
    preferences?: {
      cuisine?: string;
      difficulty?: 'easy' | 'medium' | 'hard';
      maxCookTime?: number;
      dietary?: string[];
    }
  ): Promise<MealItem[]> => {
    if (!gptMealService.isAvailable() || !user) {
      return [];
    }

    try {
      console.log(`Generating ${mealType} alternatives for ${targetCalories} calories`);
      
      const userProfile = await getUserNutritionProfile();
      if (!userProfile) return [];

      // Calculate target macros based on calories
      const targetMacros = calculateTargetMacros(targetCalories, userProfile);

      const mealOptions = await gptMealService.generateMealOptions({
        userProfile,
        nutritionTargets: {
          targetCalories,
          macroTargets: { ...targetMacros, fiber: 25 }, // Add fiber
          macroPercentages: { protein: 0.25, carbs: 0.45, fat: 0.30 }, // Add required field
          baseMetabolicRate: 1500, // Default
          totalDailyEnergyExpenditure: 2000 // Default
        },
        mealType,
        targetCalories,
        targetMacros,
        preferences: {
          cuisines: preferences?.cuisine ? [preferences.cuisine] : userProfile.cuisinePreferences,
          maxCookTime: preferences?.maxCookTime || 45,
          difficulty: preferences?.difficulty || 'easy'
        },
        context: {
          healthFocus: true
        }
      }, 3);

      const alternatives = mealOptions.map(option => ({
        id: `gpt-alt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: option.meal.name,
        category: option.meal.category,
        calories: option.meal.calories,
        protein: option.meal.protein,
        carbs: option.meal.carbs,
        fat: option.meal.fat,
        fiber: option.meal.fiber,
        prepTime: option.meal.prepTime,
        cookTime: option.meal.cookTime,
        difficulty: option.meal.difficulty,
        ingredients: option.meal.ingredients,
        tags: option.meal.tags,
        cuisine: option.meal.cuisine,
        healthScore: option.meal.healthScore,
        quality: option.meal.quality
      }));

      console.log(`Generated ${alternatives.length} meal alternatives`);
      return alternatives;
    } catch (error) {
      console.error('Alternative generation failed:', error);
      return [];
    }
  }, [user]);

  // Get cooking instructions for a meal
  const getCookingInstructions = useCallback(async (
    meal: MealItem
  ): Promise<string[] | null> => {
    if (!gptMealService.isAvailable()) return null;

    try {
      const recipe = await generateRecipe(meal, 1);
      return recipe?.instructions.map(inst => inst.instruction) || null;
    } catch (error) {
      console.error('Failed to get cooking instructions:', error);
      return null;
    }
  }, [generateRecipe]);

  // Clear completed actions
  const clearActions = useCallback(() => {
    setActions([]);
  }, []);

  // Get action by ID
  const getAction = useCallback((actionId: string) => {
    return actions.find(action => action.id === actionId);
  }, [actions]);

  // Helper function to get user nutrition profile
  const getUserNutritionProfile = useCallback(async (): Promise<UserNutritionProfile | null> => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('users')
        .select('profile')
        .eq('id', user.id)
        .single();

      if (error || !data?.profile) {
        console.warn('No user profile found, using defaults');
        return createDefaultProfile();
      }

      return {
        age: data.profile.age || 30,
        weight: data.profile.weight || 70,
        height: data.profile.height || 170,
        gender: data.profile.gender || 'other',
        activityLevel: data.profile.activity_level || 'moderate',
        primaryGoal: data.profile.primary_goal || 'stay-healthy',
        weeklyWeightChangeGoal: 0,
        dietaryRestrictions: data.profile.dietary_restrictions || [],
        foodPreferences: data.profile.food_preferences || [],
        dislikedFoods: data.profile.disliked_foods || [],
        allergies: data.profile.allergies || [],
        cuisinePreferences: data.profile.cuisine_preferences || ['american', 'italian'],
        mealTimingPreferences: {
          mealsPerDay: data.profile.meals_per_day?.length || 3,
          preferredMealTimes: data.profile.meals_per_day || ['breakfast', 'lunch', 'dinner']
        }
      };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return createDefaultProfile();
    }
  }, [user]);

  // Helper to create default nutrition profile
  const createDefaultProfile = (): UserNutritionProfile => ({
    age: 30,
    weight: 70,
    height: 170,
    gender: 'other',
    activityLevel: 'moderate',
    primaryGoal: 'maintain',
    weeklyWeightChangeGoal: 0,
    dietaryRestrictions: [],
    foodPreferences: [],
    dislikedFoods: [],
    allergies: [],
    cuisinePreferences: ['american', 'italian', 'mexican', 'asian'],
    mealTimingPreferences: {
      mealsPerDay: 3,
      preferredMealTimes: ['breakfast', 'lunch', 'dinner']
    }
  });

  // Helper to calculate target macros
  const calculateTargetMacros = (calories: number, profile: UserNutritionProfile) => {
    // Standard macro distribution based on goals
    let proteinRatio = 0.25; // 25% protein
    let carbRatio = 0.45; // 45% carbs
    let fatRatio = 0.30; // 30% fat

    // Adjust based on goals
    if (profile.primaryGoal === 'build-muscle') {
      proteinRatio = 0.30;
      carbRatio = 0.40;
      fatRatio = 0.30;
    } else if (profile.primaryGoal === 'lose-weight') {
      proteinRatio = 0.30;
      carbRatio = 0.35;
      fatRatio = 0.35;
    }

    return {
      protein: Math.round((calories * proteinRatio) / 4), // 4 cal per gram
      carbs: Math.round((calories * carbRatio) / 4), // 4 cal per gram
      fat: Math.round((calories * fatRatio) / 9) // 9 cal per gram
    };
  };

  // Helper to save recipe to database
  const saveRecipeToDatabase = async (recipe: RecipeDetails, originalMeal: MealItem) => {
    if (!user) return;

    try {
      await supabase
        .from('generated_recipes')
        .insert({
          user_id: user.id,
          meal_name: originalMeal.name,
          original_meal_id: originalMeal.id,
          recipe_data: recipe,
          servings: recipe.servings,
          created_at: new Date().toISOString()
        });

      console.log('Recipe saved to database');
    } catch (error) {
      console.warn('Failed to save recipe to database:', error);
      // Non-critical error, don't throw
    }
  };

  return {
    // State
    actions,
    isGeneratingRecipe,
    isSubstitutingMeal,
    
    // Actions
    generateRecipe,
    substituteMeal,
    generateMealAlternatives,
    getCookingInstructions,
    
    // Utilities
    clearActions,
    getAction,
    
    // Status
    isGPTAvailable: gptMealService.isAvailable()
  };
};

export default useGPTMealActions;