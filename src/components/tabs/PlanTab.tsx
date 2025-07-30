import React, { useState, useEffect } from 'react';
import { Calendar, Sparkles, Plus } from 'lucide-react';
import MealPlanOnboarding from '../onboarding/MealPlanOnboarding';
import WeeklyMealCalendar from '../calendar/WeeklyMealCalendar';
import useCostEffectiveMealPlanner from '../../hooks/useCostEffectiveMealPlanner';

const PlanTab: React.FC = () => {
  const {
    hasCompletedOnboarding,
    currentPlan,
    isGeneratingPlan,
    error,
    generateMealPlan,
    loadExistingPlan,
    checkOnboardingStatus
  } = useCostEffectiveMealPlanner();

  const [currentWeek, setCurrentWeek] = useState(new Date());

  // Check onboarding status on component mount
  useEffect(() => {
    checkOnboardingStatus().then(hasCompleted => {
      if (hasCompleted) {
        loadExistingPlan();
      }
    });
  }, [checkOnboardingStatus, loadExistingPlan]);

  const handleOnboardingComplete = async (data: any) => {
    await generateMealPlan(data);
  };

  const handleOnboardingSkip = () => {
    // Show calendar with empty state
    // In the future, we could add a quick meal picker here
  };

  const handleMealClick = (meal: any, date: Date, mealType: string) => {
    // Open meal details modal or edit meal
    console.log('Meal clicked:', meal, date, mealType);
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Creating Your Meal Plan</h2>
          <p className="text-gray-600">This will take just a moment...</p>
          <div className="mt-4 bg-blue-50 rounded-lg p-4 max-w-md">
            <p className="text-blue-700 text-sm">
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

  // Show onboarding for new users
  if (!hasCompletedOnboarding) {
    return (
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="text-center pt-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Meal Planner! 🍽️</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Let's create your personalized meal plan in just 30 seconds. 
            Tell us what you like, and we'll handle the rest!
          </p>
        </div>

        <MealPlanOnboarding 
          onComplete={handleOnboardingComplete}
          onSkip={handleOnboardingSkip}
        />
      </div>
    );
  }

  // Show calendar view for users with existing plans
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Your Meal Plan</h1>
          <p className="text-gray-500 text-sm mt-1">
            {currentPlan ? `${currentPlan.avgDailyCalories} avg calories/day` : 'Personalized for your goals'}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors">
            <Calendar className="w-4 h-4" />
            <span>Week View</span>
          </button>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" />
            <span>New Plan</span>
          </button>
        </div>
      </div>

      {/* Calendar */}
      {currentPlan ? (
        <WeeklyMealCalendar
          weekData={getWeekData()}
          onMealClick={handleMealClick}
          onAddMeal={handleAddMeal}
          onWeekChange={handleWeekChange}
          currentWeek={currentWeek}
        />
      ) : (
        <div className="text-center py-12">
          <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No meal plan yet</h3>
          <p className="text-gray-600 mb-6">Create your first meal plan to get started</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create Meal Plan
          </button>
        </div>
      )}
    </div>
  );
};

export default PlanTab;