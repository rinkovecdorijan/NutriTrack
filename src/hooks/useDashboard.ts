import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';

interface MealPlanProgress {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  total_meals: number;
  completed_meals: number;
  completion_percentage: number;
  today_meals: TodayMeal[];
  weekly_stats: WeeklyStats;
}

interface TodayMeal {
  id: string;
  name: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  is_completed: boolean;
  completed_at?: string;
  planned_time?: string;
}

interface WeeklyStats {
  total_planned: number;
  total_completed: number;
  calories_consumed: number;
  calories_goal: number;
  protein_consumed: number;
  adherence_rate: number;
  streak_days: number;
}

interface HealthMetrics {
  steps_today: number;
  steps_goal: number;
  calories_burned: number;
  active_minutes: number;
  water_intake: number;
  weight: number;
}

interface DashboardState {
  activeMealPlan: MealPlanProgress | null;
  healthMetrics: HealthMetrics | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

const useDashboard = () => {
  const { user } = useAuthStore();
  
  const [state, setState] = useState<DashboardState>({
    activeMealPlan: null,
    healthMetrics: null,
    isLoading: false,
    error: null,
    lastUpdated: null
  });

  // Fetch active meal plan with progress
  const fetchActiveMealPlan = useCallback(async () => {
    if (!user) return;

    try {
      // Get active meal plan
      const { data: activePlan, error: planError } = await supabase
        .from('meal_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (planError && planError.code !== 'PGRST116') {
        throw planError;
      }

      if (!activePlan) {
        setState(prev => ({ ...prev, activeMealPlan: null }));
        return;
      }

      // Get meal plan items with meal details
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
        .eq('meal_plan_id', activePlan.id);

      if (itemsError) throw itemsError;

      // Calculate progress
      const totalMeals = planItems?.length || 0;
      const completedMeals = planItems?.filter(item => item.is_completed).length || 0;
      const completionPercentage = totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0;

      // Get today's meals
      const today = new Date().toISOString().split('T')[0];
      const todayItems = planItems?.filter(item => 
        item.planned_date === today
      ) || [];

      const todayMeals: TodayMeal[] = todayItems.map(item => ({
        id: item.id,
        name: item.meals.name,
        meal_type: item.meal_type,
        calories: item.meals.total_calories,
        protein: item.meals.total_protein,
        is_completed: item.is_completed,
        completed_at: item.completed_at,
        planned_time: getPlannedTime(item.meal_type)
      }));

      // Calculate weekly stats
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekStartStr = weekStart.toISOString().split('T')[0];

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      const weekEndStr = weekEnd.toISOString().split('T')[0];

      const weekItems = planItems?.filter(item => 
        item.planned_date >= weekStartStr && item.planned_date < weekEndStr
      ) || [];

      const weeklyCompleted = weekItems.filter(item => item.is_completed);
      const caloriesConsumed = weeklyCompleted.reduce((sum, item) => 
        sum + (item.meals.total_calories || 0), 0
      );
      const proteinConsumed = weeklyCompleted.reduce((sum, item) => 
        sum + (item.meals.total_protein || 0), 0
      );

      // Get user's calorie goal
      const { data: userProfile } = await supabase
        .from('users')
        .select('profile')
        .eq('id', user.id)
        .single();

      const caloriesGoal = userProfile?.profile?.calorie_goal || 2000;
      const adherenceRate = weekItems.length > 0 ? 
        Math.round((weeklyCompleted.length / weekItems.length) * 100) : 0;

      // Calculate streak (simplified - consecutive days with completed meals)
      const streakDays = calculateStreakDays(planItems || []);

      const weeklyStats: WeeklyStats = {
        total_planned: weekItems.length,
        total_completed: weeklyCompleted.length,
        calories_consumed: caloriesConsumed,
        calories_goal: caloriesGoal * 7, // Weekly goal
        protein_consumed: proteinConsumed,
        adherence_rate: adherenceRate,
        streak_days: streakDays
      };

      const mealPlanProgress: MealPlanProgress = {
        id: activePlan.id,
        name: activePlan.name,
        start_date: activePlan.start_date,
        end_date: activePlan.end_date,
        total_meals: totalMeals,
        completed_meals: completedMeals,
        completion_percentage: completionPercentage,
        today_meals: todayMeals,
        weekly_stats: weeklyStats
      };

      setState(prev => ({ ...prev, activeMealPlan: mealPlanProgress }));
    } catch (error) {
      console.error('Error fetching meal plan:', error);
      setState(prev => ({ ...prev, error: 'Failed to load meal plan data' }));
    }
  }, [user]);

  // Mark meal as completed
  const completeMeal = useCallback(async (mealItemId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('meal_plan_items')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString()
        })
        .eq('id', mealItemId);

      if (error) throw error;

      // Refresh data
      await fetchActiveMealPlan();
    } catch (error) {
      console.error('Error completing meal:', error);
      setState(prev => ({ ...prev, error: 'Failed to update meal status' }));
    }
  }, [user, fetchActiveMealPlan]);

  // Undo meal completion
  const uncompleteMeal = useCallback(async (mealItemId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('meal_plan_items')
        .update({
          is_completed: false,
          completed_at: null
        })
        .eq('id', mealItemId);

      if (error) throw error;

      // Refresh data
      await fetchActiveMealPlan();
    } catch (error) {
      console.error('Error uncompleting meal:', error);
      setState(prev => ({ ...prev, error: 'Failed to update meal status' }));
    }
  }, [user, fetchActiveMealPlan]);

  // Fetch health metrics (simulated for now - would integrate with health APIs)
  const fetchHealthMetrics = useCallback(async () => {
    if (!user) return;

    try {
      // In a real app, this would fetch from Apple Health, Google Fit, etc.
      // For now, we'll simulate some data
      const { data: userProfile } = await supabase
        .from('users')
        .select('profile')
        .eq('id', user.id)
        .single();

      const weight = userProfile?.profile?.weight || 70;
      const stepsGoal = 8000;
      
      // Simulate realistic health data
      const healthMetrics: HealthMetrics = {
        steps_today: Math.floor(Math.random() * 12000) + 3000, // 3000-15000 steps
        steps_goal: stepsGoal,
        calories_burned: Math.floor(Math.random() * 400) + 200, // 200-600 calories
        active_minutes: Math.floor(Math.random() * 60) + 20, // 20-80 minutes
        water_intake: Math.floor(Math.random() * 6) + 2, // 2-8 glasses
        weight: weight
      };

      setState(prev => ({ ...prev, healthMetrics }));
    } catch (error) {
      console.error('Error fetching health metrics:', error);
    }
  }, [user]);

  // Load all dashboard data
  const loadDashboardData = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      await Promise.all([
        fetchActiveMealPlan(),
        fetchHealthMetrics()
      ]);

      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        lastUpdated: new Date() 
      }));
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Failed to load dashboard data' 
      }));
    }
  }, [fetchActiveMealPlan, fetchHealthMetrics]);

  // Refresh data
  const refresh = useCallback(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Load data when user changes
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  return {
    // State
    ...state,
    
    // Actions
    completeMeal,
    uncompleteMeal,
    refresh,
    loadDashboardData
  };
};

// Helper functions
function getPlannedTime(mealType: string): string {
  switch (mealType) {
    case 'breakfast': return '8:00 AM';
    case 'lunch': return '12:30 PM';
    case 'dinner': return '7:00 PM';
    case 'snack': return '3:00 PM';
    default: return '';
  }
}

function calculateStreakDays(planItems: any[]): number {
  // Group by date and check if each day has at least one completed meal
  const dateGroups: { [key: string]: boolean } = {};
  
  planItems.forEach(item => {
    if (!dateGroups[item.planned_date]) {
      dateGroups[item.planned_date] = false;
    }
    if (item.is_completed) {
      dateGroups[item.planned_date] = true;
    }
  });

  // Count consecutive days with completed meals from today backwards
  let streak = 0;
  const today = new Date();
  
  for (let i = 0; i < 30; i++) { // Check last 30 days max
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];
    
    if (dateGroups[dateStr]) {
      streak++;
    } else if (i > 0) { // Don't break on today if no meals yet
      break;
    }
  }
  
  return streak;
}

export default useDashboard;