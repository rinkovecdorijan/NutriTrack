import React from 'react';
import ModernMealsView from '../meals/ModernMealsView';
import useProgressiveMeals from '../../hooks/useProgressiveMeals';
import { useAuthStore } from '../../stores/authStore';

const MealsTab: React.FC = () => {
  const { user } = useAuthStore();
  const { isLoading } = useProgressiveMeals();

  // Get user's selected meal types from profile or default
  const userMealTypes = user?.user_metadata?.selectedMealTypes || ['breakfast', 'lunch', 'dinner'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center animate-fade-in">
          <div className="loading-dots mb-4 text-orange-500">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p className="text-gray-600">Loading your meals...</p>
        </div>
      </div>
    );
  }

  return <ModernMealsView userMealTypes={userMealTypes} />;
};

export default MealsTab;