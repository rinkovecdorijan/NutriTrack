import { Camera, Plus, Search, Zap, Target, TrendingUp } from 'lucide-react'

function QuickActions() {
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
    <div className="space-y-3">
      {/* Steps Tracker */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-pink-500" />
            <h3 className="font-semibold text-gray-900">Steps</h3>
          </div>
          <button className="text-gray-400 hover:text-gray-600">
            <span className="text-xs">Connect to track steps.</span>
          </button>
        </div>
      </div>

      {/* Exercise Tracker */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900">Exercise</h3>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">0 cal</span>
            <span className="text-sm text-gray-600">0:00 hr</span>
            <Plus className="w-5 h-5 text-blue-500 cursor-pointer hover:text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuickActions;