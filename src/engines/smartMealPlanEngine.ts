// Smart Meal Plan Engine with GPT Integration
// Combines AI-powered meal generation with nutritional science and user preferences

import { nutritionEngine, UserNutritionProfile, NutritionTargets, MealCalorieDistribution } from './nutritionEngine';
import { MealItem, AdjustedMeal, DailyMealPlan, WeeklyMealPlan, mealPlanEngine } from './mealPlanEngine';
import { gptMealService, GPTMealService } from '../services/gptService';

export interface SmartMealPlanOptions {
  useGPT: boolean;
  fallbackToDatabase: boolean;
  gptMealPercentage: number; // 0-100, percentage of meals to generate with GPT
  prioritizeHealthScore: boolean;
  allowTreatGeneration: boolean;
}

export interface SmartMealContext {
  dayOfWeek: number;
  recentMeals: string[];
  usedCuisines: string[];
  healthFocusDay: boolean;
  specialOccasion?: string;
}

export class SmartMealPlanEngine {
  private gptService: GPTMealService;
  private fallbackEngine: typeof mealPlanEngine;

  constructor() {
    this.gptService = gptMealService;
    this.fallbackEngine = mealPlanEngine;
  }

  /**
   * Generate an intelligent meal plan using GPT + nutrition science
   */
  async generateSmartMealPlan(
    profile: UserNutritionProfile,
    availableMeals: MealItem[],
    options: SmartMealPlanOptions = {
      useGPT: true,
      fallbackToDatabase: true,
      gptMealPercentage: 70,
      prioritizeHealthScore: true,
      allowTreatGeneration: false
    }
  ): Promise<WeeklyMealPlan> {
    try {
      console.log('Smart Meal Plan Engine: Starting generation');
      console.log('Profile:', profile);
      console.log('Available meals count:', availableMeals.length);
      console.log('Options:', options);
    const nutritionTargets = nutritionEngine.calculateNutritionTargets(profile);
    const mealCalorieDistribution = nutritionEngine.distributeDailyCalories(
      nutritionTargets.targetCalories,
      profile.mealTimingPreferences.mealsPerDay
    );

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const dailyPlans: DailyMealPlan[] = [];
    const weekContext = this.initializeWeekContext();

    // Track meal generation sources for transparency
    const generationStats = {
      gptGenerated: 0,
      databaseSelected: 0,
      fallbackUsed: 0
    };

    for (let day = 0; day < 7; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);

      const dayContext: SmartMealContext = {
        dayOfWeek: day,
        recentMeals: weekContext.recentMeals,
        usedCuisines: weekContext.usedCuisines,
        healthFocusDay: this.isHealthFocusDay(day, profile),
        specialOccasion: this.getSpecialOccasion(date)
      };

      const dailyPlan = await this.generateSmartDailyPlan(
        date,
        mealCalorieDistribution,
        nutritionTargets,
        profile,
        availableMeals,
        options,
        dayContext,
        generationStats
      );

      this.updateWeekContext(weekContext, dailyPlan);
      dailyPlans.push(dailyPlan);
    }

    const totalCalories = dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0);
    const overallScore = this.calculateSmartPlanScore(dailyPlans, nutritionTargets);

    return {
      id: `smart-plan-${Date.now()}`,
      name: 'AI-Powered Personalized Meal Plan',
      startDate,
      endDate,
      dailyPlans,
      totalCalories,
      avgDailyCalories: Math.round(totalCalories / 7),
      selectedMealTypes: Object.keys(mealCalorieDistribution),
      nutritionTargets,
      overallScore,
      metadata: {
        generationStats,
        gptEnabled: options.useGPT && this.gptService.isAvailable(),
        healthOptimized: options.prioritizeHealthScore
      }
    } as WeeklyMealPlan & { metadata: any };
    } catch (error) {
      console.error('Smart Meal Plan Engine: Generation failed', error);
      throw error;
    }
  }

  /**
   * Generate a single day's smart meal plan
   */
  private async generateSmartDailyPlan(
    date: Date,
    calorieDistribution: MealCalorieDistribution,
    nutritionTargets: NutritionTargets,
    profile: UserNutritionProfile,
    availableMeals: MealItem[],
    options: SmartMealPlanOptions,
    context: SmartMealContext,
    stats: any
  ): Promise<DailyMealPlan> {
    const meals: { [mealType: string]: AdjustedMeal } = {};
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    // Calculate target macros for the day
    const dailyMacroTargets = {
      protein: nutritionTargets.macroTargets.protein,
      carbs: nutritionTargets.macroTargets.carbs,
      fat: nutritionTargets.macroTargets.fat
    };

    const totalDailyCalories = Object.values(calorieDistribution).reduce((sum, cal) => sum + cal, 0);

    for (const [mealType, targetCalories] of Object.entries(calorieDistribution)) {
      const mealMacroTargets = {
        protein: Math.round((dailyMacroTargets.protein * targetCalories) / totalDailyCalories),
        carbs: Math.round((dailyMacroTargets.carbs * targetCalories) / totalDailyCalories),
        fat: Math.round((dailyMacroTargets.fat * targetCalories) / totalDailyCalories)
      };

      let selectedMeal: MealItem | null = null;

      // Decide whether to use GPT for this meal
      const shouldUseGPT = this.shouldUseGPTForMeal(mealType, options, context);

      if (shouldUseGPT && this.gptService.isAvailable()) {
        // Try GPT generation first
        selectedMeal = await this.generateGPTMeal(
          mealType,
          targetCalories,
          mealMacroTargets,
          profile,
          nutritionTargets,
          context
        );
        
        if (selectedMeal) {
          stats.gptGenerated++;
        }
      }

      // Fallback to database selection if GPT fails or not used
      if (!selectedMeal && options.fallbackToDatabase) {
        selectedMeal = this.selectDatabaseMeal(
          mealType,
          targetCalories,
          mealMacroTargets,
          profile,
          availableMeals,
          context
        );
        
        if (selectedMeal) {
          stats.databaseSelected++;
        }
      }

      // Final fallback to original engine
      if (!selectedMeal) {
        selectedMeal = await this.fallbackMealSelection(
          mealType,
          targetCalories,
          mealMacroTargets,
          profile,
          availableMeals
        );
        
        if (selectedMeal) {
          stats.fallbackUsed++;
        }
      }

      if (selectedMeal) {
        const adjustedMeal = this.adjustMealForTargets(selectedMeal, targetCalories, mealMacroTargets);
        meals[mealType] = adjustedMeal;

        totalCalories += adjustedMeal.calories;
        totalProtein += adjustedMeal.protein;
        totalCarbs += adjustedMeal.carbs;
        totalFat += adjustedMeal.fat;

        // Update context for next meal
        context.recentMeals.push(selectedMeal.name);
        context.usedCuisines.push(selectedMeal.cuisine);
      }
    }

    const nutritionScore = this.calculateDayNutritionScore(
      { calories: totalCalories, protein: totalProtein, carbs: totalCarbs, fat: totalFat },
      nutritionTargets
    );

    return {
      date,
      meals,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      nutritionScore
    };
  }

  /**
   * Generate a meal using GPT
   */
  private async generateGPTMeal(
    mealType: string,
    targetCalories: number,
    targetMacros: { protein: number; carbs: number; fat: number },
    profile: UserNutritionProfile,
    nutritionTargets: NutritionTargets,
    context: SmartMealContext
  ): Promise<MealItem | null> {
    try {
      const gptResponse = await this.gptService.generateSmartMeal({
        userProfile: profile,
        nutritionTargets,
        mealType: mealType as any,
        targetCalories,
        targetMacros,
        preferences: {
          cuisines: profile.cuisinePreferences,
          avoidIngredients: [...profile.allergies, ...profile.dislikedFoods],
          maxCookTime: this.getMaxCookTimeForMeal(mealType, context.dayOfWeek),
          difficulty: this.getPreferredDifficulty(profile, context.dayOfWeek)
        },
        context: {
          dayOfWeek: context.dayOfWeek,
          recentMeals: context.recentMeals.slice(-5), // Last 5 meals
          healthFocus: context.healthFocusDay
        }
      });

      if (gptResponse) {
        return this.convertGPTResponseToMealItem(gptResponse);
      }
    } catch (error) {
      console.error('GPT meal generation failed:', error);
    }

    return null;
  }

  /**
   * Smart database meal selection with enhanced criteria
   */
  private selectDatabaseMeal(
    mealType: string,
    targetCalories: number,
    targetMacros: { protein: number; carbs: number; fat: number },
    profile: UserNutritionProfile,
    availableMeals: MealItem[],
    context: SmartMealContext
  ): MealItem | null {
    // Filter meals by category and ultra-realistic constraints
    const candidateMeals = availableMeals.filter(meal => {
      if (meal.category !== mealType) return false;

      // Apply ultra-realistic 95/5 rule
      if (meal.quality === 'treat') {
        // NO dinner treats ever
        if (mealType === 'dinner') return false;
        
        // Weekend treats only
        const isWeekend = context.dayOfWeek === 5 || context.dayOfWeek === 6;
        if (!isWeekend) return false;
      }

      // Avoid recent meals
      if (context.recentMeals.includes(meal.name)) return false;

      // Cuisine variety
      const cuisineRecentlyUsed = context.usedCuisines.filter(c => c === meal.cuisine).length > 1;
      if (cuisineRecentlyUsed && context.usedCuisines.length > 3) return false;

      // Calorie range check
      const calorieDeviation = Math.abs(meal.calories - targetCalories) / targetCalories;
      if (calorieDeviation > 0.5) return false;

      return this.meetsUserRequirements(meal, profile);
    });

    if (candidateMeals.length === 0) return null;

    // Score and select best meal
    const scoredMeals = candidateMeals.map(meal => ({
      meal,
      score: this.calculateSmartMealScore(meal, targetCalories, targetMacros, profile, context)
    }));

    scoredMeals.sort((a, b) => b.score - a.score);
    
    // Select from top 3 for variety
    const topCandidates = scoredMeals.slice(0, Math.min(3, scoredMeals.length));
    const selectedCandidate = topCandidates[Math.floor(Math.random() * topCandidates.length)];
    
    return selectedCandidate.meal;
  }

  /**
   * Enhanced meal scoring with smart criteria
   */
  private calculateSmartMealScore(
    meal: MealItem,
    targetCalories: number,
    targetMacros: { protein: number; carbs: number; fat: number },
    profile: UserNutritionProfile,
    context: SmartMealContext
  ): number {
    let score = 0;

    // Health score is PRIMARY factor (ultra-realistic focus)
    const healthScore = meal.healthScore || this.calculateImpliedHealthScore(meal);
    score += healthScore * 1.5; // Major weight on health

    // Perfect calorie matching bonus
    const calorieDeviation = Math.abs(meal.calories - targetCalories) / targetCalories;
    if (calorieDeviation < 0.15) score += 60;
    else if (calorieDeviation < 0.3) score += 30;
    else score -= calorieDeviation * 50;

    // Macro matching
    const proteinScore = Math.max(0, 20 - Math.abs(meal.protein - targetMacros.protein));
    const carbScore = Math.max(0, 20 - Math.abs(meal.carbs - targetMacros.carbs));
    const fatScore = Math.max(0, 20 - Math.abs(meal.fat - targetMacros.fat));
    score += (proteinScore + carbScore + fatScore) / 3;

    // Personal preferences
    if (profile.cuisinePreferences.includes(meal.cuisine)) score += 25;
    
    const preferenceMatches = profile.foodPreferences.filter(pref =>
      meal.name.toLowerCase().includes(pref.toLowerCase()) ||
      meal.ingredients.some(ing => ing.toLowerCase().includes(pref.toLowerCase()))
    );
    score += preferenceMatches.length * 10;

    // Goal alignment
    if (profile.primaryGoal === 'lose-weight' && meal.tags.includes('low-calorie')) score += 20;
    if (profile.primaryGoal === 'build-muscle' && meal.tags.includes('high-protein')) score += 20;

    // Contextual bonuses
    if (context.healthFocusDay && meal.quality === 'healthy') score += 30;
    
    // Variety bonus
    if (!context.recentMeals.includes(meal.name)) score += 15;
    if (!context.usedCuisines.includes(meal.cuisine)) score += 10;

    // Practical considerations
    const totalTime = meal.prepTime + meal.cookTime;
    const maxTime = this.getMaxCookTimeForMeal(meal.category, context.dayOfWeek);
    if (totalTime <= maxTime) score += 10;

    return Math.max(0, score);
  }

  /**
   * Helper methods
   */
  private shouldUseGPTForMeal(mealType: string, options: SmartMealPlanOptions, context: SmartMealContext): boolean {
    if (!options.useGPT) return false;
    
    const random = Math.random() * 100;
    let gptChance = options.gptMealPercentage;
    
    // Increase GPT usage for health focus days
    if (context.healthFocusDay) gptChance += 20;
    
    // Increase for dinner (needs more sophisticated healthy options)
    if (mealType === 'dinner') gptChance += 15;
    
    return random < gptChance;
  }

  private isHealthFocusDay(day: number, profile: UserNutritionProfile): boolean {
    // Monday, Wednesday, Friday are health focus days
    // Or if user's primary goal is health-related
    return [0, 2, 4].includes(day) || 
           ['lose-weight', 'improve-health', 'build-muscle'].includes(profile.primaryGoal);
  }

  private getSpecialOccasion(date: Date): string | undefined {
    const day = date.getDay();
    if (day === 5) return 'friday-treat';
    if (day === 6) return 'saturday-treat';
    return undefined;
  }

  private getMaxCookTimeForMeal(mealType: string, dayOfWeek: number): number {
    const isWeekday = dayOfWeek < 5;
    
    switch (mealType) {
      case 'breakfast':
        return isWeekday ? 15 : 30;
      case 'lunch':
        return isWeekday ? 25 : 45;
      case 'dinner':
        return isWeekday ? 45 : 60;
      case 'snack':
        return 10;
      default:
        return 30;
    }
  }

  private getPreferredDifficulty(_profile: UserNutritionProfile, dayOfWeek: number): 'easy' | 'medium' | 'hard' {
    const isWeekday = dayOfWeek < 5;
    
    // Most people prefer easier meals on weekdays
    if (isWeekday) return 'easy';
    
    // Weekend cooking can be more involved
    return Math.random() > 0.7 ? 'medium' : 'easy';
  }

  private convertGPTResponseToMealItem(gptResponse: any): MealItem {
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

  private meetsUserRequirements(meal: MealItem, profile: UserNutritionProfile): boolean {
    // Check dietary restrictions
    if (!this.meetsRestrictions(meal, profile.dietaryRestrictions)) return false;
    
    // Check allergies
    if (this.containsAllergens(meal, profile.allergies)) return false;
    
    // Check disliked foods
    if (this.containsDislikedFoods(meal, profile.dislikedFoods)) return false;
    
    return true;
  }

  private meetsRestrictions(meal: MealItem, restrictions: string[]): boolean {
    return restrictions.every(restriction => {
      switch (restriction) {
        case 'vegetarian':
          return !meal.tags.includes('meat') && 
                 !meal.ingredients.some(ing => ['chicken', 'beef', 'fish', 'pork', 'turkey'].includes(ing.toLowerCase()));
        case 'vegan':
          return meal.tags.includes('vegan');
        case 'gluten-free':
          return meal.tags.includes('gluten-free');
        case 'dairy-free':
          return !meal.ingredients.some(ing => ['milk', 'cheese', 'yogurt', 'butter'].includes(ing.toLowerCase()));
        case 'keto':
          return meal.carbs < 10;
        case 'low-carb':
          return meal.carbs < 20;
        default:
          return true;
      }
    });
  }

  private containsAllergens(meal: MealItem, allergies: string[]): boolean {
    return allergies.some(allergy =>
      meal.ingredients.some(ing => ing.toLowerCase().includes(allergy.toLowerCase())) ||
      meal.name.toLowerCase().includes(allergy.toLowerCase())
    );
  }

  private containsDislikedFoods(meal: MealItem, dislikedFoods: string[]): boolean {
    return dislikedFoods.some(disliked =>
      meal.ingredients.some(ing => ing.toLowerCase().includes(disliked.toLowerCase())) ||
      meal.name.toLowerCase().includes(disliked.toLowerCase())
    );
  }

  private calculateImpliedHealthScore(meal: MealItem): number {
    let score = 50; // Base score
    
    if (meal.quality === 'healthy') score = 85;
    else if (meal.quality === 'moderate') score = 60;
    else if (meal.quality === 'treat') score = 25;
    
    // Adjust based on tags
    const healthyTags = ['healthy', 'nutrient-dense', 'omega-3', 'high-fiber'];
    const unhealthyTags = ['fried', 'processed', 'fast-food'];
    
    score += meal.tags.filter(tag => healthyTags.includes(tag)).length * 10;
    score -= meal.tags.filter(tag => unhealthyTags.includes(tag)).length * 15;
    
    return Math.max(0, Math.min(100, score));
  }

  private adjustMealForTargets(
    meal: MealItem,
    targetCalories: number,
    /* targetMacros: { protein: number; carbs: number; fat: number } */
  ): AdjustedMeal {
    const calorieDeviation = Math.abs(meal.calories - targetCalories) / targetCalories;
    
    if (calorieDeviation <= 0.3) {
      return {
        ...meal,
        scaleFactor: 1,
        adjustedIngredients: meal.ingredients.map(ingredient => ({
          name: ingredient,
          amount: 100,
          unit: 'g'
        }))
      };
    }
    
    const scaleFactor = Math.max(0.7, Math.min(1.4, targetCalories / meal.calories));
    
    return {
      ...meal,
      calories: Math.round(meal.calories * scaleFactor),
      protein: Math.round(meal.protein * scaleFactor),
      carbs: Math.round(meal.carbs * scaleFactor),
      fat: Math.round(meal.fat * scaleFactor),
      scaleFactor,
      adjustedIngredients: meal.ingredients.map(ingredient => ({
        name: ingredient,
        amount: Math.round(100 * scaleFactor),
        unit: 'g'
      }))
    };
  }

  private initializeWeekContext() {
    return {
      recentMeals: [] as string[],
      usedCuisines: [] as string[]
    };
  }

  private updateWeekContext(weekContext: any, dailyPlan: DailyMealPlan) {
    Object.values(dailyPlan.meals).forEach(meal => {
      weekContext.recentMeals.push(meal.name);
      weekContext.usedCuisines.push(meal.cuisine);
    });
  }

  private async fallbackMealSelection(
    mealType: string,
    targetCalories: number,
    targetMacros: { protein: number; carbs: number; fat: number },
    profile: UserNutritionProfile,
    availableMeals: MealItem[]
  ): Promise<MealItem | null> {
    // Use original engine as final fallback
    const criteria = {
      targetCalories,
      targetMacros,
      preferences: profile,
      usedMeals: new Set<string>(),
      recentMeals: new Map<string, number>(),
      mealFamilies: new Map<string, Set<string>>(),
      day: 0,
      treatMealsUsed: 0,
      maxTreatMeals: 1,
      dailyTreatCount: 0,
      maxTreatsPerDay: 1,
      maxTreatsPerWeek: 2
    };

    return (this.fallbackEngine as any).selectOptimalMeal?.(criteria, availableMeals, mealType) || null;
  }

  private calculateDayNutritionScore(
    actual: { calories: number; protein: number; carbs: number; fat: number },
    targets: NutritionTargets
  ): number {
    const validation = nutritionEngine.validateNutritionTargets(actual, targets);
    return validation.score;
  }

  private calculateSmartPlanScore(dailyPlans: DailyMealPlan[], /* targets: NutritionTargets */): number {
    const avgScore = dailyPlans.reduce((sum, day) => sum + day.nutritionScore, 0) / dailyPlans.length;
    
    // Bonus for variety and health consistency
    const varietyBonus = this.calculateVarietyScore(dailyPlans);
    const healthConsistencyBonus = this.calculateHealthConsistencyScore(dailyPlans);
    
    return Math.round(avgScore + varietyBonus + healthConsistencyBonus);
  }

  private calculateVarietyScore(dailyPlans: DailyMealPlan[]): number {
    const allMeals = dailyPlans.flatMap(day => Object.values(day.meals));
    const uniqueMeals = new Set(allMeals.map(meal => meal.name));
    const uniqueCuisines = new Set(allMeals.map(meal => meal.cuisine));
    
    const varietyRatio = uniqueMeals.size / allMeals.length;
    const cuisineVariety = uniqueCuisines.size;
    
    return Math.min(10, varietyRatio * 20 + cuisineVariety);
  }

  private calculateHealthConsistencyScore(dailyPlans: DailyMealPlan[]): number {
    const allMeals = dailyPlans.flatMap(day => Object.values(day.meals));
    const healthyMeals = allMeals.filter(meal => meal.quality === 'healthy' || (meal.healthScore || 0) >= 80);
    const healthRatio = healthyMeals.length / allMeals.length;
    
    // Bonus for maintaining 95/5 healthy ratio or better
    if (healthRatio >= 0.95) return 15;
    if (healthRatio >= 0.90) return 10;
    if (healthRatio >= 0.80) return 5;
    
    return 0;
  }
}

export const smartMealPlanEngine = new SmartMealPlanEngine();