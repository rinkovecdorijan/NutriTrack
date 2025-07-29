import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, TrendingUp } from 'lucide-react';

const CalendarTab: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState('Jan 29 - Feb 4, 2024');
  
  // Mock meal data for the calendar
  const weekData = [
    { day: 'MON', date: 29, totalCals: 1650, goalCals: 2000, completed: true },
    { day: 'TUE', date: 30, totalCals: 1500, goalCals: 2000, completed: true },
    { day: 'WED', date: 31, totalCals: 1680, goalCals: 2000, completed: true },
    { day: 'THU', date: 1, totalCals: 1260, goalCals: 2000, completed: false },
    { day: 'FRI', date: 2, totalCals: 0, goalCals: 2000, completed: false },
    { day: 'SAT', date: 3, totalCals: 0, goalCals: 2000, completed: false },
    { day: 'SUN', date: 4, totalCals: 0, goalCals: 2000, completed: false },
  ];

  const getProgressPercentage = (calories: number, goal: number) => {
    return Math.min((calories / goal) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'from-green-400 to-green-600';
    if (percentage >= 60) return 'from-yellow-400 to-yellow-600';
    if (percentage >= 40) return 'from-orange-400 to-orange-600';
    return 'from-red-400 to-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Simple Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Weekly Progress</h1>
        <p className="text-gray-500 text-sm">Track your nutrition goals</p>
      </div>

      {/* Week Navigation */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          
          <div className="text-center">
            <h2 className="font-semibold text-gray-900">{currentWeek}</h2>
          </div>
          
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Weekly Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekData.map((day) => {
          const percentage = getProgressPercentage(day.totalCals, day.goalCals);
          const colorClass = getProgressColor(percentage);
          const isToday = day.date === 1; // Thu is today for demo
          
          return (
            <div 
              key={day.day} 
              className={`card p-4 hover:shadow-lg transition-all duration-200 ${
                isToday ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
            >
              {/* Day Header */}
              <div className="text-center mb-4">
                <div className={`text-xs font-medium ${isToday ? 'text-blue-600' : 'text-gray-500'}`}>
                  {day.day}
                </div>
                <div className={`text-xl font-bold ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                  {day.date}
                </div>
              </div>

              {/* Progress Circle */}
              <div className="flex items-center justify-center mb-4">
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      stroke="#e5e7eb"
                      strokeWidth="3"
                      fill="none"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="16"
                      stroke="url(#gradient-${day.day})"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="100.48"
                      strokeDashoffset={100.48 - (percentage * 100.48) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                    <defs>
                      <linearGradient id={`gradient-${day.day}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={percentage >= 80 ? '#22c55e' : percentage >= 60 ? '#eab308' : percentage >= 40 ? '#f97316' : '#ef4444'} />
                        <stop offset="100%" stopColor={percentage >= 80 ? '#16a34a' : percentage >= 60 ? '#ca8a04' : percentage >= 40 ? '#ea580c' : '#dc2626'} />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-xs font-bold text-gray-900">{Math.round(percentage)}%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calories Info */}
              <div className="text-center">
                <div className="text-sm font-semibold text-gray-900">
                  {day.totalCals.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">
                  of {day.goalCals.toLocaleString()} cal
                </div>
                {day.totalCals === 0 && (
                  <button className="mt-2 px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs rounded-full transition-colors">
                    Plan Day
                  </button>
                )}
                {day.completed && (
                  <div className="mt-2 text-xs text-green-600 flex items-center justify-center">
                    <span className="mr-1">✓</span>
                    Complete
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">4/7</div>
          <div className="text-sm text-gray-600 mb-1">Days on Track</div>
          <div className="text-xs text-gray-500">57% of week</div>
        </div>
        
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">6,090</div>
          <div className="text-sm text-gray-600 mb-1">Total Calories</div>
          <div className="text-xs text-gray-500">Avg: 1,523/day</div>
        </div>
        
        <div className="card p-6 text-center">
          <div className="flex items-center justify-center text-3xl font-bold text-amber-600 mb-2">
            <TrendingUp className="w-6 h-6 mr-2" />
            +12%
          </div>
          <div className="text-sm text-gray-600 mb-1">vs Last Week</div>
          <div className="text-xs text-gray-500">Great progress!</div>
        </div>
      </div>
    </div>
  );
};

export default CalendarTab;