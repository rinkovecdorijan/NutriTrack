import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Plus, RefreshCw, Clock, Users, Star, ChefHat, Sparkles, Shuffle, Edit3 } from 'lucide-react';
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

  const handleAIGenerate3Days = () => {
    // Placeholder for AI generation
    console.log('AI Generate 3 days');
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
        <div className="bg-primary p-5 md:p-6 rounded-2xl mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary mb-2">
                Weekly Meal Plan
              </h1>
              <p className="text-secondary opacity-80">Plan your delicious meals for the week</p>
            </div>
            
            <div className="flex items-center space-x-2 md:space-x-3">
              <button
                onClick={handleAIGenerate3Days}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all duration-300 shadow-sm"
                title="Use AI to generate the next 3 days"
              >
                <Sparkles className="w-4 h-4" /> AI Generate 3 Days
              </button>
              <button 
                onClick={handleQuickFill}
                className="px-4 py-2.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
                title="Fill empty meals with smart suggestions"
              >
                Quick Fill
              </button>
              <button 
                className="p-2.5 bg-white/80 dark:bg-gray-800/80 text-emerald-700 dark:text-emerald-400 rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-all duration-300"
                title="Refresh current plan"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Completely Redesigned Weekly Calendar Interface */}
        <div className="modern-card p-0 mb-6 overflow-hidden">
          {/* Calendar Header with Modern Design */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-1">Weekly Meal Plan</h2>
                <p className="text-orange-100 text-sm">
                  {currentWeekStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigateWeek('prev')}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all duration-300 backdrop-blur-sm"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => navigateWeek('next')}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all duration-300 backdrop-blur-sm"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Ultra-Modern Week Grid */}
          <div className="p-6">
            <div className="grid grid-cols-7 gap-2">
              {weekData.map((day, index) => {
                const isToday = day.date.toDateString() === new Date().toDateString();
                const isSelected = index >= selectedDayIndex && index < selectedDayIndex + 3;
                const completedMeals = Object.values(day.meals).filter(meal => meal).length;
                const totalMeals = userMealTypes.length;
                const completionPercentage = (completedMeals / totalMeals) * 100;
                
                return (
                  <div key={index} className="relative">
                    <button
                      onClick={() => setSelectedDayIndex(Math.max(0, Math.min(index, 4)))}
                      className={`w-full aspect-[4/5] rounded-2xl text-center transition-all duration-300 relative overflow-hidden group ${
                        isSelected
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg z-10'
                          : isToday
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg hover:scale-105'
                          : 'bg-tertiary hover:bg-gradient-to-br hover:from-emerald-50 hover:to-emerald-100 text-primary border border-gray-200 dark:border-gray-700 hover:border-emerald-300'
                      }`}
                    >
                      {/* Background Pattern */}
                      <div className="absolute inset-0 opacity-10">
                        <div className="w-full h-full bg-gradient-to-br from-transparent via-white to-transparent"></div>
                      </div>
                      
                      {/* Day Content */}
                      <div className="relative z-10 p-3 h-full flex flex-col justify-between">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">
                            {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                          </div>
                          <div className="text-xl font-black">
                            {day.date.getDate()}
                          </div>
                        </div>
                        
                        {/* Meal Completion Indicators */}
                        <div className="space-y-1">
                          <div className="flex justify-center space-x-1">
                            {userMealTypes.map((mealType, mealIndex) => {
                              const hasMeal = day.meals[mealType as keyof typeof day.meals];
                              return (
                                <div
                                  key={mealIndex}
                                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                                    hasMeal 
                                      ? isSelected || isToday ? 'bg-white' : 'bg-emerald-500' 
                                      : isSelected || isToday ? 'bg-white/40' : 'bg-gray-300'
                                  }`}
                                ></div>
                              );
                            })}
                          </div>
                          <div className={`text-xs font-semibold ${
                            isSelected || isToday ? 'text-white/80' : 'text-secondary'
                          }`}>
                            {completedMeals}/{totalMeals} meals
                          </div>
                        </div>
                      </div>
                      
                      {/* Progress Ring for Completed Days */}
                       {completionPercentage === 100 && (
                         <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                      
                      {/* Today Indicator */}
                      {isToday && !isSelected && (
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Completely Redesigned Daily Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {selectedDays.map((day, index) => {
            const isToday = day.date.toDateString() === new Date().toDateString();
            const completedMeals = Object.values(day.meals).filter(meal => meal).length;
            const totalMeals = userMealTypes.length;
            const completionPercentage = (completedMeals / totalMeals) * 100;
            
            return (
              <div key={index} className="group">
                <div className={`modern-card overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 ${
                  isToday ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
                }`}>
                  {/* Enhanced Day Header */}
                  <div className={`p-6 text-white relative overflow-hidden ${
                    isToday 
                      ? 'bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600' 
                      : 'bg-gradient-to-br from-gray-800 via-gray-900 to-black'
                  }`}>
                    {/* Animated background pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-white/10 transform rotate-12 scale-150"></div>
                    </div>
                    
                    <div className="relative z-10 flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-black mb-1">
                          {formatDate(day.date, selectedDayIndex + index)}
                        </h3>
                        <p className="text-white/80 text-sm font-medium">
                          {day.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                        </p>
                        {isToday && (
                          <div className="mt-2 flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
                            <span className="text-xs font-semibold text-blue-200">TODAY</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right">
                        <div className="text-3xl font-black">{day.totalCalories}</div>
                        <div className="text-white/70 text-xs font-semibold uppercase tracking-wide">calories</div>
                        
                        {/* Completion Badge */}
                         <div className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                          completionPercentage === 100 
                            ? 'bg-emerald-600 text-white' 
                            : completionPercentage > 0 
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white/20 text-white/70'
                        }`}>
                          {Math.round(completionPercentage)}% Complete
                        </div>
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
                            <ChefHat size={16} className="text-emerald-600" />
                            <span className="text-sm font-medium text-primary capitalize">
                              {mealType}
                            </span>
                          </div>
                          {/* Quick Actions */}
                          <div className="hidden md:flex items-center gap-2">
                            <button
                              onClick={() => handleChangePlan(meal.id)}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-xs"
                              title="Swap meal"
                            >
                              <Shuffle className="w-3.5 h-3.5" /> Swap
                            </button>
                            <button
                              onClick={() => handleScanFridge(meal.id)}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs"
                              title="Edit meal"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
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
                          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-300 cursor-pointer group"
                          onClick={() => handleQuickAdd(mealType, selectedDayIndex + index)}
                        >
                          <div className="flex flex-col items-center space-y-2 text-secondary group-hover:text-emerald-600">
                            <Plus size={24} />
                            <span className="text-sm font-medium capitalize">Add {mealType}</span>
                            <span className="text-xs text-secondary group-hover:text-emerald-500 opacity-60">Click for suggestions</span>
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
                     <div className="flex items-center justify-center mt-3 text-emerald-600">
                      <Star size={16} className="mr-1 fill-current" />
                      <span className="text-xs font-semibold">Complete Day!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
        </div>

        {/* Weekly Summary */}
        <div className="mt-8 modern-card p-6">
           <h3 className="text-xl font-bold text-primary mb-6">Weekly Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-tertiary rounded-xl">
               <div className="text-2xl font-bold text-emerald-600">
                {weekData.reduce((sum, day) => sum + day.totalCalories, 0).toLocaleString()}
              </div>
              <div className="text-sm text-secondary">Total Calories</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
               <div className="text-2xl font-bold text-emerald-600">
                {weekData.reduce((sum, day) => sum + Object.values(day.meals).filter(meal => meal).length, 0)}
              </div>
              <div className="text-sm text-secondary">Meals Planned</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
               <div className="text-2xl font-bold text-emerald-600">
                {Math.round(weekData.reduce((sum, day) => sum + day.totalCalories, 0) / 7).toLocaleString()}
              </div>
              <div className="text-sm text-secondary">Avg Daily Calories</div>
            </div>
            <div className="text-center p-4 bg-tertiary rounded-xl">
               <div className="text-2xl font-bold text-emerald-600">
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