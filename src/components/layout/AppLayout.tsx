import React, { useState } from 'react';
import { Home, Calendar, MessageCircle, User, Settings, Bell, Search, LogOut } from 'lucide-react';
import Logo from '../common/Logo';
import DashboardTab from '../tabs/DashboardTab';
import CalendarTab from '../tabs/CalendarTab';
import ChatTab from '../tabs/ChatTab';
import ProfileTab from '../tabs/ProfileTab';
import SettingsTab from '../tabs/SettingsTab';

type ActiveTab = 'dashboard' | 'calendar' | 'chat' | 'profile' | 'settings';

interface NavigationItem {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
}

const AppLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Home className="nav-icon" />
    },
    {
      id: 'calendar',
      label: 'Calendar',
      icon: <Calendar className="nav-icon" />
    },
    {
      id: 'chat',
      label: 'AI Coach',
      icon: <MessageCircle className="nav-icon" />
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <User className="nav-icon" />
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="nav-icon" />
    }
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab />;
      case 'calendar':
        return <CalendarTab />;
      case 'chat':
        return <ChatTab />;
      case 'profile':
        return <ProfileTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <DashboardTab />;
    }
  };

  return (
    <div className="app-container">
      {/* Professional Header */}
      <header className="app-header">
        <div className="flex items-center justify-between h-full px-6">
          {/* Logo */}
          <Logo size="sm" />
          
          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search foods, recipes..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
              />
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center space-x-4">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white text-sm font-semibold">J</span>
              </div>
              <span className="text-sm font-medium text-gray-700">John Doe</span>
            </div>
          </div>
        </div>
      </header>

      {/* Modern Sidebar */}
      <aside className="app-sidebar">
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-gray-100">
            <Logo size="md" />
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6">
            <div className="space-y-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`nav-item w-full ${activeTab === item.id ? 'active' : ''}`}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="p-6 border-t border-gray-100">
            <button className="flex items-center w-full px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-all duration-200">
              <LogOut className="w-5 h-5 mr-3" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="app-main">
        <div className="animate-fade-in">
          {renderActiveTab()}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;