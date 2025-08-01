// Smart Meal Plan Engine
// Creates personalized meal plans optimized for user preferences, nutrition targets, and practical constraints

import { nutritionEngine, NutritionTargets, UserNutritionProfile, MealCalorieDistribution } from './nutritionEngine';

export interface MealItem {
  id: string;
  name: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: string[];
  tags: string[];
  cuisine: string;
  cost?: number;
  season?: string[];
  healthScore?: number;
  quality?: 'healthy' | 'moderate' | 'treat';
}

export interface AdjustedMeal extends MealItem {
  scaleFactor: number;
  adjustedIngredients: Array<{
    name: string;
    amount: number;
    unit: string;
  }>;
}

export interface DailyMealPlan {
  date: Date;
  meals: { [mealType: string]: AdjustedMeal };
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  nutritionScore: number;
}

export interface WeeklyMealPlan {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  dailyPlans: DailyMealPlan[];
  totalCalories: number;
  avgDailyCalories: number;
  selectedMealTypes: string[];
  nutritionTargets: NutritionTargets;
  overallScore: number;
}

export interface MealSelectionCriteria {
  targetCalories: number;
  targetMacros: { protein: number; carbs: number; fat: number };
  preferences: UserNutritionProfile;
  usedMeals: Set<string>;
  recentMeals: Map<string, number>;
  mealFamilies: Map<string, Set<string>>;
  day: number;
  treatMealsUsed: number;
  maxTreatMeals: number;
  dailyTreatCount: number;
  maxTreatsPerDay: number;
  maxTreatsPerWeek: number;
}

export class MealPlanEngine {
  
  /**
   * Generate a complete personalized meal plan
   */
  async generateMealPlan(profile: UserNutritionProfile, availableMeals: MealItem[]): Promise<WeeklyMealPlan> {
    const nutritionTargets = nutritionEngine.calculateNutritionTargets(profile);
    const mealCalorieDistribution = nutritionEngine.distributeDailyCalories(
      nutritionTargets.targetCalories, 
      profile.mealTimingPreferences.mealsPerDay
    );

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const dailyPlans: DailyMealPlan[] = [];

    // Track variety across the week
    const usedMeals = new Set<string>();
    const recentMeals = new Map<string, number>();
    const mealFamilies = new Map<string, Set<string>>();
    
    // Track health balance for 95/5 rule (ultra realistic)
    let treatMealsUsed = 0;
    let dailyTreatCount = 0;
    const maxTreatMeals = Math.ceil((7 * profile.mealTimingPreferences.mealsPerDay) * 0.05); // 5% treats max (ultra strict)
    const maxTreatsPerDay = 1; // Maximum 1 treat per day
    const maxTreatsPerWeek = 2; // Maximum 2 treats per week total

    for (let day = 0; day < 7; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + day);
      
      // Reset daily treat count for each new day
      dailyTreatCount = 0;

      const dailyPlan = await this.generateDailyPlan(
        date,
        mealCalorieDistribution,
        nutritionTargets,
        profile,
        availableMeals,
        { usedMeals, recentMeals, mealFamilies, day, treatMealsUsed, maxTreatMeals, dailyTreatCount, maxTreatsPerDay, maxTreatsPerWeek }
      );
      
      // Update treat meal counts
      Object.values(dailyPlan.meals).forEach(meal => {
        if (meal.quality === 'treat') {
          treatMealsUsed++;
          dailyTreatCount++;
        }
      });

      dailyPlans.push(dailyPlan);
    }

    const totalCalories = dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0);
    const overallScore = this.calculatePlanScore(dailyPlans, nutritionTargets);

    return {
      id: `plan-${Date.now()}`,
      name: 'My Personalized Meal Plan',
      startDate,
      endDate,
      dailyPlans,
      totalCalories,
      avgDailyCalories: Math.round(totalCalories / 7),
      selectedMealTypes: Object.keys(mealCalorieDistribution),
      nutritionTargets,
      overallScore
    };
  }

  /**
   * Generate a single day's meal plan
   */
  private async generateDailyPlan(
    date: Date,
    calorieDistribution: MealCalorieDistribution,
    nutritionTargets: NutritionTargets,
    profile: UserNutritionProfile,
    availableMeals: MealItem[],
    varietyTracking: { usedMeals: Set<string>; recentMeals: Map<string, number>; mealFamilies: Map<string, Set<string>>; day: number; treatMealsUsed: number; maxTreatMeals: number; dailyTreatCount: number; maxTreatsPerDay: number; maxTreatsPerWeek: number }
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

    // Distribute macros across meals proportionally to calories
    const totalDailyCalories = Object.values(calorieDistribution).reduce((sum, cal) => sum + cal, 0);

    for (const [mealType, targetCalories] of Object.entries(calorieDistribution)) {
      const mealMacroTargets = {
        protein: Math.round((dailyMacroTargets.protein * targetCalories) / totalDailyCalories),
        carbs: Math.round((dailyMacroTargets.carbs * targetCalories) / totalDailyCalories),
        fat: Math.round((dailyMacroTargets.fat * targetCalories) / totalDailyCalories)
      };

      const selectedMeal = this.selectOptimalMeal({
        targetCalories,
        targetMacros: mealMacroTargets,
        preferences: profile,
        ...varietyTracking
      }, availableMeals, mealType);

      if (selectedMeal) {
        const adjustedMeal = this.adjustMealForTargets(selectedMeal, targetCalories, mealMacroTargets);
        meals[mealType] = adjustedMeal;

        totalCalories += adjustedMeal.calories;
        totalProtein += adjustedMeal.protein;
        totalCarbs += adjustedMeal.carbs;
        totalFat += adjustedMeal.fat;

        // Update variety tracking
        this.updateVarietyTracking(selectedMeal, varietyTracking);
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
   * Select the optimal meal based on multiple criteria
   */
  private selectOptimalMeal(
    criteria: MealSelectionCriteria,
    availableMeals: MealItem[],
    mealType: string
  ): MealItem | null {
    // Filter meals by category and constraints
    const candidateMeals = this.filterMealsByConstraints(availableMeals, mealType, criteria);
    
    if (candidateMeals.length === 0) return null;

    // Score each meal
    const scoredMeals = candidateMeals.map(meal => ({
      meal,
      score: this.calculateMealScore(meal, criteria)
    }));

    // Sort by score and select from top candidates
    scoredMeals.sort((a, b) => b.score - a.score);
    
    // Select from top 3 candidates to maintain some variety while optimizing
    const topCandidates = scoredMeals.slice(0, Math.min(3, scoredMeals.length));
    const selectedCandidate = topCandidates[Math.floor(Math.random() * topCandidates.length)];
    
    return selectedCandidate.meal;
  }

  /**
   * Filter meals based on constraints and preferences
   */
  private filterMealsByConstraints(
    meals: MealItem[],
    mealType: string,
    criteria: MealSelectionCriteria
  ): MealItem[] {
    return meals.filter(meal => {
      // Must match meal category
      if (meal.category !== mealType) return false;

      // Check dietary restrictions
      if (!this.meetsRestrictions(meal, criteria.preferences.dietaryRestrictions)) return false;

      // Check allergies
      if (this.containsAllergens(meal, criteria.preferences.allergies)) return false;

      // Check strongly disliked foods
      if (this.containsDislikedFoods(meal, criteria.preferences.dislikedFoods)) return false;

      // Avoid recent exact repeats
      if (criteria.usedMeals.has(meal.id)) return false;

      // Avoid same meal family if used recently
      const mealFamily = this.getMealFamily(meal.name);
      const familySet = criteria.mealFamilies.get(mealFamily);
      if (familySet) {
        const recentFamilyUse = Array.from(familySet).some(mealId => {
          const lastUsed = criteria.recentMeals.get(mealId) || -999;
          return criteria.day - lastUsed < 3;
        });
        if (recentFamilyUse) return false;
      }

      // Calorie range check - prefer meals naturally close to target
      const calorieDeviation = Math.abs(meal.calories - criteria.targetCalories) / criteria.targetCalories;
      if (calorieDeviation > 0.6) return false; // Slightly more flexible range

      // Apply 95/5 rule with ULTRA-STRICT limits: special occasion treats only
      if (meal.quality === 'treat') {
        // ABSOLUTE RULE: NO treats for dinner EVER
        if (meal.category === 'dinner') {
          return false;
        }
        
        // Special occasion rule: treats only on Friday/Saturday
        const dayOfWeek = criteria.day % 7; // 0=Sunday, 1=Monday, etc.
        const isFridayOrSaturday = dayOfWeek === 5 || dayOfWeek === 6;
        
        // Breakfast treats only on weekends
        if (meal.category === 'breakfast' && !isFridayOrSaturday) {
          return false;
        }
        
        // Hard limit: no more than 1 treat per day
        if (criteria.dailyTreatCount >= criteria.maxTreatsPerDay) {
          return false;
        }
        
        // Ultra-strict weekly limit: maximum 2 treats per week
        if (criteria.treatMealsUsed >= criteria.maxTreatsPerWeek) {
          return false;
        }
        
        // Hard limit: no more than 5% treats per week
        if (criteria.treatMealsUsed >= criteria.maxTreatMeals) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Calculate comprehensive meal score
   */
  private calculateMealScore(meal: MealItem, criteria: MealSelectionCriteria): number {
    let score = 0;

    // Health score is now the PRIMARY factor (highest weight)
    const healthScore = this.calculateHealthScore(meal, criteria);
    score += healthScore;

    // Calorie matching - heavily favor naturally appropriate calorie meals
    const calorieDistance = Math.abs(meal.calories - criteria.targetCalories);
    const calorieDeviation = calorieDistance / criteria.targetCalories;
    
    // Massive bonus for meals naturally close to target (within 20%)
    if (calorieDeviation < 0.2) {
      score += 50;
    } else if (calorieDeviation < 0.4) {
      score += 25;
    } else {
      // Penalty for meals that require significant scaling
      score -= calorieDistance / 20;
    }

    // Macro matching (reduced weight)
    const proteinDistance = Math.abs(meal.protein - criteria.targetMacros.protein);
    const carbDistance = Math.abs(meal.carbs - criteria.targetMacros.carbs);
    const fatDistance = Math.abs(meal.fat - criteria.targetMacros.fat);
    
    const macroScore = Math.max(0, 20 - ((proteinDistance + carbDistance + fatDistance) / 4));
    score += macroScore;

    // Preference matching
    const preferenceScore = this.calculatePreferenceScore(meal, criteria.preferences);
    score += preferenceScore;

    // Variety bonus
    const varietyScore = this.calculateVarietyScore(meal, criteria);
    score += varietyScore;

    // Practical considerations
    const practicalScore = this.calculatePracticalScore(meal, criteria.preferences);
    score += practicalScore;

    return score;
  }

  /**
   * Calculate health score (primary scoring factor)
   */
  private calculateHealthScore(meal: MealItem, criteria: MealSelectionCriteria): number {
    let score = 0;
    
    // Use healthScore from database if available
    if (meal.healthScore) {
      score += meal.healthScore * 1.2; // Scale to 0-120 points (MUCH higher weight)
    } else {
      // Fallback scoring based on quality and tags
      if (meal.quality === 'healthy') {
        score += 100; // Massive boost for healthy meals
      } else if (meal.quality === 'moderate') {
        score += 50;
      } else if (meal.quality === 'treat') {
        // Treat meals get EXTREMELY low health scores for ultra-realism
        score += 1; // Almost zero base score
        
        // Tiny allowance only for special occasions
        const dayOfWeek = criteria.day % 7;
        const isFridayOrSaturday = dayOfWeek === 5 || dayOfWeek === 6;
        
        if (criteria.dailyTreatCount < criteria.maxTreatsPerDay && 
            criteria.treatMealsUsed < criteria.maxTreatsPerWeek &&
            isFridayOrSaturday) {
          score += 5; // Minimal bonus for weekend treats
        } else {
          score -= 100; // Massive penalty for inappropriate treats
        }
        
        // ABSOLUTE PENALTY for dinner treats
        if (meal.category === 'dinner') {
          score -= 200; // Make it impossible
        }
      }
      
      // Tag-based health bonuses (increased)
      const healthyTags = ['healthy', 'nutrient-dense', 'omega-3', 'high-fiber', 'antioxidant-rich', 'probiotic', 'lean-protein'];
      const matchingHealthyTags = meal.tags.filter(tag => healthyTags.includes(tag));
      score += matchingHealthyTags.length * 12; // Increased from 8
      
      // Much harsher penalty for unhealthy tags
      const unhealthyTags = ['cheat-meal', 'fast-food', 'fried', 'processed', 'comfort-food'];
      const matchingUnhealthyTags = meal.tags.filter(tag => unhealthyTags.includes(tag));
      score -= matchingUnhealthyTags.length * 30; // Doubled penalty
    }
    
    // Add meal timing intelligence
    score += this.calculateMealTimingScore(meal, criteria);
    
    return Math.max(0, score);
  }

  /**
   * Add meal timing intelligence for realistic eating patterns
   */
  private calculateMealTimingScore(meal: MealItem, criteria: MealSelectionCriteria): number {
    let timingScore = 0;
    const mealType = meal.category;
    
    // Breakfast timing rules
    if (mealType === 'breakfast') {
      // Lighter, healthier breakfasts are preferred
      if (meal.calories < 400) timingScore += 15;
      if (meal.tags.includes('high-protein') || meal.tags.includes('high-fiber')) timingScore += 10;
      // Penalty for heavy breakfast treats except weekends
      if (meal.quality === 'treat' && criteria.day % 7 < 5) timingScore -= 20; // Weekday penalty
    }
    
    // Lunch timing rules  
    if (mealType === 'lunch') {
      // Balanced, moderate calorie lunches
      if (meal.calories >= 350 && meal.calories <= 500) timingScore += 10;
      if (meal.tags.includes('portable') || meal.tags.includes('no-cook')) timingScore += 5;
    }
    
    // Dinner timing rules - ULTRA-STRICT for realism
    if (mealType === 'dinner') {
      // Healthy, home-cooked style dinners only
      if (meal.calories >= 400 && meal.calories <= 650) timingScore += 15;
      if (meal.tags.includes('high-protein')) timingScore += 20;
      if (meal.tags.includes('healthy') || meal.tags.includes('lean-protein')) timingScore += 25;
      
      // MASSIVE penalty for any treats at dinner - make it impossible
      if (meal.quality === 'treat') timingScore -= 100;
      
      // Bonus for home-cooked style meals
      if (meal.tags.includes('mediterranean') || meal.tags.includes('omega-3') || 
          meal.tags.includes('nutrient-dense')) timingScore += 15;
    }
    
    // Snack timing rules
    if (mealType === 'snack') {
      // Light, healthy snacks only
      if (meal.calories < 250) timingScore += 15;
      if (meal.quality === 'treat') timingScore -= 30; // Almost no treat snacks
    }
    
    return timingScore;
  }

  /**
   * Calculate preference matching score
   */
  private calculatePreferenceScore(meal: MealItem, preferences: UserNutritionProfile): number {
    let score = 0;

    // Cuisine preferences
    if (preferences.cuisinePreferences.includes(meal.cuisine)) {
      score += 15;
    }

    // Food preferences (check ingredients and meal name)
    const preferenceMatches = preferences.foodPreferences.filter(pref =>
      meal.name.toLowerCase().includes(pref.toLowerCase()) ||
      meal.ingredients.some(ing => ing.toLowerCase().includes(pref.toLowerCase())) ||
      meal.tags.includes(pref.toLowerCase())
    );
    score += preferenceMatches.length * 8;

    // Goal-specific tag bonuses
    if (preferences.primaryGoal === 'lose-weight' && 
        (meal.tags.includes('low-calorie') || meal.tags.includes('high-protein'))) {
      score += 10;
    }
    
    if (preferences.primaryGoal === 'build-muscle' && 
        (meal.tags.includes('high-protein') || meal.tags.includes('post-workout'))) {
      score += 10;
    }

    return score;
  }

  /**
   * Calculate variety bonus score
   */
  private calculateVarietyScore(meal: MealItem, criteria: MealSelectionCriteria): number {
    let score = 0;

    // Bonus for unused meals
    const lastUsed = criteria.recentMeals.get(meal.id) || -999;
    if (criteria.day - lastUsed > 7) score += 20;
    else if (criteria.day - lastUsed > 3) score += 10;
    else if (criteria.day - lastUsed > 1) score += 5;

    // Cuisine diversity
    const cuisineLastUsed = criteria.recentMeals.get(`cuisine-${meal.cuisine}`) || -999;
    if (criteria.day - cuisineLastUsed > 2) score += 8;

    // Meal family diversity
    const mealFamily = this.getMealFamily(meal.name);
    const familySet = criteria.mealFamilies.get(mealFamily) || new Set();
    score += Math.max(0, 10 - familySet.size * 3);

    return score;
  }

  /**
   * Calculate practical considerations score
   */
  private calculatePracticalScore(meal: MealItem, preferences: UserNutritionProfile): number {
    let score = 0;

    // Cooking time preferences (assume users prefer shorter times on weekdays)
    const totalTime = meal.prepTime + meal.cookTime;
    if (totalTime <= 30) score += 5;
    else if (totalTime > 60) score -= 5;

    // Consider user activity level for meal complexity
    if (preferences.activityLevel === 'sedentary' && meal.difficulty === 'easy') score += 3;
    else if (preferences.activityLevel === 'very_active' && meal.difficulty === 'hard') score += 2;

    // Difficulty preferences (most users prefer easier meals)
    switch (meal.difficulty) {
      case 'easy': score += 8; break;
      case 'medium': score += 3; break;
      case 'hard': score -= 2; break;
    }

    return score;
  }

  /**
   * Use original meal data with minimal adjustment (ultra-realistic)
   */
  private adjustMealForTargets(
    meal: MealItem,
    targetCalories: number,
    /* targetMacros: { protein: number; carbs: number; fat: number } */
  ): AdjustedMeal {
    // Calculate how far off we are from target
    const calorieDeviation = Math.abs(meal.calories - targetCalories) / targetCalories;
    
    // If the meal is within 40% of target, use it as-is (realistic portions)
    if (calorieDeviation <= 0.4) {
      return {
        ...meal,
        scaleFactor: 1,
        adjustedIngredients: meal.ingredients.map(ingredient => ({
          name: ingredient,
          amount: 100, // Standard 100g serving
          unit: 'g'
        }))
      };
    }
    
    // For meals that need adjustment, use very conservative scaling
    const rawScaleFactor = targetCalories / meal.calories;
    const scaleFactor = Math.max(0.8, Math.min(1.3, rawScaleFactor)); // Much tighter range
    
    // Apply minimal scaling to keep meals realistic
    const adjustedMeal: AdjustedMeal = {
      ...meal,
      calories: Math.round(meal.calories * scaleFactor),
      protein: Math.round(meal.protein * scaleFactor),
      carbs: Math.round(meal.carbs * scaleFactor),
      fat: Math.round(meal.fat * scaleFactor),
      scaleFactor,
      adjustedIngredients: meal.ingredients.map(ingredient => ({
        name: ingredient,
        amount: Math.round(100 * scaleFactor), // Realistic ingredient scaling
        unit: 'g'
      }))
    };

    return adjustedMeal;
  }

  /**
   * Helper methods
   */
  private getMealFamily(mealName: string): string {
    const name = mealName.toLowerCase();
    if (name.includes('pizza')) return 'pizza';
    if (name.includes('pancake')) return 'pancake';
    if (name.includes('burger')) return 'burger';
    if (name.includes('taco')) return 'taco';
    if (name.includes('pasta') || name.includes('noodle')) return 'pasta';
    if (name.includes('salad')) return 'salad';
    if (name.includes('sandwich') || name.includes('wrap')) return 'sandwich';
    if (name.includes('soup')) return 'soup';
    if (name.includes('curry')) return 'curry';
    return mealName;
  }

  private meetsRestrictions(meal: MealItem, restrictions: string[]): boolean {
    return restrictions.every(restriction => {
      if (restriction === 'none') return true;
      if (restriction === 'vegetarian') {
        return !meal.tags.includes('meat') && 
               !meal.ingredients.some(ing => ['chicken', 'beef', 'fish', 'pork', 'turkey'].includes(ing.toLowerCase()));
      }
      if (restriction === 'vegan') return meal.tags.includes('vegan');
      if (restriction === 'gluten-free') return meal.tags.includes('gluten-free');
      if (restriction === 'dairy-free') {
        return !meal.ingredients.some(ing => ['milk', 'cheese', 'yogurt', 'butter'].includes(ing.toLowerCase()));
      }
      if (restriction === 'keto') return meal.carbs < 10;
      if (restriction === 'low-carb') return meal.carbs < 20;
      return true;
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

  private updateVarietyTracking(
    meal: MealItem,
    tracking: { usedMeals: Set<string>; recentMeals: Map<string, number>; mealFamilies: Map<string, Set<string>>; day: number }
  ): void {
    tracking.usedMeals.add(meal.id);
    tracking.recentMeals.set(meal.id, tracking.day);
    tracking.recentMeals.set(`cuisine-${meal.cuisine}`, tracking.day);

    const mealFamily = this.getMealFamily(meal.name);
    if (!tracking.mealFamilies.has(mealFamily)) {
      tracking.mealFamilies.set(mealFamily, new Set());
    }
    tracking.mealFamilies.get(mealFamily)!.add(meal.id);
  }

  private calculateDayNutritionScore(
    actual: { calories: number; protein: number; carbs: number; fat: number },
    targets: NutritionTargets
  ): number {
    const validation = nutritionEngine.validateNutritionTargets(actual, targets);
    return validation.score;
  }

  private calculatePlanScore(dailyPlans: DailyMealPlan[], /* targets: NutritionTargets */): number {
    const avgScore = dailyPlans.reduce((sum, day) => sum + day.nutritionScore, 0) / dailyPlans.length;
    return Math.round(avgScore);
  }
}

export const mealPlanEngine = new MealPlanEngine();