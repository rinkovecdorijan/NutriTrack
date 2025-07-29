import React from 'react';
import { Calendar, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

const CalendarTab: React.FC = () => {
  const currentWeek = 'Jan 15-21, 2024';
  
  // Mock meal data for the calendar
  const weekData = [
    { day: 'MON', date: 15, meals: [
      { type: 'breakfast', emoji: '🥣', calories: 420 },
      { type: 'lunch', emoji: '🥪', calories: 580 },
      { type: 'dinner', emoji: '🍗', calories: 650 },
    ]},
    { day: 'TUE', date: 16, meals: [
      { type: 'breakfast', emoji: '🥞', calories: 380 },
      { type: 'lunch', emoji: '🥗', calories: 520 },
      { type: 'dinner', emoji: '🐟', calories: 600 },
    ]},
    { day: 'WED', date: 17, meals: [
      { type: 'breakfast', emoji: '🍳', calories: 350 },
      { type: 'lunch', emoji: '🌯', calories: 610 },
      { type: 'dinner', emoji: '🥩', calories: 720 },
    ]},
    { day: 'THU', date: 18, meals: [
      { type: 'breakfast', emoji: '🥣', calories: 420 },
      { type: 'lunch', emoji: '🍜', calories: 480 },
      { type: 'dinner', emoji: '🍝', calories: 580 },
    ]},
    { day: 'FRI', date: 19, meals: [
      { type: 'breakfast', emoji: '🥐', calories: 390 },
      { type: 'lunch', emoji: '🥙', calories: 550 },
      { type: 'dinner', emoji: '🍛', calories: 710 },
    ]},
    { day: 'SAT', date: 20, meals: [
      { type: 'breakfast', emoji: '🧇', calories: 450 },
      { type: 'lunch', emoji: '🍲', calories: 590 },
      { type: 'dinner', emoji: '🌮', calories: 620 },
    ]},
    { day: 'SUN', date: 21, meals: [
      { type: 'breakfast', emoji: '🥯', calories: 360 },
      { type: 'lunch', emoji: '🍕', calories: 490 },
      { type: 'dinner', emoji: '🥘', calories: 680 },
    ]},
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar size={28} className="text-green-600 mr-3" />
              <span className="text-gradient">Meal Calendar</span>
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Plan your nutrition week by week
            </p>
          </div>
          
          <button className="btn-secondary">
            <RefreshCw size={18} className="mr-2" />
            Regenerate
          </button>
        </div>
      </header>

      {/* Week Navigation */}
      <div className="px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900">{currentWeek}</h2>
            <p className="text-sm text-gray-600">This week's meal plan</p>
          </div>
          
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {weekData.map((day) => (
            <div key={day.day} className="card min-h-[300px]">
              {/* Day Header */}
              <div className="text-center mb-4">
                <div className="text-sm font-semibold text-gray-600">{day.day}</div>
                <div className="text-2xl font-bold text-gray-900">{day.date}</div>
              </div>

              {/* Meals */}
              <div className="space-y-3">
                {day.meals.map((meal, index) => (
                  <button
                    key={index}
                    className="w-full p-3 rounded-lg border-2 border-gray-200 hover:border-green-300 transition-colors bg-white"
                  >
                    <div className="text-2xl mb-1">{meal.emoji}</div>
                    <div className="text-xs text-gray-600 capitalize">{meal.type}</div>
                    <div className="text-sm font-medium text-gray-900">{meal.calories} cal</div>
                  </button>
                ))}
              </div>

              {/* Daily Total */}
              <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-sm font-semibold text-gray-900">
                    {day.meals.reduce((sum, meal) => sum + meal.calories, 0)} cal
                  </div>
                  <div className="text-xs text-gray-600">Daily total</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Weekly Summary */}
        <div className="mt-6 card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Summary</h3>
          
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">11,550</div>
              <div className="text-sm text-gray-600">Total Calories</div>
              <div className="text-xs text-gray-500 mt-1">Avg: 1,650/day</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">875g</div>
              <div className="text-sm text-gray-600">Total Protein</div>
              <div className="text-xs text-gray-500 mt-1">Avg: 125g/day</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">21</div>
              <div className="text-sm text-gray-600">Planned Meals</div>
              <div className="text-xs text-gray-500 mt-1">3 meals/day</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarTab;