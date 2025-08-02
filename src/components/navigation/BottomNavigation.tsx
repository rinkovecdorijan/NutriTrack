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
      {/* Modern Navigation Bar */}
      <div className="mx-4 mb-4 rounded-2xl shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-around px-2 py-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center min-w-[60px] py-2 px-3 rounded-xl transition-all duration-300 ${
                activeTab === tab.id
                  ? 'text-orange-500 bg-orange-50 dark:bg-orange-900/20'
                  : 'text-gray-600 dark:text-gray-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10'
              }`}
            >
              <div className={`transition-transform duration-300 ${
                activeTab === tab.id ? 'scale-110' : 'scale-100'
              }`}>
                {tab.icon}
              </div>
              <span className={`text-xs font-medium mt-1 transition-all duration-300 ${
                activeTab === tab.id ? 'opacity-100' : 'opacity-60'
              }`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Action Button */}
      {onFabClick && (
        <button
          onClick={onFabClick}
          className="absolute bottom-20 right-6 w-14 h-14 rounded-full shadow-xl flex items-center justify-center transform transition-all duration-300 hover:scale-110 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            boxShadow: '0 8px 32px rgba(249, 115, 22, 0.4)',
          }}
        >
          <Plus size={28} className="text-white" />
        </button>
      )}
    </div>
  );
};

export default BottomNavigation;