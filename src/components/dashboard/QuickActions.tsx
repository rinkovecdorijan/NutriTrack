import React from 'react';
import { Camera, Plus, Search, Zap } from 'lucide-react';

const QuickActions: React.FC = () => {
  const handleCameraAdd = () => {
    // TODO: Implement camera food scanning
    console.log('Open camera for food scanning');
  };

  const handleQuickAdd = () => {
    // TODO: Implement quick add food modal
    console.log('Open quick add food modal');
  };

  const handleSearchFood = () => {
    // TODO: Implement food search
    console.log('Open food search');
  };

  const handleAISuggestion = () => {
    // TODO: Implement AI meal suggestion
    console.log('Get AI meal suggestion');
  };

  const actions = [
    {
      id: 'camera',
      label: 'Scan Food',
      icon: Camera,
      color: 'var(--color-primary-green)',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      onClick: handleCameraAdd,
    },
    {
      id: 'quick-add',
      label: 'Quick Add',
      icon: Plus,
      color: 'var(--color-primary-orange)',
      bgColor: 'rgba(245, 158, 11, 0.1)',
      onClick: handleQuickAdd,
    },
    {
      id: 'search',
      label: 'Search',
      icon: Search,
      color: 'var(--color-primary-blue)',
      bgColor: 'rgba(30, 64, 175, 0.1)',
      onClick: handleSearchFood,
    },
    {
      id: 'ai',
      label: 'AI Suggest',
      icon: Zap,
      color: 'var(--color-success)',
      bgColor: 'rgba(5, 150, 105, 0.1)',
      onClick: handleAISuggestion,
    },
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          
          return (
            <button
              key={action.id}
              onClick={action.onClick}
              className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-transparent hover:border-gray-200 transition-all duration-200 group"
              style={{ backgroundColor: action.bgColor }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200"
                style={{ backgroundColor: action.color }}
              >
                <Icon size={20} className="text-white" />
              </div>
              
              <span 
                className="text-sm font-medium"
                style={{ color: action.color }}
              >
                {action.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pro Tip */}
      <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-100">
        <div className="flex items-start space-x-2">
          <Zap size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm">
            <span className="font-medium text-green-800">Pro tip:</span>
            <span className="text-green-700 ml-1">
              Use the camera to scan food labels for instant nutrition info!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;