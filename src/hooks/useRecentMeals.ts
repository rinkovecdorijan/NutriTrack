import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';

export interface RecentMealItem {
  id: string;
  name: string;
  meal_date: string;
  calories: number;
}

interface UseRecentMealsState {
  meals: RecentMealItem[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

const useRecentMeals = (): UseRecentMealsState => {
  const { user } = useAuthStore();
  const [meals, setMeals] = useState<RecentMealItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('meals')
        .select('id, name, meal_date, total_calories')
        .eq('user_id', user.id)
        .order('meal_date', { ascending: false })
        .limit(10);

      if (error) throw error;

      const parsed: RecentMealItem[] = (data || []).map((m: any) => ({
        id: m.id,
        name: m.name,
        meal_date: m.meal_date,
        calories: m.total_calories || 0,
      }));

      setMeals(parsed);
    } catch (e) {
      setError('Failed to load recent meals');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  return { meals, isLoading, error, refresh: load };
};

export default useRecentMeals;