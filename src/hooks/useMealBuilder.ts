import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
}

export interface Meal {
  id: string;
  name: string;
  ingredients: FoodItem[];
  createdAt: string;
  updatedAt: string;
}

const FOOD_CATEGORIES = [
  {
    name: 'Protein',
    foods: [
      { id: '1', name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, category: 'Protein' },
      { id: '2', name: 'Salmon', calories: 208, protein: 25, carbs: 0, fat: 12, category: 'Protein' },
      { id: '3', name: 'Eggs', calories: 155, protein: 13, carbs: 1.1, fat: 11, category: 'Protein' },
      { id: '4', name: 'Tuna', calories: 144, protein: 30, carbs: 0, fat: 1, category: 'Protein' },
      { id: '5', name: 'Turkey', calories: 189, protein: 29, carbs: 0, fat: 7, category: 'Protein' }
    ]
  },
  {
    name: 'Carbs',
    foods: [
      { id: '6', name: 'Rice (cooked)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, category: 'Carbs' },
      { id: '7', name: 'Quinoa', calories: 120, protein: 4.4, carbs: 22, fat: 1.9, category: 'Carbs' },
      { id: '8', name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, category: 'Carbs' },
      { id: '9', name: 'Oatmeal', calories: 68, protein: 2.4, carbs: 12, fat: 1.4, category: 'Carbs' },
      { id: '10', name: 'Bread', calories: 265, protein: 9, carbs: 49, fat: 3.2, category: 'Carbs' }
    ]
  },
  {
    name: 'Vegetables',
    foods: [
      { id: '11', name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, category: 'Vegetables' },
      { id: '12', name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, category: 'Vegetables' },
      { id: '13', name: 'Bell Pepper', calories: 31, protein: 1, carbs: 7, fat: 0.3, category: 'Vegetables' },
      { id: '14', name: 'Carrots', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, category: 'Vegetables' },
      { id: '15', name: 'Cucumber', calories: 16, protein: 0.7, carbs: 3.6, fat: 0.1, category: 'Vegetables' }
    ]
  },
  {
    name: 'Fats',
    foods: [
      { id: '16', name: 'Olive Oil', calories: 884, protein: 0, carbs: 0, fat: 100, category: 'Fats' },
      { id: '17', name: 'Avocado', calories: 160, protein: 2, carbs: 9, fat: 15, category: 'Fats' },
      { id: '18', name: 'Nuts (Mixed)', calories: 607, protein: 20, carbs: 23, fat: 54, category: 'Fats' },
      { id: '19', name: 'Cheese', calories: 402, protein: 25, carbs: 1.3, fat: 33, category: 'Fats' },
      { id: '20', name: 'Butter', calories: 717, protein: 0.9, carbs: 0.1, fat: 81, category: 'Fats' }
    ]
  }
];

const useMealBuilder = () => {
  const { user } = useAuthStore();
  const [mealName, setMealName] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<FoodItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate nutritional totals
  const totals = useMemo(() => {
    return selectedIngredients.reduce((acc, ingredient) => {
      const multiplier = ingredient.quantity / 100;
      return {
        calories: acc.calories + (ingredient.calories * multiplier),
        protein: acc.protein + (ingredient.protein * multiplier),
        carbs: acc.carbs + (ingredient.carbs * multiplier),
        fat: acc.fat + (ingredient.fat * multiplier)
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [selectedIngredients]);

  // Add a new ingredient to the meal
  const addIngredient = useCallback((food: Omit<FoodItem, 'quantity'>) => {
    setSelectedIngredients(prev => [
      ...prev,
      { ...food, id: uuidv4(), quantity: 100 } // Default to 100g
    ]);
  }, []);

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

    try {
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

      const { data: meal, error: mealError } = await supabase
        .from('meals')
        .insert(mealData)
        .select()
        .single();

      if (mealError) throw mealError;

      // Insert meal ingredients separately
      const ingredientData = selectedIngredients.map(ingredient => ({
        meal_id: meal.id,
        food_id: ingredient.id, // Note: This needs to match foods table structure
        quantity_grams: ingredient.quantity,
        calories: Math.round((ingredient.calories * ingredient.quantity) / 100),
        protein: Math.round(((ingredient.protein * ingredient.quantity) / 100) * 10) / 10,
        carbs: Math.round(((ingredient.carbs * ingredient.quantity) / 100) * 10) / 10,
        fat: Math.round(((ingredient.fat * ingredient.quantity) / 100) * 10) / 10
      }));

      const { error: ingredientError } = await supabase
        .from('meal_ingredients')
        .insert(ingredientData);

      if (ingredientError) throw ingredientError;

      resetMealBuilder();
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save meal';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsSaving(false);
    }
  }, [mealName, selectedIngredients, totals, user, resetMealBuilder]);

  return {
    // State
    mealName,
    selectedIngredients,
    isSaving,
    error,
    totals,
    foodCategories: FOOD_CATEGORIES,
    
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
