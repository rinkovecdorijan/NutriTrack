import React from 'react';
import { Home, Calendar, ChefHat, TrendingUp, User, Plus } from 'lucide-react';

type TabId = 'home' | 'plan' | 'meals' | 'progress' | 'profile';

interface BottomNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onFabClick?: () => void;
}

interface NavTab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
  onFabClick,
}) => {
  const tabs: NavTab[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home size={24} />,
    },
    {
      id: 'plan',
      label: 'Plan',
      icon: <Calendar size={24} />,
    },
    {
      id: 'meals',
      label: 'Meals',
      icon: <ChefHat size={24} />,
    },
    {
      id: 'progress',
      label: 'Progress',
      icon: <TrendingUp size={24} />,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User size={24} />,
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Solid Modern Navigation Bar */}
      <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-2xl">
        <div className="flex items-center justify-around px-4 py-2 max-w-md mx-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center min-w-[64px] py-3 px-2 rounded-2xl transition-all duration-300 relative ${
                activeTab === tab.id
                  ? 'text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-orange-500'
              }`}
            >
              {/* Active background with gradient */}
              {activeTab === tab.id && (
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg animate-scale-in" />
              )}
              
              {/* Icon with enhanced styling */}
              <div className={`relative z-10 transition-all duration-300 ${
                activeTab === tab.id ? 'scale-110 drop-shadow-sm' : 'scale-100'
              }`}>
                {React.cloneElement(tab.icon as React.ReactElement, {
                  size: activeTab === tab.id ? 26 : 24,
                  strokeWidth: activeTab === tab.id ? 2.5 : 2
                })}
              </div>
              
              {/* Label with better typography */}
              <span className={`relative z-10 text-xs font-semibold mt-1 transition-all duration-300 ${
                activeTab === tab.id ? 'opacity-100 font-bold' : 'opacity-70'
              }`}>
                {tab.label}
              </span>
              
              {/* Active indicator dot */}
              {activeTab === tab.id && (
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-orange-300 rounded-full animate-pulse" />
              )}
            </button>
          ))}
        </div>
        
        {/* Bottom safe area for iPhone */}
        <div className="h-safe-area-inset-bottom bg-inherit" />
      </div>

      {/* Enhanced Floating Action Button */}
      {onFabClick && (
        <div className="absolute bottom-24 right-6">
          <button
            onClick={onFabClick}
            className="relative w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transform transition-all duration-300 hover:scale-110 active:scale-95 group"
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              boxShadow: '0 12px 40px rgba(249, 115, 22, 0.5), 0 4px 12px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* Animated background ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400 to-orange-700 opacity-0 group-hover:opacity-20 transition-opacity duration-300 animate-pulse" />
            
            {/* Plus icon with rotation effect */}
            <Plus size={32} className="text-white relative z-10 transition-transform duration-300 group-hover:rotate-90" strokeWidth={3} />
            
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-full bg-orange-500 opacity-30 blur-md scale-125 animate-pulse" />
          </button>
        </div>
      )}
    </div>
  );
};

export default BottomNavigation;