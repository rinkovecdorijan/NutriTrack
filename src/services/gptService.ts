// GPT Service for Smart Meal Planning
// Integrates with onboarding data and nutrition engine for intelligent meal recommendations

import { UserNutritionProfile, NutritionTargets } from '../engines/nutritionEngine';
import { MealItem } from '../engines/mealPlanEngine';

interface GPTMealRequest {
  userProfile: UserNutritionProfile;
  nutritionTargets: NutritionTargets;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  targetCalories: number;
  targetMacros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  preferences?: {
    cuisines?: string[];
    avoidIngredients?: string[];
    maxCookTime?: number;
    difficulty?: 'easy' | 'medium' | 'hard';
  };
  context?: {
    dayOfWeek?: number;
    recentMeals?: string[];
    healthFocus?: boolean;
  };
}

interface GPTMealResponse {
  meal: {
    name: string;
    category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    prepTime: number;
    cookTime: number;
    difficulty: 'easy' | 'medium' | 'hard';
    ingredients: string[];
    instructions: string[];
    tags: string[];
    cuisine: string;
    healthScore: number;
    quality: 'healthy' | 'moderate' | 'treat';
  };
  nutritionalAnalysis: {
    micronutrients: Record<string, number>;
    healthBenefits: string[];
    dietaryInfo: string[];
  };
  reasoning: string;
}

export class GPTMealService {
  private apiKey: string;
  private baseUrl = 'https://api.openai.com/v1/chat/completions';

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('OpenAI API key not found. GPT features will be disabled.');
    }
  }

  /**
   * Generate a smart meal recommendation using GPT
   */
  async generateSmartMeal(request: GPTMealRequest): Promise<GPTMealResponse | null> {
    if (!this.apiKey) {
      console.warn('GPT service unavailable - no API key');
      return null;
    }

    try {
      const prompt = this.buildMealGenerationPrompt(request);
      
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-5',
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt()
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 1500
        })
      });

      if (!response.ok) {
        throw new Error(`GPT API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No content received from GPT');
      }

      return this.parseGPTResponse(content);
    } catch (error) {
      console.error('GPT meal generation failed:', error);
      return null;
    }
  }

  /**
   * Generate multiple meal options for comparison
   */
  async generateMealOptions(request: GPTMealRequest, count: number = 3): Promise<GPTMealResponse[]> {
    const promises = Array(count).fill(null).map(() => this.generateSmartMeal(request));
    const results = await Promise.allSettled(promises);
    
    return results
      .filter((result): result is PromiseFulfilledResult<GPTMealResponse> => 
        result.status === 'fulfilled' && result.value !== null
      )
      .map(result => result.value);
  }

  /**
   * Generate a complete recipe with detailed instructions
   */
  async generateDetailedRecipe(mealName: string, servings: number = 1): Promise<{
    recipe: {
      name: string;
      servings: number;
      ingredients: Array<{
        name: string;
        amount: number;
        unit: string;
        notes?: string;
      }>;
      instructions: Array<{
        step: number;
        instruction: string;
        time?: number;
        temperature?: number;
      }>;
      tips: string[];
      variations: string[];
      nutrition: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        fiber: number;
      };
    };
  } | null> {
    if (!this.apiKey) return null;

    try {
      const prompt = `Generate a detailed recipe for "${mealName}" serving ${servings} people. 
      Include precise measurements, step-by-step instructions, cooking tips, and nutritional information.
      Format as JSON with the structure I specified.`;

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-5',
          messages: [
            {
              role: 'system',
              content: 'You are a professional chef and nutritionist. Provide detailed, accurate recipes with precise measurements and nutritional calculations.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 2000
        })
      });

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      return JSON.parse(content);
    } catch (error) {
      console.error('Recipe generation failed:', error);
      return null;
    }
  }

  /**
   * Suggest meal substitutions based on dietary restrictions or preferences
   */
  async suggestSubstitutions(
    originalMeal: MealItem, 
    reason: string,
    userProfile: UserNutritionProfile
  ): Promise<MealItem[]> {
    if (!this.apiKey) return [];

    try {
      const prompt = `The user wants to substitute "${originalMeal.name}" because: ${reason}
      
      User profile:
      - Dietary restrictions: ${userProfile.dietaryRestrictions.join(', ')}
      - Allergies: ${userProfile.allergies.join(', ')}
      - Disliked foods: ${userProfile.dislikedFoods.join(', ')}
      - Primary goal: ${userProfile.primaryGoal}
      - Cuisine preferences: ${userProfile.cuisinePreferences.join(', ')}
      
      Original meal calories: ${originalMeal.calories}
      Original meal category: ${originalMeal.category}
      
      Suggest 3 alternative meals that match their needs and preferences.`;

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-5',
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt()
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.8,
          max_tokens: 1500
        })
      });

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      const parsed = this.parseGPTResponse(content);
      return parsed ? [this.convertGPTResponseToMealItem(parsed)] : [];
    } catch (error) {
      console.error('Substitution generation failed:', error);
      return [];
    }
  }

  /**
   * Build the meal generation prompt with user context
   */
  private buildMealGenerationPrompt(request: GPTMealRequest): string {
    const { userProfile, nutritionTargets, mealType, targetCalories, targetMacros, preferences, context } = request;

    return `Generate a personalized ${mealType} meal recommendation for a user with the following profile:

PERSONAL INFO:
- Age: ${userProfile.age}, Gender: ${userProfile.gender}
- Weight: ${userProfile.weight}kg, Height: ${userProfile.height}cm
- Activity Level: ${userProfile.activityLevel}
- Primary Goal: ${userProfile.primaryGoal}

DIETARY REQUIREMENTS:
- Restrictions: ${userProfile.dietaryRestrictions.join(', ') || 'None'}
- Allergies: ${userProfile.allergies.join(', ') || 'None'}
- Disliked Foods: ${userProfile.dislikedFoods.join(', ') || 'None'}
- Preferred Cuisines: ${userProfile.cuisinePreferences.join(', ')}
- Liked Foods: ${userProfile.foodPreferences.join(', ')}

NUTRITION TARGETS:
- Target Calories: ${targetCalories}
- Target Protein: ${targetMacros.protein}g
- Target Carbs: ${targetMacros.carbs}g  
- Target Fat: ${targetMacros.fat}g
- Daily Calorie Goal: ${nutritionTargets.targetCalories}

PREFERENCES:
- Max Cook Time: ${preferences?.maxCookTime || 45} minutes
- Difficulty: ${preferences?.difficulty || 'any'}
- Avoid: ${preferences?.avoidIngredients?.join(', ') || 'None'}

CONTEXT:
- Day of Week: ${context?.dayOfWeek ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][context.dayOfWeek] : 'Unknown'}
- Recent Meals: ${context?.recentMeals?.join(', ') || 'None'}
- Health Focus: ${context?.healthFocus ? 'High' : 'Moderate'}

ULTRA-REALISTIC WEIGHT LOSS RULES:
- If primary goal is "lose-weight": STRICT calorie deficit, NO treats ever, focus on high-protein/high-fiber foods
- If this is dinner: absolutely NO treats/fast food - only nutrient-dense, satiating meals
- For weight loss: prioritize foods with high satiety (protein, fiber, low calorie density)
- Weekend treats only allowed for maintenance/gain goals (strict 95/5 rule)
- Match user's cultural preferences but always prioritize health over taste for weight loss
- Consider realistic portions that fit calorie targets exactly
- For weight loss: emphasize lean proteins, vegetables, whole grains in appropriate portions

Generate a meal that perfectly matches these requirements and provide detailed nutritional analysis.`;
  }

  /**
   * System prompt for consistent meal generation
   */
  private getSystemPrompt(): string {
    return `You are a professional nutritionist and meal planning expert. Your job is to create personalized, realistic meal recommendations that:

1. PERFECTLY match the user's nutritional targets and dietary requirements
2. Respect cultural preferences and personal tastes
3. Follow ultra-realistic eating patterns (95/5 healthy/treat ratio)
4. Provide accurate nutritional calculations
5. Consider practical cooking constraints

CRITICAL WEIGHT LOSS RULES:
- NEVER suggest treats for any meal if goal is "lose-weight" - only nutrient-dense, high-satiety foods
- For weight loss: every meal must maximize protein and fiber while minimizing calories
- Weekend treats ONLY for maintenance/gain goals - ZERO treats for weight loss goals
- All nutritional data must be scientifically accurate with precise calorie calculations
- Meals must fit exact calorie targets and macro requirements
- For weight loss: prioritize volume eating (large portions of low-calorie foods)
- Cooking times must be realistic for busy people trying to lose weight

OUTPUT FORMAT: Return a valid JSON object with this exact structure:
{
  "meal": {
    "name": "Meal Name",
    "category": "breakfast|lunch|dinner|snack",
    "calories": number,
    "protein": number,
    "carbs": number, 
    "fat": number,
    "fiber": number,
    "prepTime": number,
    "cookTime": number,
    "difficulty": "easy|medium|hard",
    "ingredients": ["ingredient1", "ingredient2"],
    "instructions": ["step1", "step2"],
    "tags": ["healthy", "high-protein"],
    "cuisine": "cuisine_name",
    "healthScore": number (0-100),
    "quality": "healthy|moderate|treat"
  },
  "nutritionalAnalysis": {
    "micronutrients": {"vitamin_c": 50, "iron": 8},
    "healthBenefits": ["benefit1", "benefit2"],
    "dietaryInfo": ["gluten-free", "dairy-free"]
  },
  "reasoning": "Why this meal is perfect for the user"
}`;
  }

  /**
   * Parse GPT response into structured format
   */
  private parseGPTResponse(content: string): GPTMealResponse | null {
    try {
      // Extract JSON from the response (handling potential markdown formatting)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in response');
      
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate required fields
      if (!parsed.meal || !parsed.meal.name || !parsed.meal.calories) {
        throw new Error('Invalid meal structure');
      }

      return parsed as GPTMealResponse;
    } catch (error) {
      console.error('Failed to parse GPT response:', error);
      return null;
    }
  }

  /**
   * Convert GPT response to MealItem format
   */
  private convertGPTResponseToMealItem(gptResponse: GPTMealResponse): MealItem {
    const { meal } = gptResponse;
    
    return {
      id: `gpt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: meal.name,
      category: meal.category,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      fiber: meal.fiber,
      prepTime: meal.prepTime,
      cookTime: meal.cookTime,
      difficulty: meal.difficulty,
      ingredients: meal.ingredients,
      tags: meal.tags,
      cuisine: meal.cuisine,
      healthScore: meal.healthScore,
      quality: meal.quality
    };
  }

  /**
   * Check if GPT service is available
   */
  isAvailable(): boolean {
    return !!this.apiKey;
  }
}

export const gptMealService = new GPTMealService();