import { useState, useCallback } from 'react';
import { openai, PROMPTS, RecipeInstructions, callOpenAI } from '../lib/openai';

interface RecipeState {
  recipe: RecipeInstructions | null;
  isLoading: boolean;
  error: string | null;
  cachedRecipes: { [key: string]: RecipeInstructions };
}

const useRecipeGenerator = () => {
  const [state, setState] = useState<RecipeState>({
    recipe: null,
    isLoading: false,
    error: null,
    cachedRecipes: {}
  });

  // Generate recipe from meal name and ingredients
  const generateRecipe = useCallback(async (mealName: string, ingredients: string[]) => {
    // Check cache first
    const cacheKey = `${mealName}-${ingredients.join(',')}`;
    if (state.cachedRecipes[cacheKey]) {
      setState(prev => ({
        ...prev,
        recipe: prev.cachedRecipes[cacheKey],
        error: null
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "user",
              content: PROMPTS.RECIPE_GENERATION(mealName, ingredients)
            }
          ],
          max_tokens: 1500,
          temperature: 0.3
        });
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content);
        const recipe: RecipeInstructions = {
          ingredients: parsed.ingredients || ingredients,
          instructions: parsed.instructions || [],
          prepTime: parsed.prepTime || 15,
          cookTime: parsed.cookTime || 30,
          servings: parsed.servings || 2,
          difficulty: parsed.difficulty || 'medium',
          tips: parsed.tips || []
        };

        setState(prev => ({
          ...prev,
          recipe,
          isLoading: false,
          cachedRecipes: {
            ...prev.cachedRecipes,
            [cacheKey]: recipe
          }
        }));
      }
    } catch (error) {
      console.error('Recipe generation error:', error);
      
      // Fallback recipe
      const fallbackRecipe: RecipeInstructions = {
        ingredients: ingredients.map(ing => `• ${ing}`),
        instructions: [
          'Prepare all ingredients as listed above.',
          'Follow basic cooking principles for this type of meal.',
          'Cook until ingredients are properly prepared and safe to eat.',
          'Season to taste and serve hot.'
        ],
        prepTime: 15,
        cookTime: 30,
        servings: 2,
        difficulty: 'medium',
        tips: ['Recipe details temporarily unavailable. Please use your best judgment for cooking times and methods.']
      };

      setState(prev => ({
        ...prev,
        recipe: fallbackRecipe,
        error: 'Recipe details temporarily unavailable, showing basic instructions.',
        isLoading: false
      }));
    }
  }, [state.cachedRecipes]);

  // Generate cooking tips for a specific step
  const generateCookingTips = useCallback(async (mealName: string, step: string) => {
    try {
      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "user",
              content: `Provide 2-3 helpful cooking tips for this step in making ${mealName}: "${step}". Keep tips concise and practical.`
            }
          ],
          max_tokens: 200,
          temperature: 0.5
        });
      });

      return response.choices[0]?.message?.content || 'No additional tips available.';
    } catch (error) {
      console.error('Cooking tips error:', error);
      return 'Tips temporarily unavailable.';
    }
  }, []);

  // Generate recipe variations
  const generateVariations = useCallback(async (mealName: string, dietary_restrictions?: string[]) => {
    try {
      const restrictions = dietary_restrictions?.length ? 
        ` Make it suitable for: ${dietary_restrictions.join(', ')}.` : '';

      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "user",
              content: `Suggest 3 simple variations of "${mealName}".${restrictions} Format as JSON array with objects containing "name" and "description" fields.`
            }
          ],
          max_tokens: 400,
          temperature: 0.7
        });
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content);
        return parsed;
      }
      return [];
    } catch (error) {
      console.error('Variations error:', error);
      return [];
    }
  }, []);

  // Clear current recipe
  const clearRecipe = useCallback(() => {
    setState(prev => ({ ...prev, recipe: null, error: null }));
  }, []);

  // Get cached recipe count
  const getCachedRecipeCount = useCallback(() => {
    return Object.keys(state.cachedRecipes).length;
  }, [state.cachedRecipes]);

  return {
    // State
    ...state,
    
    // Actions
    generateRecipe,
    generateCookingTips,
    generateVariations,
    clearRecipe,
    getCachedRecipeCount
  };
};

export default useRecipeGenerator;