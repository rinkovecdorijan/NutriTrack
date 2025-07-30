import { useState, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
import { openai, callOpenAI } from '../lib/openai';

interface ShoppingItem {
  name: string;
  quantity: string;
  category: string;
  is_purchased: boolean;
}

interface ShoppingList {
  id: string;
  name: string;
  items: ShoppingItem[];
  meal_plan_id: string;
  is_completed: boolean;
  created_at: string;
}

interface ShoppingListState {
  currentList: ShoppingList | null;
  isGenerating: boolean;
  isLoading: boolean;
  error: string | null;
}

const useShoppingList = () => {
  const { user } = useAuthStore();
  
  const [state, setState] = useState<ShoppingListState>({
    currentList: null,
    isGenerating: false,
    isLoading: false,
    error: null
  });

  // Generate shopping list from meal plan
  const generateShoppingList = useCallback(async (mealPlanId: string, mealPlanName: string) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      // Get meal plan items with meal details
      const { data: planItems, error: itemsError } = await supabase
        .from('meal_plan_items')
        .select(`
          *,
          meals (
            id,
            name,
            total_calories
          )
        `)
        .eq('meal_plan_id', mealPlanId);

      if (itemsError) throw itemsError;

      if (!planItems || planItems.length === 0) {
        throw new Error('No meals found in this plan');
      }

      // Get ingredients for each meal (simplified approach)
      const allMealNames = planItems.map(item => item.meals.name);
      
      // Use AI to generate consolidated shopping list
      const prompt = `
        Create a consolidated shopping list for these meals: ${allMealNames.join(', ')}.
        
        Requirements:
        1. Combine similar ingredients (e.g., if two meals need chicken, combine the quantities)
        2. Organize by grocery store categories (Produce, Meat & Seafood, Dairy, Pantry, etc.)
        3. Provide reasonable quantities for the ingredients
        4. Return as JSON with this structure:
        {
          "items": [
            {
              "name": "ingredient name",
              "quantity": "amount with unit",
              "category": "grocery category"
            }
          ]
        }
      `;

      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1500,
          temperature: 0.3
        });
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Failed to generate shopping list');
      }

      const parsed = JSON.parse(content);
      const shoppingItems: ShoppingItem[] = parsed.items.map((item: any) => ({
        name: item.name,
        quantity: item.quantity,
        category: item.category,
        is_purchased: false
      }));

      // Save shopping list to database
      const listName = `${mealPlanName} - Shopping List`;
      const { data: savedList, error: saveError } = await supabase
        .from('shopping_lists')
        .insert({
          user_id: user.id,
          meal_plan_id: mealPlanId,
          name: listName,
          items: shoppingItems,
          is_completed: false
        })
        .select()
        .single();

      if (saveError) throw saveError;

      const shoppingList: ShoppingList = {
        id: savedList.id,
        name: savedList.name,
        items: savedList.items,
        meal_plan_id: savedList.meal_plan_id,
        is_completed: savedList.is_completed,
        created_at: savedList.created_at
      };

      setState(prev => ({ 
        ...prev, 
        currentList: shoppingList, 
        isGenerating: false 
      }));

      return { success: true, list: shoppingList };

    } catch (error) {
      console.error('Shopping list generation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate shopping list';
      
      setState(prev => ({ 
        ...prev, 
        error: errorMessage, 
        isGenerating: false 
      }));

      return { success: false, error: errorMessage };
    }
  }, [user]);

  // Load existing shopping list for meal plan
  const loadShoppingList = useCallback(async (mealPlanId: string) => {
    if (!user) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const { data: list, error } = await supabase
        .from('shopping_lists')
        .select('*')
        .eq('meal_plan_id', mealPlanId)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (list) {
        const shoppingList: ShoppingList = {
          id: list.id,
          name: list.name,
          items: list.items,
          meal_plan_id: list.meal_plan_id,
          is_completed: list.is_completed,
          created_at: list.created_at
        };

        setState(prev => ({ 
          ...prev, 
          currentList: shoppingList, 
          isLoading: false 
        }));
      } else {
        setState(prev => ({ 
          ...prev, 
          currentList: null, 
          isLoading: false 
        }));
      }

    } catch (error) {
      console.error('Error loading shopping list:', error);
      setState(prev => ({ 
        ...prev, 
        error: 'Failed to load shopping list', 
        isLoading: false 
      }));
    }
  }, [user]);

  // Toggle item purchased status
  const toggleItemPurchased = useCallback(async (itemIndex: number) => {
    if (!state.currentList) return;

    const updatedItems = [...state.currentList.items];
    updatedItems[itemIndex].is_purchased = !updatedItems[itemIndex].is_purchased;

    // Update local state immediately
    const updatedList = { ...state.currentList, items: updatedItems };
    setState(prev => ({ ...prev, currentList: updatedList }));

    // Update database
    try {
      const { error } = await supabase
        .from('shopping_lists')
        .update({ items: updatedItems })
        .eq('id', state.currentList.id);

      if (error) throw error;

      // Check if all items are purchased
      const allPurchased = updatedItems.every(item => item.is_purchased);
      if (allPurchased && !state.currentList.is_completed) {
        await supabase
          .from('shopping_lists')
          .update({ is_completed: true })
          .eq('id', state.currentList.id);

        setState(prev => ({
          ...prev,
          currentList: prev.currentList ? { ...prev.currentList, is_completed: true } : null
        }));
      }

    } catch (error) {
      console.error('Error updating shopping item:', error);
      // Revert local state on error
      setState(prev => ({ 
        ...prev, 
        currentList: state.currentList 
      }));
    }
  }, [state.currentList]);

  // Add custom item to shopping list
  const addCustomItem = useCallback(async (name: string, quantity: string, category: string) => {
    if (!state.currentList) return;

    const newItem: ShoppingItem = {
      name: name.trim(),
      quantity: quantity.trim(),
      category: category.trim(),
      is_purchased: false
    };

    const updatedItems = [...state.currentList.items, newItem];
    const updatedList = { ...state.currentList, items: updatedItems };

    // Update local state
    setState(prev => ({ ...prev, currentList: updatedList }));

    // Update database
    try {
      const { error } = await supabase
        .from('shopping_lists')
        .update({ items: updatedItems })
        .eq('id', state.currentList.id);

      if (error) throw error;

    } catch (error) {
      console.error('Error adding custom item:', error);
      // Revert local state on error
      setState(prev => ({ 
        ...prev, 
        currentList: state.currentList 
      }));
    }
  }, [state.currentList]);

  // Remove item from shopping list
  const removeItem = useCallback(async (itemIndex: number) => {
    if (!state.currentList) return;

    const updatedItems = state.currentList.items.filter((_, index) => index !== itemIndex);
    const updatedList = { ...state.currentList, items: updatedItems };

    // Update local state
    setState(prev => ({ ...prev, currentList: updatedList }));

    // Update database
    try {
      const { error } = await supabase
        .from('shopping_lists')
        .update({ items: updatedItems })
        .eq('id', state.currentList.id);

      if (error) throw error;

    } catch (error) {
      console.error('Error removing item:', error);
      // Revert local state on error
      setState(prev => ({ 
        ...prev, 
        currentList: state.currentList 
      }));
    }
  }, [state.currentList]);

  // Get shopping progress
  const getShoppingProgress = useCallback(() => {
    if (!state.currentList) return { purchased: 0, total: 0, percentage: 0 };

    const purchased = state.currentList.items.filter(item => item.is_purchased).length;
    const total = state.currentList.items.length;
    const percentage = total > 0 ? Math.round((purchased / total) * 100) : 0;

    return { purchased, total, percentage };
  }, [state.currentList]);

  // Group items by category
  const getItemsByCategory = useCallback(() => {
    if (!state.currentList) return {};

    const grouped: { [category: string]: ShoppingItem[] } = {};
    
    state.currentList.items.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });

    return grouped;
  }, [state.currentList]);

  // Clear current shopping list
  const clearShoppingList = useCallback(() => {
    setState(prev => ({ ...prev, currentList: null, error: null }));
  }, []);

  return {
    // State
    ...state,
    
    // Actions
    generateShoppingList,
    loadShoppingList,
    toggleItemPurchased,
    addCustomItem,
    removeItem,
    clearShoppingList,
    
    // Computed
    getShoppingProgress,
    getItemsByCategory
  };
};

export default useShoppingList;