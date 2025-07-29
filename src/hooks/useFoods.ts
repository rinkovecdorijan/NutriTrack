import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Food {
  id: string;
  name: string;
  category: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
}

export interface FoodCategory {
  name: string;
  foods: Food[];
}

const useFoods = () => {
  const [foods, setFoods] = useState<Food[]>([]);
  const [foodCategories, setFoodCategories] = useState<FoodCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from('foods')
          .select('*')
          .order('category', { ascending: true })
          .order('name', { ascending: true });

        if (error) throw error;

        setFoods(data || []);

        // Group foods by category
        const categories: FoodCategory[] = [];
        const categoryMap = new Map<string, Food[]>();

        (data || []).forEach(food => {
          if (!categoryMap.has(food.category)) {
            categoryMap.set(food.category, []);
          }
          categoryMap.get(food.category)?.push(food);
        });

        categoryMap.forEach((foods, categoryName) => {
          categories.push({
            name: categoryName,
            foods
          });
        });

        setFoodCategories(categories);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch foods';
        setError(errorMessage);
        console.error('Error fetching foods:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, []);

  const getFoodById = (id: string): Food | undefined => {
    return foods.find(food => food.id === id);
  };

  const getFoodsByCategory = (category: string): Food[] => {
    return foods.filter(food => food.category === category);
  };

  return {
    foods,
    foodCategories,
    loading,
    error,
    getFoodById,
    getFoodsByCategory
  };
};

export default useFoods;