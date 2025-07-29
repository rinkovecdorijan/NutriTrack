import React from 'react';
import { Target } from 'lucide-react';
import CalorieProgressCard from '../dashboard/CalorieProgressCard';
import NextMealSuggestion from '../dashboard/NextMealSuggestion';
import TodaysMealsList from '../dashboard/TodaysMealsList';
import MacroBreakdown from '../dashboard/MacroBreakdown';
import QuickActions from '../dashboard/QuickActions';

const DashboardTab: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              🍽️ <span className="text-gradient">NutriTrack</span>
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              aria-label="Notifications"
            >
              <Target size={20} className="text-gray-600" />
            </button>
            
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white text-sm font-semibold">J</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="px-6 py-6 space-y-6">
        {/* Calorie Progress - Hero Section */}
        <CalorieProgressCard />

        {/* Next Meal Suggestion */}
        <NextMealSuggestion />

        {/* Quick Actions */}
        <QuickActions />

        {/* Today's Meals */}
        <TodaysMealsList />

        {/* Macro Breakdown */}
        <MacroBreakdown />
      </div>
    </div>
  );
};

export default DashboardTab;