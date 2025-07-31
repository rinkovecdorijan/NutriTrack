import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar, ChefHat, RefreshCw } from 'lucide-react';
import { getFoodEmoji } from '../../utils/foodEmojis';
import useGPTMealActions from '../../hooks/useGPTMealActions';
import { MealItem as EngineMealItem } from '../../engines/mealPlanEngine';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  cookTime: number;
  prepTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients?: string[];
  tags?: string[];
  cuisine?: string;
  healthScore?: number;
  quality?: 'healthy' | 'moderate' | 'treat';
}

interface DayMeals {
  date: Date;
  meals: {
    breakfast?: MealItem;
    lunch?: MealItem;
    dinner?: MealItem;
    snack?: MealItem;
  };
}

interface WeeklyMealCalendarProps {
  weekData: DayMeals[];
  onMealClick: (meal: MealItem, date: Date, mealType: string) => void;
  onAddMeal: (date: Date, mealType: string) => void;
  onWeekChange: (direction: 'prev' | 'next') => void;
  currentWeek: Date;
  selectedMealTypes?: string[]; // User's selected meal types from onboarding
}

const WeeklyMealCalendar: React.FC<WeeklyMealCalendarProps> = ({
  weekData,
  onMealClick,
  onAddMeal,
  onWeekChange,
  currentWeek,
  selectedMealTypes = ['breakfast', 'lunch', 'snack', 'dinner'] // Default to all if not provided
}) => {
  const [selectedMeal, setSelectedMeal] = useState<{ meal: MealItem; date: Date; mealType: string } | null>(null);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const { 
    generateRecipe, 
    substituteMeal, 
    isGeneratingRecipe, 
    isSubstitutingMeal, 
    isGPTAvailable 
  } = useGPTMealActions();
  // Meal types in correct order: breakfast, lunch, snack, dinner
  const mealTypes = [
    { 
      id: 'breakfast', 
      label: 'Breakfast', 
      emoji: '🍳', 
      color: 'bg-orange-50 border-orange-200',
      textColor: 'text-orange-700',
      bgGradient: 'bg-gradient-to-br from-orange-50 to-orange-100'
    },
    { 
      id: 'lunch', 
      label: 'Lunch', 
      emoji: '🥪', 
      color: 'bg-green-50 border-green-200',
      textColor: 'text-green-700',
      bgGradient: 'bg-gradient-to-br from-green-50 to-green-100'
    },
    { 
      id: 'snack', 
      label: 'Snacks', 
      emoji: '🍎', 
      color: 'bg-purple-50 border-purple-200',
      textColor: 'text-purple-700',
      bgGradient: 'bg-gradient-to-br from-purple-50 to-purple-100'
    },
    { 
      id: 'dinner', 
      label: 'Dinner', 
      emoji: '🍽️', 
      color: 'bg-blue-50 border-blue-200',
      textColor: 'text-blue-700',
      bgGradient: 'bg-gradient-to-br from-blue-50 to-blue-100'
    }
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatWeekRange = (startDate: Date) => {
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    const startMonth = startDate.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = endDate.toLocaleDateString('en-US', { month: 'short' });
    
    if (startMonth === endMonth) {
      return `${startMonth} ${startDate.getDate()}-${endDate.getDate()}`;
    } else {
      return `${startMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}`;
    }
  };


  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  // Handle meal card click with smart actions
  const handleMealClick = (meal: MealItem, date: Date, mealType: string) => {
    if (isGPTAvailable) {
      setSelectedMeal({ meal, date, mealType });
      setShowActionMenu(true);
    } else {
      // Fallback to original behavior if GPT not available
      onMealClick(meal, date, mealType);
    }
  };

  // Convert local MealItem to Engine MealItem
  const convertToEngineMeal = (meal: MealItem): EngineMealItem => ({
    id: meal.id,
    name: meal.name,
    category: meal.category as any,
    calories: meal.calories,
    protein: meal.protein || 20, // Default values if not available
    carbs: meal.carbs || 30,
    fat: meal.fat || 10,
    fiber: 5,
    prepTime: meal.prepTime,
    cookTime: meal.cookTime,
    difficulty: meal.difficulty as any,
    ingredients: meal.ingredients || [],
    tags: meal.tags || [],
    cuisine: meal.cuisine || 'american',
    healthScore: meal.healthScore,
    quality: meal.quality as any
  });

  // Handle recipe generation
  const handleGenerateRecipe = async () => {
    if (!selectedMeal) return;
    
    setShowActionMenu(false);
    
    try {
      const engineMeal = convertToEngineMeal(selectedMeal.meal);
      const recipe = await generateRecipe(engineMeal, 1);
      if (recipe) {
        // Show success message or modal with recipe
        console.log('Recipe generated:', recipe);
        // TODO: Open recipe modal
      }
    } catch (error) {
      console.error('Recipe generation failed:', error);
    }
    
    setSelectedMeal(null);
  };

  // Handle meal substitution
  const handleSubstituteMeal = async () => {
    if (!selectedMeal) return;
    
    setShowActionMenu(false);
    
    try {
      const engineMeal = convertToEngineMeal(selectedMeal.meal);
      const substitutions = await substituteMeal(
        engineMeal, 
        'user requested change'
      );
      
      if (substitutions.length > 0) {
        console.log('Substitutions found:', substitutions);
        // TODO: Show substitution options modal
      }
    } catch (error) {
      console.error('Meal substitution failed:', error);
    }
    
    setSelectedMeal(null);
  };

  // Handle view original meal details
  const handleViewMeal = () => {
    if (!selectedMeal) return;
    
    setShowActionMenu(false);
    onMealClick(selectedMeal.meal, selectedMeal.date, selectedMeal.mealType);
    setSelectedMeal(null);
  };

  const getMealQualityColor = (meal: MealItem) => {
    if (meal.quality === 'healthy') {
      return {
        border: 'border-emerald-400',
        background: 'bg-emerald-50',
        shadow: 'shadow-emerald-100'
      };
    } else if (meal.quality === 'moderate') {
      return {
        border: 'border-sky-400',
        background: 'bg-sky-50',
        shadow: 'shadow-sky-100'
      };
    } else if (meal.quality === 'treat') {
      return {
        border: 'border-amber-400',
        background: 'bg-amber-50',
        shadow: 'shadow-amber-100'
      };
    }
    // Fallback based on health score or default
    const score = meal.healthScore || 50;
    if (score >= 80) {
      return {
        border: 'border-emerald-400',
        background: 'bg-emerald-50',
        shadow: 'shadow-emerald-100'
      };
    } else if (score >= 40) {
      return {
        border: 'border-sky-400',
        background: 'bg-sky-50',
        shadow: 'shadow-sky-100'
      };
    } else {
      return {
        border: 'border-amber-400',
        background: 'bg-amber-50',
        shadow: 'shadow-amber-100'
      };
    }
  };


  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Compact Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-gray-900">Your Meal Plan</h2>
            <div className="flex items-center space-x-2 text-sm text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
              <Calendar className="w-3 h-3" />
              <span className="font-medium">{formatWeekRange(currentWeek)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onWeekChange('prev')}
              className="p-2 rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 bg-white/50"
            >
              <ChevronLeft className="w-4 h-4 text-gray-700" />
            </button>
            <button
              onClick={() => onWeekChange('next')}
              className="p-2 rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 bg-white/50"
            >
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Calendar Grid */}
      <div className="p-4 bg-gray-50">
        <div className="grid grid-cols-7 gap-3">
          {/* Day Headers */}
          {weekDays.map((day, index) => {
            const dayData = weekData[index];
            const isCurrentDay = dayData && isToday(dayData.date);
            
            return (
              <div key={day} className="text-center">
                <div className={`text-sm font-bold mb-2 p-2 rounded-xl ${
                  isCurrentDay ? 'text-white bg-blue-600 shadow-md' : 'text-gray-700 bg-white shadow-sm'
                }`}>
                  {day}
                </div>
                <div className={`text-xs mb-3 font-medium ${
                  isCurrentDay ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {dayData ? formatDate(dayData.date) : ''}
                </div>
              </div>
            );
          })}

          {/* Meal Slots */}
          {selectedMealTypes.filter(mealType => mealTypes.find(mt => mt.id === mealType)).map(mealType => {
            const mealTypeConfig = mealTypes.find(mt => mt.id === mealType)!;
            
            return (
              <React.Fragment key={mealType}>
                {weekData.map((dayData, dayIndex) => {
                  const meal = dayData.meals[mealType as keyof typeof dayData.meals];
                  const qualityColors = meal ? getMealQualityColor(meal) : null;
                  
                  return (
                    <div
                      key={`${mealType}-${dayIndex}`}
                      className={`min-h-[90px] rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                        meal 
                          ? `${qualityColors?.background} ${qualityColors?.border} border-solid shadow-sm hover:shadow-md hover:scale-[1.01]` 
                          : 'bg-white border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                      }`}
                      onClick={() => meal 
                        ? handleMealClick(meal, dayData.date, mealType)
                        : onAddMeal(dayData.date, mealType)
                      }
                    >
                      {meal ? (
                        <div className="h-full flex flex-col items-center justify-center p-2">
                          {/* Large centered emoji */}
                          <div className="text-3xl mb-2">
                            {getFoodEmoji(meal.name, meal.ingredients)}
                          </div>
                          
                          {/* Meal name - clean and centered */}
                          <h4 className="font-semibold text-gray-800 text-xs text-center line-clamp-2 mb-2">
                            {meal.name}
                          </h4>
                          
                          {/* Calories - prominent and centered */}
                          <div className="text-center">
                            <span className="text-sm font-bold text-gray-900">{meal.calories || 0}</span>
                            <span className="text-xs text-gray-600 ml-1">cal</span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 hover:text-gray-600 transition-colors">
                          <Plus className="w-8 h-8 mb-2" />
                          <span className="text-xs text-center font-medium">
                            Add {mealTypeConfig.label}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Summary Footer */}
      <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8 text-sm">
            <div className="bg-white px-4 py-2 rounded-full shadow-sm">
              <span className="text-gray-600">Meals planned: </span>
              <span className="font-bold text-blue-600">
                {weekData.reduce((total, day) => {
                  return total + Object.values(day.meals).filter(meal => meal).length;
                }, 0)} / {weekData.length * selectedMealTypes.length}
              </span>
            </div>
            <div className="bg-white px-4 py-2 rounded-full shadow-sm">
              <span className="text-gray-600">Avg calories/day: </span>
              <span className="font-bold text-green-600">
                {Math.round(weekData.reduce((total, day) => {
                  const dayCalories = Object.values(day.meals)
                    .filter(meal => meal)
                    .reduce((sum, meal) => sum + (meal?.calories || 0), 0);
                  return total + dayCalories;
                }, 0) / weekData.length)}
              </span>
            </div>
          </div>
          
        </div>
      </div>

      {/* Smart Action Menu Modal */}
      {showActionMenu && selectedMeal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowActionMenu(false)}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">
                {getFoodEmoji(selectedMeal.meal.name, selectedMeal.meal.ingredients)}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {selectedMeal.meal.name}
              </h3>
              <p className="text-sm text-gray-600">
                {selectedMeal.meal.calories} calories • {selectedMeal.mealType}
              </p>
              {isGPTAvailable && (
                <div className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full mt-2">
                  <ChefHat className="w-3 h-3 mr-1" />
                  AI-Powered Actions
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <button
                onClick={handleViewMeal}
                className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Calendar className="w-4 h-4 mr-2" />
                View Details
              </button>
              
              {isGPTAvailable && (
                <>
                  <button
                    onClick={handleGenerateRecipe}
                    disabled={isGeneratingRecipe}
                    className="w-full flex items-center justify-center px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChefHat className={`w-4 h-4 mr-2 ${isGeneratingRecipe ? 'animate-spin' : ''}`} />
                    {isGeneratingRecipe ? 'Generating Recipe...' : 'Get Smart Recipe'}
                  </button>
                  
                  <button
                    onClick={handleSubstituteMeal}
                    disabled={isSubstitutingMeal}
                    className="w-full flex items-center justify-center px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isSubstitutingMeal ? 'animate-spin' : ''}`} />
                    {isSubstitutingMeal ? 'Finding Alternatives...' : 'Find Substitutes'}
                  </button>
                </>
              )}
            </div>
            
            <button
              onClick={() => setShowActionMenu(false)}
              className="w-full mt-4 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyMealCalendar;