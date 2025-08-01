import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Clock, Users } from 'lucide-react';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  prepTime: number;
  servings: number;
  image?: string;
  tags?: string[];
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

interface ThreeDayPlanViewProps {
  userMealTypes: string[]; // From onboarding
}

const ThreeDayPlanView: React.FC<ThreeDayPlanViewProps> = ({ userMealTypes }) => {
  const [currentDateIndex, setCurrentDateIndex] = useState(0);
  
  // Generate 3 consecutive days starting from today
  const generateDays = (): DayPlan[] => {
    const days: DayPlan[] = [];
    const today = new Date();
    
    for (let i = 0; i < 3; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      days.push({
        date,
        meals: {
          breakfast: userMealTypes.includes('breakfast') ? {
            id: '1',
            name: 'Greek Yogurt Bowl',
            calories: 320,
            prepTime: 5,
            servings: 1,
            tags: ['healthy', 'quick']
          } : undefined,
          lunch: userMealTypes.includes('lunch') ? {
            id: '2',
            name: 'Quinoa Salad',
            calories: 450,
            prepTime: 15,
            servings: 1,
            tags: ['vegetarian', 'fiber-rich']
          } : undefined,
          dinner: userMealTypes.includes('dinner') ? {
            id: '3',
            name: 'Grilled Salmon',
            calories: 380,
            prepTime: 25,
            servings: 1,
            tags: ['protein', 'omega-3']
          } : undefined,
          snack: userMealTypes.includes('snack') ? {
            id: '4',
            name: 'Mixed Nuts',
            calories: 160,
            prepTime: 0,
            servings: 1,
            tags: ['quick', 'portable']
          } : undefined,
        },
        totalCalories: 1310
      });
    }
    
    return days;
  };

  const [days] = useState<DayPlan[]>(generateDays);

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(today.getDate() + 2);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  const getMealEmoji = (mealType: string) => {
    const emojis = {
      breakfast: '🥐',
      lunch: '🥗',
      dinner: '🍽️',
      snack: '🍎'
    };
    return emojis[mealType as keyof typeof emojis] || '🍴';
  };

  const MealCard: React.FC<{ meal: MealItem; type: string }> = ({ meal, type }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 hover:border-orange-200 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-xl">{getMealEmoji(type)}</span>
          <div>
            <h4 className="font-medium text-gray-900 text-sm">{meal.name}</h4>
            <p className="text-xs text-gray-500 capitalize">{type}</p>
          </div>
        </div>
        <button className="text-orange-500 hover:text-orange-600 p-1">
          <RefreshCw size={14} />
        </button>
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
          <span className="font-medium text-orange-600">{meal.calories} cal</span>
          {meal.prepTime > 0 && (
            <span className="flex items-center space-x-1">
              <Clock size={10} />
              <span>{meal.prepTime}m</span>
            </span>
          )}
          <span className="flex items-center space-x-1">
            <Users size={10} />
            <span>{meal.servings}</span>
          </span>
        </div>
      </div>
      
      {meal.tags && meal.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {meal.tags.slice(0, 2).map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-0.5 bg-orange-50 text-orange-700 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  const EmptyMealSlot: React.FC<{ type: string }> = ({ type }) => (
    <div className="bg-gray-50 rounded-xl p-4 border-2 border-dashed border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all cursor-pointer group">
      <div className="flex items-center justify-center space-x-2 text-gray-400 group-hover:text-orange-500">
        <Plus size={16} />
        <span className="text-sm font-medium">Add {type}</span>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Meal Plan</h1>
          <p className="text-gray-600 mt-1">Plan your next 3 days</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* 3-Day Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {days.map((day, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            {/* Day Header */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {formatDate(day.date)}
                </h2>
                <p className="text-sm text-gray-500">
                  {day.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-orange-600">{day.totalCalories}</p>
                <p className="text-xs text-gray-500">calories</p>
              </div>
            </div>

            {/* Meals */}
            <div className="space-y-3">
              {userMealTypes.map((mealType) => {
                const meal = day.meals[mealType as keyof typeof day.meals];
                return (
                  <div key={mealType}>
                    {meal ? (
                      <MealCard meal={meal} type={mealType} />
                    ) : (
                      <EmptyMealSlot type={mealType} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Day Summary */}
            <div className="mt-4 pt-3 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total meals</span>
                <span className="font-medium text-gray-900">
                  {Object.values(day.meals).filter(meal => meal).length}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThreeDayPlanView;