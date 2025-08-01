import React, { useState, useEffect } from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThreeDayPlanView from '../planning/ThreeDayPlanView';
import useCostEffectiveMealPlanner from '../../hooks/useCostEffectiveMealPlanner';

const PlanTab: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentPlan,
    isGeneratingPlan,
    error,
    loadExistingPlan
  } = useCostEffectiveMealPlanner();

  const [currentWeek, setCurrentWeek] = useState(new Date());

  // Load existing plan on component mount
  useEffect(() => {
    loadExistingPlan();
  }, [loadExistingPlan]);


  const handleMealClick = (meal: any) => {
    // Navigate to meals tab to show recipe
    console.log('Navigating to recipe for:', meal.name);
    // For now, we'll use URL navigation - in the future this could be improved with state management
    navigate('/dashboard?tab=meals&meal=' + encodeURIComponent(meal.name));
  };

  const handleAddMeal = (date: Date, mealType: string) => {
    // Open meal selector for this slot
    console.log('Add meal:', date, mealType);
  };

  const handleWeekChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate);
  };

  // Convert plan data for calendar display
  const getWeekData = () => {
    if (!currentPlan) return [];

    const weekStart = new Date(currentWeek);
    weekStart.setDate(currentWeek.getDate() - currentWeek.getDay() + 1); // Start on Monday

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);

      const dayPlan = currentPlan.dailyPlans.find(
        day => day.date.toDateString() === date.toDateString()
      );

      return {
        date,
        meals: dayPlan?.meals || {}
      };
    });
  };

  // Show loading state during plan generation
  if (isGeneratingPlan) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center animate-fade-in">
          <div className="loading-dots mb-6 text-blue-500">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Creating Your Meal Plan</h2>
          <p className="text-gray-600">This will take just a moment...</p>
          <div className="card mt-4 p-4 max-w-md mx-auto animate-bounce-in">
            <p className="text-blue-700 text-sm leading-relaxed">
              ✨ Analyzing your preferences<br />
              🍽️ Selecting balanced meals<br />
              📅 Creating your weekly schedule
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="text-lg font-semibold text-red-900 mb-2">Oops! Something went wrong</h3>
          <p className="text-red-700 text-sm mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }


  // Get user's selected meal types from plan or default
  const userMealTypes = currentPlan?.selectedMealTypes || ['breakfast', 'lunch', 'dinner'];

  // Show the new 3-day plan view
  return (
    <div className="min-h-screen bg-gray-50">
      {currentPlan ? (
        <ThreeDayPlanView userMealTypes={userMealTypes} />
      ) : (
        <div className="flex items-center justify-center min-h-screen">
          <div className="card p-8 text-center animate-fade-in max-w-md mx-auto">
            <Sparkles className="w-16 h-16 text-orange-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No meal plan yet</h3>
            <p className="text-gray-600 mb-6">Create your first meal plan to get started</p>
            <button 
              onClick={() => navigate('/onboarding')}
              className="btn btn-primary"
            >
              Create Meal Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanTab;