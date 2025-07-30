import { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
// import { openai, callOpenAI } from '../lib/openai'; // Disabled for cost optimization
import mealDatabase from '../data/mealDatabase.json';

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

  // Check if user has completed onboarding
  const checkOnboardingStatus = useCallback(async () => {
    if (!user) return false;

    try {
      const { data: existingPlan } = await supabase
        .from('meal_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (existingPlan) {
        setState(prev => ({ ...prev, hasCompletedOnboarding: true }));
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }, [user]);

  // Generate meal plan using static database + minimal AI
  const generateMealPlan = useCallback(async (onboardingData: OnboardingData) => {
    if (!user) return;

    setState(prev => ({ ...prev, isGeneratingPlan: true, error: null }));

    try {
      // Get meal template based on goal
      const template = mealDatabase.mealPlanTemplates[onboardingData.primaryGoal as keyof typeof mealDatabase.mealPlanTemplates];
      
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

      // Use smart algorithm to create balanced week
      const weeklyPlan = generateSmartWeeklyPlan(
        availableMeals,
        onboardingData.mealsPerDay,
        template.dailyCalories,
        template.preferredTags
      );

      // Only use AI for final optimization and variety (single call)
      const optimizedPlan = await optimizePlanWithAI(weeklyPlan, onboardingData);

      // Save plan to database
      const savedPlan = await saveMealPlanToDatabase(optimizedPlan, onboardingData);

      setState(prev => ({
        ...prev,
        currentPlan: savedPlan,
        isGeneratingPlan: false,
        hasCompletedOnboarding: true
      }));

      return savedPlan;

    } catch (error) {
      console.error('Error generating meal plan:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to generate meal plan. Please try again.',
        isGeneratingPlan: false
      }));
    }
  }, [user]);

  // Smart algorithm to create balanced week without AI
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

    for (let day = 0; day < 7; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);

      const dayMeals: any = {};
      let dayCalories = 0;

      // Select meals for each meal type
      mealsPerDay.forEach(mealType => {
        const mealOptions = availableMeals.filter(meal => 
          meal.category === mealType &&
          Math.abs(meal.calories - caloriesPerMeal) < 150 // Within 150 calories of target
        );

        if (mealOptions.length > 0) {
          // Prefer meals with preferred tags
          const preferredMeals = mealOptions.filter(meal =>
            meal.tags.some((tag: string) => preferredTags.includes(tag))
          );

          const selectedMeal = preferredMeals.length > 0 
            ? preferredMeals[Math.floor(Math.random() * preferredMeals.length)]
            : mealOptions[Math.floor(Math.random() * mealOptions.length)];

          dayMeals[mealType] = selectedMeal;
          dayCalories += selectedMeal.calories;
        }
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
      avgDailyCalories: Math.round(totalCalories / 7)
    };
  };

  // Single AI call for final optimization - currently disabled for cost savings
  const optimizePlanWithAI = async (plan: WeeklyMealPlan, _onboardingData: OnboardingData) => {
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

  // Save plan to database
  const saveMealPlanToDatabase = async (plan: WeeklyMealPlan, _onboardingData: OnboardingData) => {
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

  return {
    ...state,
    generateMealPlan,
    loadExistingPlan,
    checkOnboardingStatus
  };
};

export default useCostEffectiveMealPlanner;