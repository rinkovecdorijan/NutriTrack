import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, MoreHorizontal, Calendar, Clock } from 'lucide-react';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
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
}

const WeeklyMealCalendar: React.FC<WeeklyMealCalendarProps> = ({
  weekData,
  onMealClick,
  onAddMeal,
  onWeekChange,
  currentWeek
}) => {
  const [selectedMealTypes, setSelectedMealTypes] = useState(['breakfast', 'lunch', 'dinner']);

  const mealTypes = [
    { id: 'breakfast', label: 'Breakfast', emoji: '🍳', color: 'bg-orange-50 border-orange-200' },
    { id: 'lunch', label: 'Lunch', emoji: '🥪', color: 'bg-green-50 border-green-200' },
    { id: 'dinner', label: 'Dinner', emoji: '🍽️', color: 'bg-blue-50 border-blue-200' },
    { id: 'snack', label: 'Snacks', emoji: '🍎', color: 'bg-purple-50 border-purple-200' }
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

  const toggleMealType = (mealType: string) => {
    setSelectedMealTypes(prev => 
      prev.includes(mealType) 
        ? prev.filter(type => type !== mealType)
        : [...prev, mealType]
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Meal Plan</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{formatWeekRange(currentWeek)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onWeekChange('prev')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => onWeekChange('next')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Meal Type Filters */}
        <div className="flex flex-wrap gap-2">
          {mealTypes.map(mealType => (
            <button
              key={mealType.id}
              onClick={() => toggleMealType(mealType.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedMealTypes.includes(mealType.id)
                  ? `${mealType.color} text-gray-700`
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              <span>{mealType.emoji}</span>
              <span>{mealType.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        <div className="grid grid-cols-7 gap-4">
          {/* Day Headers */}
          {weekDays.map((day, index) => {
            const dayData = weekData[index];
            const isCurrentDay = dayData && isToday(dayData.date);
            
            return (
              <div key={day} className="text-center">
                <div className={`text-sm font-medium mb-2 ${
                  isCurrentDay ? 'text-blue-600' : 'text-gray-600'
                }`}>
                  {day}
                </div>
                <div className={`text-xs mb-4 ${
                  isCurrentDay ? 'text-blue-600 font-semibold' : 'text-gray-500'
                }`}>
                  {dayData ? formatDate(dayData.date) : ''}
                </div>
              </div>
            );
          })}

          {/* Meal Slots */}
          {selectedMealTypes.map(mealType => {
            const mealTypeConfig = mealTypes.find(mt => mt.id === mealType)!;
            
            return (
              <React.Fragment key={mealType}>
                {weekData.map((dayData, dayIndex) => {
                  const meal = dayData.meals[mealType as keyof typeof dayData.meals];
                  
                  return (
                    <div
                      key={`${mealType}-${dayIndex}`}
                      className={`min-h-[100px] rounded-lg border-2 border-dashed p-3 ${
                        meal ? `${mealTypeConfig.color} border-solid` : 'border-gray-200 hover:border-gray-300'
                      } transition-all cursor-pointer`}
                      onClick={() => meal 
                        ? onMealClick(meal, dayData.date, mealType)
                        : onAddMeal(dayData.date, mealType)
                      }
                    >
                      {meal ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-lg">{mealTypeConfig.emoji}</span>
                            <button className="text-gray-400 hover:text-gray-600">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">
                              {meal.name}
                            </h4>
                            
                            <div className="flex items-center justify-between text-xs text-gray-600">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span>{meal.cookTime}m</span>
                              </div>
                              <span className={getDifficultyColor(meal.difficulty)}>
                                {meal.difficulty}
                              </span>
                            </div>
                            
                            <div className="text-xs text-gray-500 mt-1">
                              {meal.calories} cal
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 hover:text-gray-600 transition-colors">
                          <Plus className="w-6 h-6 mb-2" />
                          <span className="text-xs text-center">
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
      <div className="px-6 py-4 bg-gray-50 rounded-b-xl border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6 text-sm">
            <div>
              <span className="text-gray-600">Meals planned: </span>
              <span className="font-semibold text-gray-900">
                {weekData.reduce((total, day) => {
                  return total + Object.values(day.meals).filter(meal => meal).length;
                }, 0)} / {weekData.length * selectedMealTypes.length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Avg calories/day: </span>
              <span className="font-semibold text-gray-900">
                {Math.round(weekData.reduce((total, day) => {
                  const dayCalories = Object.values(day.meals)
                    .filter(meal => meal)
                    .reduce((sum, meal) => sum + (meal?.calories || 0), 0);
                  return total + dayCalories;
                }, 0) / weekData.length)}
              </span>
            </div>
          </div>
          
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            Generate Shopping List
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklyMealCalendar;