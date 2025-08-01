import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuthStore } from '../stores/authStore';
import { supabaseService } from '../services/supabaseService';
import { useErrorHandler } from '../utils/errorHandler';
import { trackEvent, trackFeature, AnalyticsEvent } from '../services/analyticsService';
import useFoods, { Food } from './useFoods';

export interface FoodItem {
  id: string; // Unique instance ID
  food_id: string; // Reference to the food in the database
  name: string;
  category: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  quantity: number;
}

export interface Meal {
  id: string;
  name: string;
  ingredients: FoodItem[];
  createdAt: string;
  updatedAt: string;
}

const useMealBuilder = () => {
  const { user } = useAuthStore();
  const { foodCategories, loading: foodsLoading, error: foodsError } = useFoods();
  const { handleAsync, measurePerformance } = useErrorHandler();
  const [mealName, setMealName] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<FoodItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate nutritional totals
  const totals = useMemo(() => {
    return selectedIngredients.reduce((acc, ingredient) => {
      const multiplier = ingredient.quantity / 100;
      return {
        calories: acc.calories + (ingredient.calories_per_100g * multiplier),
        protein: acc.protein + (ingredient.protein_per_100g * multiplier),
        carbs: acc.carbs + (ingredient.carbs_per_100g * multiplier),
        fat: acc.fat + (ingredient.fat_per_100g * multiplier)
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [selectedIngredients]);

  // Add a new ingredient to the meal
  const addIngredient = useCallback((food: Food) => {
    const ingredient: FoodItem = {
      id: uuidv4(), // Unique instance ID
      food_id: food.id, // Reference to the food in database
      name: food.name,
      category: food.category,
      calories_per_100g: food.calories_per_100g,
      protein_per_100g: food.protein_per_100g,
      carbs_per_100g: food.carbs_per_100g,
      fat_per_100g: food.fat_per_100g,
      quantity: 100 // Default to 100g
    };
    setSelectedIngredients(prev => [...prev, ingredient]);

    // Track ingredient addition
    trackFeature('meal_builder', 'add_ingredient', {
      foodName: food.name,
      category: food.category,
      totalIngredients: selectedIngredients.length + 1
    });
  }, [selectedIngredients.length]);

  // Update the quantity of an ingredient
  const updateIngredientQuantity = useCallback((id: string, quantity: number) => {
    setSelectedIngredients(prev =>
      prev.map(ingredient =>
        ingredient.id === id ? { ...ingredient, quantity } : ingredient
      )
    );
  }, []);

  // Remove an ingredient from the meal
  const removeIngredient = useCallback((id: string) => {
    setSelectedIngredients(prev => prev.filter(ingredient => ingredient.id !== id));
  }, []);

  // Reset the meal builder form
  const resetMealBuilder = useCallback(() => {
    setMealName('');
    setSelectedIngredients([]);
    setError(null);
  }, []);

  // Save the meal to the database
  const saveMeal = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!mealName.trim()) {
      setError('Meal name is required');
      return { success: false, error: 'Meal name is required' };
    }

    if (selectedIngredients.length === 0) {
      setError('Please add at least one ingredient');
      return { success: false, error: 'Please add at least one ingredient' };
    }

    if (!user) {
      setError('You must be logged in to save meals');
      return { success: false, error: 'Authentication required' };
    }

    setIsSaving(true);
    setError(null);

    const result = await measurePerformance(async () => {
      const mealData = {
        name: mealName.trim(),
        user_id: user.id,
        total_calories: Math.round(totals.calories),
        total_protein: Math.round(totals.protein * 10) / 10,
        total_carbs: Math.round(totals.carbs * 10) / 10,
        total_fat: Math.round(totals.fat * 10) / 10,
        meal_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      };

      // Create meal using enhanced service
      const meal = await supabaseService.createMeal(mealData);
      if (!meal) throw new Error('Failed to create meal');

      // Insert meal ingredients using batch insert
      const ingredientData = selectedIngredients.map(ingredient => ({
        meal_id: meal.id,
        food_id: ingredient.food_id,
        quantity_grams: ingredient.quantity,
        calories: Math.round((ingredient.calories_per_100g * ingredient.quantity) / 100),
        protein: Math.round(((ingredient.protein_per_100g * ingredient.quantity) / 100) * 10) / 10,
        carbs: Math.round(((ingredient.carbs_per_100g * ingredient.quantity) / 100) * 10) / 10,
        fat: Math.round(((ingredient.fat_per_100g * ingredient.quantity) / 100) * 10) / 10
      }));

      await supabaseService.batchInsert('meal_ingredients', ingredientData);

      // Track successful meal creation
      trackEvent(AnalyticsEvent.MEAL_PLAN_CREATED, {
        mealName: mealName.trim(),
        ingredientCount: selectedIngredients.length,
        totalCalories: Math.round(totals.calories),
        categories: [...new Set(selectedIngredients.map(i => i.category))]
      });

      resetMealBuilder();
      return { success: true };
    }, 'save_meal', {
      mealName: mealName.trim(),
      ingredientCount: selectedIngredients.length
    });

    setIsSaving(false);

    if (result) {
      return result;
    } else {
      const errorMessage = 'Failed to save meal';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [mealName, selectedIngredients, totals, user, resetMealBuilder, measurePerformance]);

  return {
    // State
    mealName,
    selectedIngredients,
    isSaving,
    error: error || foodsError,
    totals,
    foodCategories,
    foodsLoading,
    
    // Actions
    setMealName,
    addIngredient,
    updateIngredientQuantity,
    removeIngredient,
    saveMeal,
    resetMealBuilder,
    setError
  };
};

export default useMealBuilder;
