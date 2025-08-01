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
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent mb-2">
              Your Meal Plan
            </h1>
            <p className="text-gray-600 text-lg">Plan your delicious meals for the week</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-3 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all duration-300">
              <RefreshCw size={20} />
            </button>
            <button className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl">
              Generate New Plan
            </button>
          </div>
        </div>

        {/* Week Navigation */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Week View</h2>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-300"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-medium text-gray-600 px-3">
                {currentWeekStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-300"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Day Selector */}
          <div className="grid grid-cols-7 gap-2">
            {weekData.map((day, index) => (
              <button
                key={index}
                onClick={() => setSelectedDayIndex(Math.max(0, Math.min(index, 4)))}
                className={`p-4 rounded-xl text-center transition-all duration-300 ${
                  index >= selectedDayIndex && index < selectedDayIndex + 3
                    ? 'bg-orange-500 text-white shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="text-xs font-medium mb-1">
                  {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-lg font-bold">
                  {day.date.getDate()}
                </div>
                <div className="text-xs opacity-75 mt-1">
                  {day.totalCalories} cal
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 3-Day Detailed View */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {selectedDays.map((day, index) => (
            <div key={index} className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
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
                              <span className="text-sm font-medium text-gray-600 capitalize">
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
                        <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-orange-300 hover:bg-orange-50 transition-all duration-300 cursor-pointer group">
                          <div className="flex flex-col items-center space-y-2 text-gray-400 group-hover:text-orange-500">
                            <Plus size={24} />
                            <span className="text-sm font-medium capitalize">Add {mealType}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Day Footer */}
              <div className="px-6 pb-6">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Meals planned</span>
                    <span className="font-semibold text-gray-900">
                      {Object.values(day.meals).filter(meal => meal).length} / {userMealTypes.length}
                    </span>
                  </div>
                  
                  {Object.values(day.meals).filter(meal => meal).length === userMealTypes.length && (
                    <div className="flex items-center justify-center mt-3 text-green-600">
                      <Star size={16} className="mr-1" />
                      <span className="text-xs font-medium">Complete Day!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Summary */}
        <div className="mt-12 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Weekly Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {weekData.reduce((sum, day) => sum + day.totalCalories, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Calories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {weekData.reduce((sum, day) => sum + Object.values(day.meals).filter(meal => meal).length, 0)}
              </div>
              <div className="text-sm text-gray-600">Meals Planned</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Math.round(weekData.reduce((sum, day) => sum + day.totalCalories, 0) / 7)}
              </div>
              <div className="text-sm text-gray-600">Avg Daily Calories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {weekData.filter(day => Object.values(day.meals).filter(meal => meal).length === userMealTypes.length).length}
              </div>
              <div className="text-sm text-gray-600">Complete Days</div>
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