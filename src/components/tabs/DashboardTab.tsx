import React from 'react';
import { Target, CheckCircle, Clock, RefreshCw, TrendingUp, Footprints, Droplets, Activity } from 'lucide-react';
import useDashboard from '../../hooks/useDashboard';

const DashboardTab: React.FC = () => {
  const {
    activeMealPlan,
    healthMetrics,
    isLoading,
    error,
    lastUpdated,
    completeMeal,
    uncompleteMeal,
    refresh
  } = useDashboard();

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  const getMealEmoji = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return '🍳';
      case 'lunch': return '🥗';
      case 'dinner': return '🍽️';
      case 'snack': return '🍎';
      default: return '🍴';
    }
  };

  const getNextMeal = () => {
    if (!activeMealPlan?.today_meals) return null;
    return activeMealPlan.today_meals.find(meal => !meal.is_completed);
  };

  const getTodayCalories = () => {
    if (!activeMealPlan?.today_meals) return { consumed: 0, total: 0 };
    
    const consumed = activeMealPlan.today_meals
      .filter(meal => meal.is_completed)
      .reduce((sum, meal) => sum + meal.calories, 0);
    
    const total = activeMealPlan.today_meals
      .reduce((sum, meal) => sum + meal.calories, 0);
    
    return { consumed, total };
  };

  const nextMeal = getNextMeal();
  const todayCalories = getTodayCalories();
  const caloriePercentage = todayCalories.total > 0 ? 
    Math.round((todayCalories.consumed / todayCalories.total) * 100) : 0;

  if (isLoading && !activeMealPlan) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh */}
      <div className="text-center pt-4">
        <div className="flex items-center justify-center space-x-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Today's Progress</h1>
            <p className="text-gray-500 text-sm">{currentDate}</p>
          </div>
          <button
            onClick={refresh}
            disabled={isLoading}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        {lastUpdated && (
          <p className="text-xs text-gray-400 mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Meal Plan Progress */}
      {activeMealPlan ? (
        <>
          {/* Daily Goal Progress */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Daily Nutrition Goal</h2>
                <p className="text-sm text-gray-500">
                  {activeMealPlan.name} • {todayCalories.total} calories planned
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">{caloriePercentage}%</div>
                <div className="text-xs text-gray-500">Complete</div>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full transition-all duration-700" 
                style={{ width: `${Math.min(caloriePercentage, 100)}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-gray-600">{todayCalories.consumed} calories consumed</span>
              <span className={todayCalories.total - todayCalories.consumed > 0 ? 'text-orange-600' : 'text-green-600'}>
                {todayCalories.total - todayCalories.consumed > 0 
                  ? `${todayCalories.total - todayCalories.consumed} remaining`
                  : 'Goal completed!'
                }
              </span>
            </div>
          </div>

          {/* Next Meal */}
          {nextMeal && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Next Meal</h3>
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              
              <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
                <div className="text-3xl">{getMealEmoji(nextMeal.meal_type)}</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{nextMeal.name}</h4>
                  <p className="text-sm text-gray-600 capitalize">
                    {nextMeal.meal_type} • {nextMeal.calories} calories
                  </p>
                  {nextMeal.planned_time && (
                    <p className="text-xs text-blue-600 mt-1">
                      Planned for {nextMeal.planned_time}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-3 mt-4">
                <button 
                  onClick={() => completeMeal(nextMeal.id)}
                  className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                >
                  ✓ Mark as Eaten
                </button>
                <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                  Change Meal
                </button>
              </div>
            </div>
          )}

          {/* Today's Meal Plan */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Meals</h3>
            
            {activeMealPlan.today_meals.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-500">No meals planned for today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeMealPlan.today_meals.map((meal) => (
                  <div 
                    key={meal.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      meal.is_completed 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {meal.is_completed ? (
                        <button
                          onClick={() => uncompleteMeal(meal.id)}
                          className="text-green-600 hover:text-green-700"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => completeMeal(meal.id)}
                          className="w-5 h-5 rounded-full border-2 border-gray-400 hover:border-green-500 flex items-center justify-center transition-colors"
                        >
                          <div className="w-2 h-2 bg-gray-400 rounded-full opacity-0 hover:opacity-100 transition-opacity"></div>
                        </button>
                      )}
                      <div>
                        <div className="font-medium text-gray-900 capitalize">
                          {meal.meal_type}
                        </div>
                        <div className="text-sm text-gray-600">{meal.name}</div>
                        {meal.completed_at && (
                          <div className="text-xs text-green-600">
                            Completed at {new Date(meal.completed_at).toLocaleTimeString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className={`text-sm font-medium ${
                      meal.is_completed ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {meal.calories} cal
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weekly Progress */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {activeMealPlan.weekly_stats.adherence_rate}%
                </div>
                <div className="text-sm text-gray-600">Adherence Rate</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {activeMealPlan.weekly_stats.total_completed}
                </div>
                <div className="text-sm text-gray-600">Meals Completed</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round(activeMealPlan.weekly_stats.calories_consumed)}
                </div>
                <div className="text-sm text-gray-600">Calories This Week</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {activeMealPlan.weekly_stats.streak_days}
                </div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Weekly Goal Progress</span>
                <span>{activeMealPlan.weekly_stats.total_completed}/{activeMealPlan.weekly_stats.total_planned}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${activeMealPlan.weekly_stats.adherence_rate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* No Active Plan */
        <div className="card p-8 text-center">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Meal Plan</h3>
          <p className="text-gray-600 mb-4">Create a meal plan to start tracking your progress</p>
          <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Create Meal Plan
          </button>
        </div>
      )}

      {/* Health Metrics */}
      {healthMetrics && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Metrics</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <Footprints className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-blue-600">
                {healthMetrics.steps_today.toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">Steps Today</div>
              <div className="text-xs text-gray-500 mt-1">
                Goal: {healthMetrics.steps_goal.toLocaleString()}
              </div>
            </div>
            
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <Activity className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-red-600">
                {healthMetrics.calories_burned}
              </div>
              <div className="text-xs text-gray-600">Calories Burned</div>
              <div className="text-xs text-gray-500 mt-1">
                Active: {healthMetrics.active_minutes}min
              </div>
            </div>
            
            <div className="text-center p-3 bg-cyan-50 rounded-lg">
              <Droplets className="w-6 h-6 text-cyan-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-cyan-600">
                {healthMetrics.water_intake}
              </div>
              <div className="text-xs text-gray-600">Glasses Water</div>
              <div className="text-xs text-gray-500 mt-1">
                Goal: 8 glasses
              </div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-purple-600">
                {healthMetrics.weight}kg
              </div>
              <div className="text-xs text-gray-600">Current Weight</div>
              <div className="text-xs text-gray-500 mt-1">
                Stable
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="text-center pb-6">
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors">
            <Target className="w-4 h-4 inline mr-2" />
            View Full Plan
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;