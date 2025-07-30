import { useState, useCallback, useEffect } from 'react';
import { openai, PROMPTS, MealSuggestion, callOpenAI } from '../lib/openai';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';

interface MealPlannerState {
  mealSuggestions: MealSuggestion[];
  userPreferences: { [key: string]: 'like' | 'dislike' };
  selectedMeals: MealSuggestion[];
  planDuration: 'week' | '2weeks' | 'month';
  isLoading: boolean;
  error: string | null;
  currentWeek: Date;
  lastGeneratedTime: number | null;
  cachedSuggestions: MealSuggestion[];
}

const useMealPlanner = () => {
  const { user } = useAuthStore();
  
  const [state, setState] = useState<MealPlannerState>({
    mealSuggestions: [],
    userPreferences: {},
    selectedMeals: [],
    planDuration: 'week',
    isLoading: false,
    error: null,
    currentWeek: new Date(),
    lastGeneratedTime: null,
    cachedSuggestions: []
  });

  // Load user preferences from database with local storage fallback
  const loadUserPreferences = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data: preferences, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        // If table doesn't exist, fall back to local storage
        if (error.code === 'PGRST205') {
          console.warn('user_preferences table not found, using local storage');
          const localPrefs = localStorage.getItem(`meal_preferences_${user.id}`);
          const parsedPrefs = localPrefs ? JSON.parse(localPrefs) : {};
          setState(prev => ({ ...prev, userPreferences: parsedPrefs }));
          return;
        }
        throw error;
      }

      const prefsMap: { [key: string]: 'like' | 'dislike' } = {};
      preferences?.forEach(pref => {
        prefsMap[pref.item_name] = pref.preference_type;
      });

      // Merge with any local preferences and update local storage
      const localPrefs = localStorage.getItem(`meal_preferences_${user.id}`);
      const parsedLocalPrefs = localPrefs ? JSON.parse(localPrefs) : {};
      const mergedPrefs = { ...parsedLocalPrefs, ...prefsMap };
      
      localStorage.setItem(`meal_preferences_${user.id}`, JSON.stringify(mergedPrefs));
      setState(prev => ({ ...prev, userPreferences: mergedPrefs }));
    } catch (error) {
      console.error('Error loading preferences:', error);
      // Fall back to local storage on any error
      const localPrefs = localStorage.getItem(`meal_preferences_${user.id}`);
      const parsedPrefs = localPrefs ? JSON.parse(localPrefs) : {};
      setState(prev => ({ ...prev, userPreferences: parsedPrefs }));
    }
  }, [user]);

  // Save user preference to database with local storage backup
  const savePreference = useCallback(async (itemName: string, preference: 'like' | 'dislike') => {
    if (!user) return;

    // Always save to local storage first (immediate feedback)
    const currentPrefs = { ...state.userPreferences, [itemName]: preference };
    localStorage.setItem(`meal_preferences_${user.id}`, JSON.stringify(currentPrefs));

    try {
      await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          item_name: itemName,
          preference_type: preference,
          item_type: 'meal',
          confidence_score: 1.0
        });
    } catch (error) {
      console.error('Error saving preference to database:', error);
      // Preference is still saved locally, so user experience isn't affected
    }
  }, [user, state.userPreferences]);

  // Generate meal suggestions based on preferences
  const generateMealSuggestions = useCallback(async (forceRefresh = false) => {
    // Check cache first (5 minutes cache)
    const now = Date.now();
    const cacheExpiry = 5 * 60 * 1000; // 5 minutes
    
    if (!forceRefresh && state.cachedSuggestions.length > 0 && 
        state.lastGeneratedTime && (now - state.lastGeneratedTime) < cacheExpiry) {
      setState(prev => ({
        ...prev,
        mealSuggestions: prev.cachedSuggestions,
        isLoading: false
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const likedMeals = Object.entries(state.userPreferences)
        .filter(([, pref]) => pref === 'like')
        .map(([meal]) => meal);

      // Get user goals from profile
      const { data: userProfile } = await supabase
        .from('users')
        .select('profile')
        .eq('id', user?.id)
        .single();

      const userGoals = userProfile?.profile?.goal ? [userProfile.profile.goal] : [];
      const dietaryRestrictions = userProfile?.profile?.dietary_restrictions || [];

      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "user",
              content: PROMPTS.MEAL_SUGGESTIONS(likedMeals, dietaryRestrictions, userGoals)
            }
          ],
          max_tokens: 2000,
          temperature: 0.7
        });
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content);
        const meals = parsed.meals || [];
        
        // Add IDs to meals if they don't have them
        const mealsWithIds = meals.map((meal: any, index: number) => ({
          ...meal,
          id: meal.id || `meal-${Date.now()}-${index}`
        }));
        
        setState(prev => ({
          ...prev,
          mealSuggestions: mealsWithIds,
          cachedSuggestions: mealsWithIds,
          lastGeneratedTime: now,
          isLoading: false
        }));
      }
    } catch (error) {
      console.error('Meal generation error:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to generate meal suggestions. Please try again.',
        isLoading: false
      }));
    }
  }, [state.userPreferences, state.cachedSuggestions, state.lastGeneratedTime, user]);

  // Handle thumbs up/down on meal suggestions
  const handleMealFeedback = useCallback(async (meal: MealSuggestion, feedback: 'like' | 'dislike') => {
    // Update local state immediately
    setState(prev => ({
      ...prev,
      userPreferences: {
        ...prev.userPreferences,
        [meal.name]: feedback
      }
    }));

    // Save to database
    await savePreference(meal.name, feedback);

    // If liked, add to selected meals
    if (feedback === 'like') {
      setState(prev => ({
        ...prev,
        selectedMeals: [...prev.selectedMeals.filter(m => m.id !== meal.id), meal]
      }));
    } else {
      // If disliked, remove from selected meals
      setState(prev => ({
        ...prev,
        selectedMeals: prev.selectedMeals.filter(m => m.id !== meal.id)
      }));
    }
  }, [savePreference]);

  // Set plan duration
  const setPlanDuration = useCallback((duration: 'week' | '2weeks' | 'month') => {
    setState(prev => ({ ...prev, planDuration: duration }));
  }, []);

  // Add meal to plan manually
  const addMealToPlan = useCallback((meal: MealSuggestion) => {
    console.log('Adding meal to plan:', meal);
    setState(prev => {
      const filteredMeals = prev.selectedMeals.filter(m => m.id !== meal.id);
      const newSelectedMeals = [...filteredMeals, meal];
      console.log('New selected meals:', newSelectedMeals);
      return {
        ...prev,
        selectedMeals: newSelectedMeals
      };
    });
  }, []);

  // Remove meal from plan
  const removeMealFromPlan = useCallback((mealId: string) => {
    setState(prev => ({
      ...prev,
      selectedMeals: prev.selectedMeals.filter(m => m.id !== mealId)
    }));
  }, []);

  // Generate more suggestions (regenerate)
  const regenerateSuggestions = useCallback(() => {
    generateMealSuggestions(true); // Force refresh
  }, [generateMealSuggestions]);

  // Save meal plan to database
  const saveMealPlan = useCallback(async (planName: string) => {
    if (!user || state.selectedMeals.length === 0) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Calculate plan dates
      const startDate = new Date(state.currentWeek);
      const endDate = new Date(startDate);
      
      switch (state.planDuration) {
        case 'week':
          endDate.setDate(startDate.getDate() + 7);
          break;
        case '2weeks':
          endDate.setDate(startDate.getDate() + 14);
          break;
        case 'month':
          endDate.setMonth(startDate.getMonth() + 1);
          break;
      }

      // Create meal plan
      const { data: mealPlan, error: planError } = await supabase
        .from('meal_plans')
        .insert({
          user_id: user.id,
          name: planName,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          is_active: true
        })
        .select()
        .single();

      if (planError) throw planError;

      // Save individual meals and plan items
      for (let i = 0; i < state.selectedMeals.length; i++) {
        const meal = state.selectedMeals[i];
        
        // Create meal record
        const { data: savedMeal, error: mealError } = await supabase
          .from('meals')
          .insert({
            user_id: user.id,
            name: meal.name,
            total_calories: meal.calories,
            total_protein: meal.protein,
            total_carbs: meal.carbs,
            total_fat: meal.fat,
            meal_date: new Date().toISOString().split('T')[0]
          })
          .select()
          .single();

        if (mealError) throw mealError;

        // Create meal plan item
        const dayOfWeek = i % 7;
        const plannedDate = new Date(startDate);
        plannedDate.setDate(startDate.getDate() + Math.floor(i / 3));

        await supabase
          .from('meal_plan_items')
          .insert({
            meal_plan_id: mealPlan.id,
            meal_id: savedMeal.id,
            day_of_week: dayOfWeek,
            meal_type: meal.category,
            planned_date: plannedDate.toISOString().split('T')[0],
            is_completed: false
          });
      }

      setState(prev => ({ ...prev, isLoading: false }));
      return { success: true, planId: mealPlan.id };
    } catch (error) {
      console.error('Error saving meal plan:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to save meal plan. Please try again.',
        isLoading: false
      }));
      return { success: false };
    }
  }, [user, state.selectedMeals, state.planDuration, state.currentWeek]);

  // Load preferences on component mount
  useEffect(() => {
    loadUserPreferences();
  }, [loadUserPreferences]);

  return {
    // State
    ...state,
    
    // Actions
    generateMealSuggestions,
    handleMealFeedback,
    setPlanDuration,
    addMealToPlan,
    removeMealFromPlan,
    regenerateSuggestions,
    saveMealPlan,
    loadUserPreferences
  };
};

export default useMealPlanner;