import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';

interface ProgressiveMeal {
  id: string;
  name: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  is_completed: boolean;
  completed_at?: string;
  planned_time: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prep_time: number;
  cook_time: number;
}

interface MealsState {
  currentMeal: ProgressiveMeal | null;
  nextMeal: ProgressiveMeal | null;
  upcomingMeals: ProgressiveMeal[];
  todayProgress: {
    completed: number;
    total: number;
    percentage: number;
  };
  isLoading: boolean;
  error: string | null;
}

const useProgressiveMeals = () => {
  const { user } = useAuthStore();
  
  const [state, setState] = useState<MealsState>({
    currentMeal: null,
    nextMeal: null,
    upcomingMeals: [],
    todayProgress: { completed: 0, total: 0, percentage: 0 },
    isLoading: false,
    error: null
  });

  // Get planned time for meal types
  const getPlannedTime = useCallback((mealType: string): string => {
    switch (mealType) {
      case 'breakfast': return '8:00 AM';
      case 'lunch': return '12:30 PM';
      case 'dinner': return '7:00 PM';
      case 'snack': return '3:00 PM';
      default: return '';
    }
  }, []);

  // Get difficulty level (simplified estimation)
  const getDifficulty = useCallback((ingredients: string[]): 'easy' | 'medium' | 'hard' => {
    if (ingredients.length <= 3) return 'easy';
    if (ingredients.length <= 6) return 'medium';
    return 'hard';
  }, []);

  // Estimate cooking times based on meal type and ingredients
  const estimateTimes = useCallback((mealType: string, ingredients: string[]) => {
    const basePrep = mealType === 'breakfast' ? 5 : mealType === 'lunch' ? 10 : 15;
    const baseCook = mealType === 'breakfast' ? 10 : mealType === 'lunch' ? 15 : 25;
    
    const complexity = ingredients.length > 5 ? 1.5 : ingredients.length > 3 ? 1.2 : 1;
    
    return {
      prep_time: Math.round(basePrep * complexity),
      cook_time: Math.round(baseCook * complexity)
    };
  }, []);

  // Fetch today's meals from active meal plan
  const fetchTodaysMeals = useCallback(async () => {
    if (!user) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Get active meal plan
      const { data: activePlan, error: planError } = await supabase
        .from('meal_plans')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (planError && planError.code !== 'PGRST116') {
        throw planError;
      }

      if (!activePlan) {
        setState(prev => ({
          ...prev,
          currentMeal: null,
          nextMeal: null,
          upcomingMeals: [],
          todayProgress: { completed: 0, total: 0, percentage: 0 },
          isLoading: false
        }));
        return;
      }

      // Get today's meal plan items with meal details
      const today = new Date().toISOString().split('T')[0];
      const { data: planItems, error: itemsError } = await supabase
        .from('meal_plan_items')
        .select(`
          *,
          meals (
            id,
            name,
            total_calories,
            total_protein,
            total_carbs,
            total_fat
          )
        `)
        .eq('meal_plan_id', activePlan.id)
        .eq('planned_date', today)
        .order('meal_type');

      if (itemsError) throw itemsError;

      if (!planItems || planItems.length === 0) {
        setState(prev => ({
          ...prev,
          currentMeal: null,
          nextMeal: null,
          upcomingMeals: [],
          todayProgress: { completed: 0, total: 0, percentage: 0 },
          isLoading: false
        }));
        return;
      }

      // Get ingredients for each meal (simplified - in real app would come from meal_ingredients table)
      const mealsWithIngredients = await Promise.all(
        planItems.map(async (item) => {
          // In a real app, fetch from meal_ingredients table
          // For now, simulate ingredients based on meal name
          const ingredients = generateIngredientsFromName(item.meals.name);
          const times = estimateTimes(item.meal_type, ingredients);
          
          return {
            id: item.id,
            name: item.meals.name,
            meal_type: item.meal_type,
            calories: item.meals.total_calories,
            protein: item.meals.total_protein,
            carbs: item.meals.total_carbs,
            fat: item.meals.total_fat,
            ingredients,
            is_completed: item.is_completed,
            completed_at: item.completed_at,
            planned_time: getPlannedTime(item.meal_type),
            difficulty: getDifficulty(ingredients),
            ...times
          } as ProgressiveMeal;
        })
      );

      // Sort meals by typical meal order
      const mealOrder = { breakfast: 1, snack: 2, lunch: 3, dinner: 4 };
      mealsWithIngredients.sort((a, b) => 
        (mealOrder[a.meal_type] || 5) - (mealOrder[b.meal_type] || 5)
      );

      // Find current meal (first incomplete meal)
      const currentMeal = mealsWithIngredients.find(meal => !meal.is_completed) || null;
      
      // Find next meal (second incomplete meal)
      const incompleteMeals = mealsWithIngredients.filter(meal => !meal.is_completed);
      const nextMeal = incompleteMeals.length > 1 ? incompleteMeals[1] : null;

      // Calculate progress
      const completed = mealsWithIngredients.filter(meal => meal.is_completed).length;
      const total = mealsWithIngredients.length;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

      setState(prev => ({
        ...prev,
        currentMeal,
        nextMeal,
        upcomingMeals: mealsWithIngredients,
        todayProgress: { completed, total, percentage },
        isLoading: false
      }));

    } catch (error) {
      console.error('Error fetching meals:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to load today\'s meals',
        isLoading: false
      }));
    }
  }, [user, getPlannedTime, getDifficulty, estimateTimes]);

  // Mark meal as completed
  const completeMeal = useCallback(async (mealId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('meal_plan_items')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString()
        })
        .eq('id', mealId);

      if (error) throw error;

      // Refresh data to get new current meal
      await fetchTodaysMeals();
    } catch (error) {
      console.error('Error completing meal:', error);
      setState(prev => ({ ...prev, error: 'Failed to mark meal as complete' }));
    }
  }, [user, fetchTodaysMeals]);

  // Skip to next meal
  const skipMeal = useCallback(async (mealId: string) => {
    if (!user) return;

    try {
      // Mark as completed but with a "skipped" flag (simplified)
      const { error } = await supabase
        .from('meal_plan_items')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString()
        })
        .eq('id', mealId);

      if (error) throw error;

      // Refresh data
      await fetchTodaysMeals();
    } catch (error) {
      console.error('Error skipping meal:', error);
      setState(prev => ({ ...prev, error: 'Failed to skip meal' }));
    }
  }, [user, fetchTodaysMeals]);

  // Get time-based greeting
  const getTimeGreeting = useCallback((): string => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  // Load data when component mounts or user changes
  useEffect(() => {
    if (user) {
      fetchTodaysMeals();
    }
  }, [user, fetchTodaysMeals]);

  return {
    // State
    ...state,
    
    // Actions
    completeMeal,
    skipMeal,
    fetchTodaysMeals,
    getTimeGreeting
  };
};

// Helper function to simulate ingredients from meal name
function generateIngredientsFromName(mealName: string): string[] {
  // This is simplified - in a real app, ingredients would come from the database
  const name = mealName.toLowerCase();
  
  if (name.includes('chicken')) {
    return ['chicken breast', 'olive oil', 'salt', 'pepper', 'herbs'];
  } else if (name.includes('salad')) {
    return ['lettuce', 'tomatoes', 'cucumber', 'dressing', 'croutons'];
  } else if (name.includes('pasta')) {
    return ['pasta', 'tomato sauce', 'garlic', 'basil', 'parmesan'];
  } else if (name.includes('eggs')) {
    return ['eggs', 'butter', 'salt', 'pepper'];
  } else if (name.includes('rice')) {
    return ['rice', 'vegetables', 'soy sauce', 'ginger'];
  } else if (name.includes('toast')) {
    return ['bread', 'butter', 'jam'];
  } else if (name.includes('yogurt')) {
    return ['greek yogurt', 'berries', 'honey', 'granola'];
  } else {
    return ['main ingredient', 'seasoning', 'oil', 'herbs'];
  }
}

export default useProgressiveMeals;