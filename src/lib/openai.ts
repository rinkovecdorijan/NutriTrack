import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  throw new Error('Missing OpenAI API key. Please add VITE_OPENAI_API_KEY to your .env.local file');
}

export const openai = new OpenAI({
  apiKey,
  dangerouslyAllowBrowser: true // Note: In production, this should be handled server-side
});

// Types for AI responses
export interface MealSuggestion {
  id: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: string[];
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface RecipeInstructions {
  ingredients: string[];
  instructions: string[];
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  tips?: string[];
}

export interface DetectedIngredient {
  name: string;
  confidence: number;
  category: string;
  estimatedQuantity?: string;
}

// AI Prompt Templates
export const PROMPTS = {
  MEAL_SUGGESTIONS: (preferences: string[], dietaryRestrictions: string[], goals: string[]) => `
    Generate 6 diverse meal suggestions based on these preferences:
    - User likes: ${preferences.join(', ')}
    - Dietary restrictions: ${dietaryRestrictions.join(', ')}
    - Goals: ${goals.join(', ')}
    
    Return as JSON array with structure:
    {
      "meals": [
        {
          "id": "unique_id",
          "name": "Meal Name",
          "description": "Brief description",
          "calories": 450,
          "protein": 25,
          "carbs": 35,
          "fat": 18,
          "prepTime": 15,
          "cookTime": 20,
          "difficulty": "easy",
          "ingredients": ["ingredient1", "ingredient2"],
          "category": "dinner"
        }
      ]
    }
  `,

  INGREDIENT_BASED_MEALS: (ingredients: string[], timeframe: string, goals: string[]) => `
    Create meal suggestions for ${timeframe} using ONLY these available ingredients: ${ingredients.join(', ')}.
    Goals: ${goals.join(', ')}
    
    Return as JSON array with same structure as meal suggestions.
    Prioritize using ingredients that spoil quickly first.
  `,

  RECIPE_GENERATION: (mealName: string, ingredients: string[]) => `
    Create a detailed recipe for "${mealName}" using these ingredients: ${ingredients.join(', ')}.
    
    Return as JSON:
    {
      "ingredients": ["formatted ingredient list with quantities"],
      "instructions": ["step by step cooking instructions"],
      "prepTime": 15,
      "cookTime": 25,
      "servings": 2,
      "difficulty": "easy",
      "tips": ["helpful cooking tips"]
    }
  `,

  INGREDIENT_DETECTION: () => `
    Analyze this image and identify all visible food ingredients and items.
    Return as JSON:
    {
      "ingredients": [
        {
          "name": "ingredient name",
          "confidence": 0.95,
          "category": "protein|vegetable|fruit|dairy|grain|spice",
          "estimatedQuantity": "approximate amount if visible"
        }
      ]
    }
  `
};

// Error handling wrapper for OpenAI API calls
export async function callOpenAI<T>(
  apiCall: () => Promise<T>,
  fallbackData?: T
): Promise<T> {
  try {
    return await apiCall();
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    if (fallbackData) {
      return fallbackData;
    }
    
    throw new Error('AI service temporarily unavailable. Please try again later.');
  }
}