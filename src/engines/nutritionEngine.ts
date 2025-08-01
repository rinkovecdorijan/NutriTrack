// Smart Nutrition Calculation Engine
// Provides precise calorie and macro calculations based on user profile and goals

export interface UserNutritionProfile {
  // Basic Stats
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  
  // Goals & Targets
  primaryGoal: 'lose-weight' | 'maintain' | 'gain-weight' | 'build-muscle';
  targetWeight?: number;
  weeklyWeightChangeGoal?: number; // -2 to +2 lbs per week
  
  // Preferences & Restrictions
  dietaryRestrictions: string[];
  foodPreferences: string[];
  dislikedFoods: string[];
  allergies: string[];
  cuisinePreferences: string[];
  mealTimingPreferences: {
    mealsPerDay: number;
    preferredMealTimes: string[];
    intermittentFasting?: { startHour: number; endHour: number };
  };
}

export interface NutritionTargets {
  baseMetabolicRate: number;
  totalDailyEnergyExpenditure: number;
  targetCalories: number;
  macroTargets: {
    protein: number; // grams
    carbs: number;   // grams  
    fat: number;     // grams
    fiber: number;   // grams
  };
  macroPercentages: {
    protein: number; // percentage
    carbs: number;   // percentage
    fat: number;     // percentage
  };
}

export interface MealCalorieDistribution {
  [mealType: string]: number;
}

export class NutritionEngine {
  
  /**
   * Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation
   * Most accurate for general population
   */
  calculateBMR(profile: UserNutritionProfile): number {
    const { weight, height, age, gender } = profile;
    
    // Mifflin-St Jeor Equation
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    
    if (gender === 'male') {
      bmr += 5;
    } else if (gender === 'female') {
      bmr -= 161;
    } else {
      // Use average for other genders
      bmr -= 78;
    }
    
    return Math.round(bmr);
  }

  /**
   * Calculate Total Daily Energy Expenditure
   * BMR * Activity multiplier
   */
  calculateTDEE(bmr: number, activityLevel: string): number {
    const activityMultipliers = {
      'sedentary': 1.2,      // Little/no exercise
      'light': 1.375,        // Light exercise 1-3 days/week
      'moderate': 1.55,      // Moderate exercise 3-5 days/week  
      'active': 1.725,       // Hard exercise 6-7 days/week
      'very-active': 1.9     // Very hard exercise, physical job
    };
    
    const multiplier = activityMultipliers[activityLevel as keyof typeof activityMultipliers] || 1.55;
    return Math.round(bmr * multiplier);
  }

  /**
   * Calculate target calories based on goals
   */
  calculateTargetCalories(tdee: number, goal: string, weeklyChangeGoal?: number): number {
    const caloriesPerPound = 3500; // Approximately 3500 calories = 1 pound
    
    switch (goal) {
      case 'lose-weight': {
        const weeklyDeficit = (weeklyChangeGoal || 1) * caloriesPerPound;
        const dailyDeficit = weeklyDeficit / 7;
        return Math.max(1200, Math.round(tdee - dailyDeficit)); // Don't go below 1200 calories
      }
        
      case 'gain-weight': {
        const weeklySurplus = (weeklyChangeGoal || 1) * caloriesPerPound;
        const dailySurplus = weeklySurplus / 7;
        return Math.round(tdee + dailySurplus);
      }
        
      case 'build-muscle':
        return Math.round(tdee + 200); // Slight surplus for muscle building
        
      case 'maintain':
      default:
        return tdee;
    }
  }

  /**
   * Calculate optimal macro distribution based on goals
   */
  calculateMacroTargets(targetCalories: number, goal: string, /* weight: number */): NutritionTargets['macroTargets'] {
    const goalMacros = {
      'lose-weight': { protein: 0.35, carbs: 0.30, fat: 0.35 },
      'build-muscle': { protein: 0.30, carbs: 0.45, fat: 0.25 },
      'gain-weight': { protein: 0.25, carbs: 0.50, fat: 0.25 },
      'maintain': { protein: 0.25, carbs: 0.45, fat: 0.30 }
    };
    
    const macroRatios = goalMacros[goal as keyof typeof goalMacros] || goalMacros.maintain;
    
    // Calculate grams from calories (protein: 4 cal/g, carbs: 4 cal/g, fat: 9 cal/g)
    const proteinCalories = targetCalories * macroRatios.protein;
    const carbCalories = targetCalories * macroRatios.carbs;
    const fatCalories = targetCalories * macroRatios.fat;
    
    const protein = Math.round(proteinCalories / 4);
    const carbs = Math.round(carbCalories / 4);
    const fat = Math.round(fatCalories / 9);
    
    // Fiber target: 14g per 1000 calories (FDA recommendation)
    const fiber = Math.round((targetCalories / 1000) * 14);
    
    return { protein, carbs, fat, fiber };
  }

  /**
   * Distribute daily calories across meals
   */
  distributeDailyCalories(totalCalories: number, mealsPerDay: number, /* preferences?: any */): MealCalorieDistribution {
    const standardDistributions = {
      2: { breakfast: 0.4, dinner: 0.6 },
      3: { breakfast: 0.25, lunch: 0.35, dinner: 0.4 },
      4: { breakfast: 0.2, lunch: 0.3, snack: 0.15, dinner: 0.35 },
      5: { breakfast: 0.2, 'morning-snack': 0.1, lunch: 0.3, 'afternoon-snack': 0.1, dinner: 0.3 }
    };
    
    const distribution = standardDistributions[mealsPerDay as keyof typeof standardDistributions] || standardDistributions[3];
    
    // Convert percentages to actual calories
    const mealCalories: MealCalorieDistribution = {};
    Object.entries(distribution).forEach(([meal, percentage]) => {
      mealCalories[meal] = Math.round(totalCalories * percentage);
    });
    
    return mealCalories;
  }

  /**
   * Complete nutrition profile calculation
   */
  calculateNutritionTargets(profile: UserNutritionProfile): NutritionTargets {
    const bmr = this.calculateBMR(profile);
    const tdee = this.calculateTDEE(bmr, profile.activityLevel);
    const targetCalories = this.calculateTargetCalories(tdee, profile.primaryGoal, profile.weeklyWeightChangeGoal);
    const macroTargets = this.calculateMacroTargets(targetCalories, profile.primaryGoal, profile.weight);
    
    // Calculate macro percentages for display/validation
    const macroPercentages = {
      protein: Math.round((macroTargets.protein * 4 / targetCalories) * 100),
      carbs: Math.round((macroTargets.carbs * 4 / targetCalories) * 100),
      fat: Math.round((macroTargets.fat * 9 / targetCalories) * 100)
    };
    
    return {
      baseMetabolicRate: bmr,
      totalDailyEnergyExpenditure: tdee,
      targetCalories,
      macroTargets,
      macroPercentages
    };
  }

  /**
   * Adjust targets for specific days (workout days, rest days, etc.)
   */
  adjustTargetsForActivity(baseTargets: NutritionTargets, activityAdjustment: number): NutritionTargets {
    const adjustedCalories = Math.round(baseTargets.targetCalories * (1 + activityAdjustment));
    const adjustedMacros = this.calculateMacroTargets(adjustedCalories, 'maintain', 70); // Use maintain ratios for adjustments
    
    return {
      ...baseTargets,
      targetCalories: adjustedCalories,
      macroTargets: adjustedMacros
    };
  }

  /**
   * Validate if a meal plan meets nutritional targets
   */
  validateNutritionTargets(actualNutrition: any, targets: NutritionTargets): {
    isValid: boolean;
    deviations: any;
    score: number;
  } {
    const calorieDeviation = Math.abs(actualNutrition.calories - targets.targetCalories) / targets.targetCalories;
    const proteinDeviation = Math.abs(actualNutrition.protein - targets.macroTargets.protein) / targets.macroTargets.protein;
    const carbDeviation = Math.abs(actualNutrition.carbs - targets.macroTargets.carbs) / targets.macroTargets.carbs;
    const fatDeviation = Math.abs(actualNutrition.fat - targets.macroTargets.fat) / targets.macroTargets.fat;
    
    const averageDeviation = (calorieDeviation + proteinDeviation + carbDeviation + fatDeviation) / 4;
    const score = Math.max(0, 100 - (averageDeviation * 100));
    
    return {
      isValid: score >= 85, // 85% accuracy threshold
      deviations: {
        calories: calorieDeviation,
        protein: proteinDeviation,
        carbs: carbDeviation,
        fat: fatDeviation
      },
      score: Math.round(score)
    };
  }
}

export const nutritionEngine = new NutritionEngine();