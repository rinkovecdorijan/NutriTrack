import React from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock } from 'lucide-react';
import { getFoodEmoji } from '../../utils/foodEmojis';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients?: string[];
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getMealQualityIndicator = (meal: MealItem) => {
    if (meal.quality === 'healthy') {
      return { emoji: '🟢', color: 'bg-green-100 text-green-800', label: 'Healthy' };
    } else if (meal.quality === 'moderate') {
      return { emoji: '🟡', color: 'bg-yellow-100 text-yellow-800', label: 'Moderate' };
    } else if (meal.quality === 'treat') {
      return { emoji: '🔴', color: 'bg-red-100 text-red-800', label: 'Treat' };
    }
    // Fallback based on health score or default
    const score = meal.healthScore || 50;
    if (score >= 80) {
      return { emoji: '🟢', color: 'bg-green-100 text-green-800', label: 'Healthy' };
    } else if (score >= 40) {
      return { emoji: '🟡', color: 'bg-yellow-100 text-yellow-800', label: 'Moderate' };
    } else {
      return { emoji: '🔴', color: 'bg-red-100 text-red-800', label: 'Treat' };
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
      <div className="p-3 bg-gray-50">
        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {weekDays.map((day, index) => {
            const dayData = weekData[index];
            const isCurrentDay = dayData && isToday(dayData.date);
            
            return (
              <div key={day} className="text-center">
                <div className={`text-sm font-bold mb-1 p-1.5 rounded-lg ${
                  isCurrentDay ? 'text-white bg-blue-600' : 'text-gray-700 bg-white shadow-sm'
                }`}>
                  {day}
                </div>
                <div className={`text-xs mb-2 font-medium ${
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
                  
                  return (
                    <div
                      key={`${mealType}-${dayIndex}`}
                      className={`min-h-[75px] rounded-lg border-2 p-1.5 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md ${
                        meal 
                          ? `${mealTypeConfig.bgGradient} border-solid ${mealTypeConfig.color.replace('bg-', 'border-').replace('-50', '-200')} hover:scale-102` 
                          : 'bg-white border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                      }`}
                      onClick={() => meal 
                        ? onMealClick(meal, dayData.date, mealType)
                        : onAddMeal(dayData.date, mealType)
                      }
                    >
                      {meal ? (
                        <div className="space-y-2 h-full flex flex-col group relative">
                          {/* Improved hover overlay with better visibility */}
                          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 flex items-center justify-center border border-gray-200 shadow-lg">
                            <div className="flex space-x-3">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle show recipe - pass to parent for navigation
                                  onMealClick(meal, dayData.date, mealType);
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center space-x-2"
                              >
                                <span>📖</span>
                                <span>Recipe</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle change meal - placeholder for now
                                  console.log('Change meal:', meal.name);
                                }}
                                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center space-x-2"
                              >
                                <span>🔄</span>
                                <span>Change</span>
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mb-0.5">
                            <div className="flex items-center space-x-1">
                              <span className="text-lg">{getFoodEmoji(meal.name, meal.ingredients)}</span>
                              <span className="text-xs">{getMealQualityIndicator(meal).emoji}</span>
                            </div>
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 text-[10px] leading-tight line-clamp-2 mb-0.5">
                              {meal.name}
                            </h4>
                            
                            <div className="space-y-0.5">
                              {/* Calories - prominent display */}
                              <div className="text-center">
                                <span className="text-xs font-bold text-gray-900">{meal.calories || 0}</span>
                                <span className="text-[9px] text-gray-600 ml-0.5">cal</span>
                              </div>
                              
                              <div className="flex items-center justify-between text-[9px]">
                                <div className="flex items-center space-x-0.5 text-gray-600">
                                  <Clock className="w-2.5 h-2.5" />
                                  <span>{meal.cookTime || 0}m</span>
                                </div>
                                <span className={`font-medium text-[9px] ${getDifficultyColor(meal.difficulty || 'easy')}`}>
                                  {meal.difficulty || 'easy'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 hover:text-gray-700 transition-colors">
                          <Plus className="w-6 h-6 mb-1 p-1 rounded-full bg-gray-100" />
                          <span className="text-[9px] text-center font-medium">
                            Add {mealTypeConfig.label.toLowerCase()}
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
    </div>
  );
};

export default WeeklyMealCalendar;