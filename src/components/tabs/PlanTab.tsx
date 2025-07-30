import React, { useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
import IngredientWizard from '../wizard/IngredientWizard';
import TraditionalPlanning from '../planning/TraditionalPlanning';

type PlanningMode = 'traditional' | 'what-i-have';

const PlanTab: React.FC = () => {
  const [planningMode, setPlanningMode] = useState<PlanningMode>('traditional');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center pt-4">
        <h1 className="text-2xl font-semibold text-gray-900">Create Your Meal Plan</h1>
        <p className="text-gray-500 text-sm mt-1">Plan your meals with AI-powered suggestions</p>
      </div>

      {/* Planning Mode Selection */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Your Planning Method</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Traditional Planning */}
          <button
            onClick={() => setPlanningMode('traditional')}
            className={`p-6 rounded-xl border-2 transition-all text-left ${
              planningMode === 'traditional'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-3 mb-3">
              <Sparkles className="w-6 h-6 text-blue-500" />
              <h3 className="font-semibold text-gray-900">AI-Powered Planning</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Get personalized meal suggestions based on your preferences and goals
            </p>
          </button>

          {/* What I Have Planning */}
          <button
            onClick={() => setPlanningMode('what-i-have')}
            className={`p-6 rounded-xl border-2 transition-all text-left ${
              planningMode === 'what-i-have'
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-3 mb-3">
              <Camera className="w-6 h-6 text-green-500" />
              <h3 className="font-semibold text-gray-900">Use What I Have</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Take a photo of your ingredients and get instant meal suggestions
            </p>
          </button>
        </div>
      </div>

      {/* Planning Interface */}
      {planningMode === 'traditional' ? (
        <TraditionalPlanningInterface />
      ) : (
        <WhatIHaveInterface />
      )}
    </div>
  );
};

const TraditionalPlanningInterface: React.FC = () => {
  return <TraditionalPlanning />;
};

const WhatIHaveInterface: React.FC = () => {
  return <IngredientWizard />;
};

export default PlanTab;