import React from 'react';
import { Calendar, Home, Bot } from 'lucide-react';
import { TabConfig } from '../../types/nutrition';

interface BottomNavigationProps {
  activeTab: 'calendar' | 'dashboard' | 'chat';
  onTabChange: (tab: 'calendar' | 'dashboard' | 'chat') => void;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs: TabConfig[] = [
    {
      id: 'calendar',
      label: 'Calendar',
      icon: Calendar,
      component: () => null, // Will be set by parent
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Home,
      component: () => null, // Will be set by parent
    },
    {
      id: 'chat',
      label: 'AI Bot',
      icon: Bot,
      component: () => null, // Will be set by parent
    },
  ];

  return (
    <nav className="bottom-nav">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              className={`nav-tab ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              aria-label={tab.label}
              aria-selected={isActive}
            >
              <Icon 
                size={24} 
                className={`mb-1 transition-transform duration-200 ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
              <span className={`text-xs font-medium ${
                isActive ? 'font-semibold' : 'font-normal'
              }`}>
                {tab.label}
              </span>
              
              {/* Active indicator */}
              {isActive && (
                <div 
                  className="absolute -top-px left-1/2 transform -translate-x-1/2 w-8 h-1 rounded-full transition-all duration-300"
                  style={{ backgroundColor: 'var(--color-primary-green)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;