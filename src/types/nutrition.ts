// Nutrition Type Definitions - NutriTrack

export interface UserProfile {
  id: string;
  user_id: string;
  
  // Basic Info
  age: number;
  gender: 'male' | 'female' | 'other';
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  
  // Body Stats (stored in metric)
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  
  // Goals
  primary_goal: 'lose_weight' | 'build_muscle' | 'stay_healthy' | 'athletic_performance';
  dietary_restrictions: string[];
  
  // Calculated Nutrition Targets
  daily_calories: number;
  daily_protein_g: number;
  daily_carbs_g: number;
  daily_fat_g: number;
  
  // Metadata
  created_at: Date;
  updated_at: Date;
}

export interface Food {
  id: string;
  name: string;
  category: 'protein' | 'carbs' | 'fats' | 'vegetables' | 'fruits' | 'dairy' | 'grains' | 'legumes' | 'nuts_seeds' | 'beverages';
  
  // Nutrition per 100g
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g: number;
  sugar_per_100g: number;
  sodium_mg_per_100g: number;
  
  // Metadata
  is_public: boolean;
  created_by?: string;
  created_at: Date;
}

export interface MealItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  image_url?: string;
  ingredients?: FoodIngredient[];
}

export interface FoodIngredient {
  food_id: string;
  food_name: string;
  quantity_grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyMeals {
  breakfast: MealItem;
  lunch: MealItem;
  dinner: MealItem;
  snack?: MealItem;
}

export interface WeeklyMealPlan {
  id: string;
  user_id: string;
  week_start_date: Date;
  is_active: boolean;
  
  // 7 days of meals
  meals: {
    monday: DailyMeals;
    tuesday: DailyMeals;
    wednesday: DailyMeals;
    thursday: DailyMeals;
    friday: DailyMeals;
    saturday: DailyMeals;
    sunday: DailyMeals;
  };
  
  // Nutritional Summary
  avg_daily_calories: number;
  avg_daily_protein: number;
  avg_daily_carbs: number;
  avg_daily_fat: number;
  
  // Metadata
  generated_at: Date;
  modified_at: Date;
}

export interface DailyLog {
  id: string;
  user_id: string;
  log_date: Date;
  
  // Planned vs Actual
  planned_meals: DailyMeals;
  completed_meals: Partial<DailyMeals>;
  
  // Daily Totals
  planned_calories: number;
  actual_calories: number;
  planned_protein: number;
  actual_protein: number;
  planned_carbs: number;
  actual_carbs: number;
  planned_fat: number;
  actual_fat: number;
  
  // Progress Tracking
  meals_completed: number;
  total_meals: number;
  completion_percentage: number;
  
  // Metadata
  created_at: Date;
  updated_at: Date;
}

export interface CalorieProgress {
  consumed: number;
  target: number;
  remaining: number;
  percentage: number;
  status: 'under' | 'on_track' | 'over';
}

export interface MacroBreakdown {
  protein: {
    current: number;
    target: number;
    percentage: number;
  };
  carbs: {
    current: number;
    target: number;
    percentage: number;
  };
  fat: {
    current: number;
    target: number;
    percentage: number;
  };
}

export interface NutritionContext {
  caloriesRemaining: number;
  dailyTarget: number;
  proteinConsumed: number;
  proteinTarget: number;
  carbsConsumed: number;
  carbsTarget: number;
  fatConsumed: number;
  fatTarget: number;
  primaryGoal: UserProfile['primary_goal'];
  dietaryRestrictions: string[];
}

export interface MealSuggestion {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  type: MealItem['type'];
  description?: string;
  prep_time?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  image_url?: string;
  ingredients?: string[];
}

export interface ChatMessage {
  id: string;
  user_id: string;
  message_type: 'user' | 'assistant';
  content: string;
  context?: NutritionContext;
  suggestions?: MealSuggestion[];
  created_at: Date;
}

export interface AIResponse {
  content: string;
  suggestions?: MealSuggestion[];
}

// Onboarding Types
export interface OnboardingData {
  goal: UserProfile['primary_goal'];
  age: number;
  gender: UserProfile['gender'];
  activityLevel: UserProfile['activity_level'];
  currentWeight: number; // in user's preferred unit
  height: number; // in user's preferred unit
  targetWeight: number; // in user's preferred unit
  dietaryRestrictions: string[];
  preferredUnit: 'metric' | 'imperial';
}

export interface CalculatedNutrition {
  bmr: number; // Basal Metabolic Rate
  tdee: number; // Total Daily Energy Expenditure
  dailyCalories: number; // Adjusted for goal
  dailyProtein: number; // in grams
  dailyCarbs: number; // in grams
  dailyFat: number; // in grams
  weeklyWeightChange: number; // expected change per week
  timelineWeeks: number; // weeks to reach target
}

// UI Component Types
export interface TabConfig {
  id: 'calendar' | 'dashboard' | 'chat';
  label: string;
  icon: any; // Lucide icons
  component: React.ComponentType;
}

export interface ProgressRingProps {
  percentage: number;
  size: number;
  strokeWidth: number;
  color: string;
  backgroundColor?: string;
}

export interface MealCardProps {
  meal: MealItem;
  isCompleted?: boolean;
  isPlanned?: boolean;
  onPress?: () => void;
  onMarkComplete?: () => void;
}

export interface SliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  label: string;
  unit?: string;
  step?: number;
}

// API Response Types
export interface APIResponse<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Utility Types
export type Nutrient = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber' | 'sugar' | 'sodium';

export type MealType = MealItem['type'];

export type ActivityLevel = UserProfile['activity_level'];

export type PrimaryGoal = UserProfile['primary_goal'];

export type Gender = UserProfile['gender'];

export type FoodCategory = Food['category'];

export type CalorieStatus = CalorieProgress['status'];

// Form Types for React Hook Form
export interface OnboardingFormData {
  goal: PrimaryGoal;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  currentWeight: number;
  height: number;
  targetWeight: number;
  dietaryRestrictions: string[];
}

export interface ProfileFormData {
  age: number;
  currentWeight: number;
  targetWeight: number;
  activityLevel: ActivityLevel;
  dietaryRestrictions: string[];
}

export interface MealFormData {
  name: string;
  type: MealType;
  ingredients: FoodIngredient[];
}

// Hook Return Types
export interface UseCalorieProgressReturn {
  progress: CalorieProgress;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface UseMacroBreakdownReturn {
  macros: MacroBreakdown;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface UseWeeklyMealPlanReturn {
  weeklyPlan: WeeklyMealPlan | null;
  isLoading: boolean;
  error: string | null;
  generateNewPlan: () => Promise<void>;
  updateMeal: (day: string, mealType: MealType, newMeal: MealItem) => Promise<void>;
  refetch: () => void;
}

export interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearHistory: () => void;
}