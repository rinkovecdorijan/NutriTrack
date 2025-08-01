import React from 'react';
import ModernDashboard from '../dashboard/ModernDashboard';
import useDashboard from '../../hooks/useDashboard';

const DashboardTab: React.FC = () => {
  const {
    activeMealPlan,
    isLoading
  } = useDashboard();

  // Get user's selected meal types from plan or default
  const userMealTypes = activeMealPlan?.selectedMealTypes || ['breakfast', 'lunch', 'dinner'];

  if (isLoading && !activeMealPlan) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="loading-dots text-orange-500">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    );
  }

  return (
    <ModernDashboard userMealTypes={userMealTypes} />
  );
};

export default DashboardTab;