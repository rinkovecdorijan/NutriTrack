import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Plus, RefreshCw, Clock, Users, Star, ChefHat } from 'lucide-react';
import InteractiveMealCard from './InteractiveMealCard';
import FridgeScanModal from '../camera/FridgeScanModal';
import { COMPREHENSIVE_MEAL_DATABASE, getMealsByType } from '../../data/comprehensive-meal-database';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  prepTime: number;
  servings: number;
  image?: string;
  tags?: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
  rating?: number;
}

interface DayPlan {
  date: Date;
  meals: {
    breakfast?: MealItem;
    lunch?: MealItem;
    dinner?: MealItem;
    snack?: MealItem;
  };
  totalCalories: number;
}

interface BeautifulPlanViewProps {
  userMealTypes: string[];
}

const BeautifulPlanView: React.FC<BeautifulPlanViewProps> = ({ userMealTypes }) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek + 1);
    return monday;
  });
  
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [showFridgeScanModal, setShowFridgeScanModal] = useState(false);
  const [selectedMealId, setSelectedMealId] = useState<string | null>(null);

  const generateMealFromDatabase = (type: string, dayOffset: number): MealItem | undefined => {
    const mealsOfType = getMealsByType(type as any);
    if (mealsOfType.length === 0) return undefined;
    
    // Use day offset to get different meals for different days
    const mealIndex = dayOffset % mealsOfType.length;
    const meal = mealsOfType[mealIndex];
    
    return {
      id: meal.id,
      name: meal.name,
      calories: meal.calories,
      prepTime: meal.prepTime + meal.cookTime,
      servings: meal.servings,
      tags: meal.tags,
      difficulty: meal.difficulty,
      rating: meal.rating
    };
  };

  const generateWeekData = (): DayPlan[] => {
    const days: DayPlan[] = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      
      const dayMeals: any = {};
      let totalCalories = 0;
      
      userMealTypes.forEach(mealType => {
        const meal = generateMealFromDatabase(mealType, i);
        if (meal) {
          dayMeals[mealType] = meal;
          totalCalories += meal.calories;
        }
      });
      
      days.push({
        date,
        meals: dayMeals,
        totalCalories
      });
    }
    
    return days;
  };

  const [weekData] = useState<DayPlan[]>(generateWeekData());

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeekStart = new Date(currentWeekStart);
    newWeekStart.setDate(currentWeekStart.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeekStart(newWeekStart);
  };

  const formatDate = (date: Date, index: number) => {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const handleChangePlan = (mealId: string) => {
    console.log('Change plan for meal:', mealId);
  };

  const handleScanFridge = (mealId: string) => {
    setSelectedMealId(mealId);
    setShowFridgeScanModal(true);
  };

  const handleMealSelected = (meal: any) => {
    console.log('Selected new meal:', meal, 'for meal ID:', selectedMealId);
    setShowFridgeScanModal(false);
    setSelectedMealId(null);
  };

  const handleQuickAdd = (mealType: string, dayIndex: number) => {
    // Smart meal suggestions based on time of day and meal type
    const suggestions = getMealsByType(mealType as any).slice(0, 3);
    if (suggestions.length > 0) {
      // For demo, just add the first suggestion
      const selectedMeal = suggestions[0];
      console.log(`Quick adding ${selectedMeal.name} to ${mealType} on day ${dayIndex}`);
      // In a real app, this would update the meal plan
    }
  };

  const handleQuickFill = () => {
    console.log('Quick filling empty meals with smart suggestions');
    // This would intelligently fill empty meal slots with appropriate suggestions
  };

  const getSelectedDays = () => {
    return weekData.slice(selectedDayIndex, selectedDayIndex + 3);
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const selectedDays = getSelectedDays();

  return (
    <div className="min-h-screen bg-secondary pb-20">
      <div className="px-6 pt-6">
        {/* Modern Header */}
        <div className="bg-primary p-6 rounded-2xl mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary mb-2">
                Weekly Meal Plan
              </h1>
              <p className="text-secondary opacity-80">Plan your delicious meals for the week</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <button 
                className="p-3 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-all duration-300"
                title="Refresh current plan"
              >
                <RefreshCw size={20} />
              </button>
              <button 
                onClick={handleQuickFill}
                className="px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
                title="Fill empty meals with smart suggestions"
              >
                Quick Fill
              </button>
            </div>
          </div>
        </div>

        {/* Modern Week Calendar */}
        <div className="modern-card p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <h2 className="text-xl font-bold text-primary">Week View</h2>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 text-secondary hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all duration-300"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-semibold text-primary px-3">
                {currentWeekStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 text-secondary hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all duration-300"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Modern Day Selector */}
          <div className="grid grid-cols-7 gap-3">
            {weekData.map((day, index) => {
              const isToday = day.date.toDateString() === new Date().toDateString();
              const isSelected = index >= selectedDayIndex && index < selectedDayIndex + 3;
              
              return (
                <button
                  key={index}
                  onClick={() => setSelectedDayIndex(Math.max(0, Math.min(index, 4)))}
                  className={`p-4 rounded-2xl text-center transition-all duration-300 relative ${
                    isSelected
                      ? 'bg-orange-500 text-white shadow-lg scale-105'
                      : 'bg-tertiary hover:bg-orange-50 dark:hover:bg-orange-900/20 text-primary border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {isToday && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                  <div className="text-xs font-medium mb-1 opacity-80">
                    {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                  <div className="text-lg font-bold">
                    {day.date.getDate()}
                  </div>
                  <div className="text-xs opacity-75 mt-1">
                    {day.totalCalories} cal
                  </div>
                  <div className="flex justify-center mt-2">
                    <div className="flex space-x-1">
                      {Object.values(day.meals).map((meal, mealIndex) => (
                        <div
                          key={mealIndex}
                          className={`w-2 h-2 rounded-full ${
                            meal ? 'bg-green-400' : 'bg-gray-300'
                          }`}
                        ></div>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Day Detailed View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {selectedDays.map((day, index) => (
            <div key={index} className="modern-card overflow-hidden hover:shadow-xl transition-all duration-300">
              {/* Day Header */}
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold">
                      {formatDate(day.date, selectedDayIndex + index)}
                    </h3>
                    <p className="text-orange-100 text-sm">
                      {day.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{day.totalCalories}</div>
                    <div className="text-orange-100 text-xs">calories</div>
                  </div>
                </div>
              </div>

              {/* Meals */}
              <div className="p-6 space-y-4">
                {userMealTypes.map((mealType) => {
                  const meal = day.meals[mealType as keyof typeof day.meals];
                  return (
                    <div key={mealType}>
                      {meal ? (
                        <div className="group">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <ChefHat size={16} className="text-orange-500" />
                              <span className="text-sm font-medium text-primary capitalize">
                                {mealType}
                              </span>
                            </div>
                            {meal.difficulty && (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(meal.difficulty)}`}>
                                {meal.difficulty}
                              </span>
                            )}
                          </div>
                          
                          <InteractiveMealCard 
                            meal={meal} 
                            type={mealType}
                            onChangePlan={handleChangePlan}
                            onScanFridge={handleScanFridge}
                          />
                        </div>
                      ) : (
                        <div 
                          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 cursor-pointer group"
                          onClick={() => handleQuickAdd(mealType, selectedDayIndex + index)}
                        >
                          <div className="flex flex-col items-center space-y-2 text-secondary group-hover:text-orange-500">
                            <Plus size={24} />
                            <span className="text-sm font-medium capitalize">Add {mealType}</span>
                            <span className="text-xs text-secondary group-hover:text-orange-400 opacity-60">Click for suggestions</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Day Footer */}
              <div className="px-6 pb-6">
                <div className="bg-tertiary rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-secondary">Meals planned</span>
                    <span className="font-semibold text-primary">
                      {Object.values(day.meals).filter(meal => meal).length} / {userMealTypes.length}
                    </span>
                  </div>
                  
                  {Object.values(day.meals).filter(meal => meal).length === userMealTypes.length && (
                    <div className="flex items-center justify-center mt-3 text-orange-500">
                      <Star size={16} className="mr-1 fill-current" />
                      <span className="text-xs font-semibold">Complete Day!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Summary */}
        <div className="mt-8 modern-card p-6">
          <h3 className="text-xl font-bold text-primary mb-6">Weekly Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-tertiary rounded-xl">
              <div className="text-2xl font-bold text-orange-500">
                {weekData.reduce((sum, day) => sum + day.totalCalories, 0).toLocaleString()}
              </div>
              <div className="text-sm text-secondary">Total Calories</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
              <div className="text-2xl font-bold text-orange-500">
                {weekData.reduce((sum, day) => sum + Object.values(day.meals).filter(meal => meal).length, 0)}
              </div>
              <div className="text-sm text-secondary">Meals Planned</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
              <div className="text-2xl font-bold text-orange-500">
                {Math.round(weekData.reduce((sum, day) => sum + day.totalCalories, 0) / 7).toLocaleString()}
              </div>
              <div className="text-sm text-secondary">Avg Daily Calories</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
              <div className="text-2xl font-bold text-orange-500">
                {weekData.filter(day => Object.values(day.meals).filter(meal => meal).length === userMealTypes.length).length}
              </div>
              <div className="text-sm text-secondary">Complete Days</div>
            </div>
          </div>
        </div>
      </div>

      {/* Fridge Scan Modal */}
      <FridgeScanModal
        isOpen={showFridgeScanModal}
        onClose={() => setShowFridgeScanModal(false)}
        onMealSelected={handleMealSelected}
        currentMealId={selectedMealId || ''}
      />
    </div>
  );
};

export default BeautifulPlanView;