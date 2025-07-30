import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Home, ChefHat, User, Settings, Bell, ChevronDown, LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import Logo from '../common/Logo';
import PlanTab from '../tabs/PlanTab';
import DashboardTab from '../tabs/DashboardTab';
import MealsTab from '../tabs/MealsTab';
import ProfileTab from '../tabs/ProfileTab';
import SettingsTab from '../tabs/SettingsTab';
import toast from 'react-hot-toast';

type ActiveTab = 'plan' | 'dashboard' | 'meals' | 'profile' | 'settings';

interface NavigationItem {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
}

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Failed to sign out');
    } else {
      toast.success('Signed out successfully');
      navigate('/', { replace: true });
    }
    setShowProfileDropdown(false);
  };

  const getUserInitials = (name?: string, email?: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (email) {
      return email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  const navigationItems: NavigationItem[] = [
    {
      id: 'plan',
      label: 'Plan',
      icon: <Calendar className="w-5 h-5" />
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Home className="w-5 h-5" />
    },
    {
      id: 'meals',
      label: 'Meals',
      icon: <ChefHat className="w-5 h-5" />
    }
  ];

  const renderTabContent = () => {
    return (
      <>
        <div className={activeTab === 'plan' ? 'block' : 'hidden'}>
          <PlanTab />
        </div>
        <div className={activeTab === 'dashboard' ? 'block' : 'hidden'}>
          <DashboardTab />
        </div>
        <div className={activeTab === 'meals' ? 'block' : 'hidden'}>
          <MealsTab />
        </div>
        <div className={activeTab === 'profile' ? 'block' : 'hidden'}>
          <ProfileTab />
        </div>
        <div className={activeTab === 'settings' ? 'block' : 'hidden'}>
          <SettingsTab />
        </div>
      </>
    );
  };

  return (
    <div className="app-container">
      {/* Horizontal Navigation Header */}
      <header className="app-header">
        <div className="flex items-center justify-between h-full px-8 max-w-7xl mx-auto">
          {/* Logo */}
          <Logo size="sm" />
          
          {/* Main Navigation */}
          <nav className="flex items-center space-x-8">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Profile Section */}
          <div className="flex items-center space-x-4">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>
            
            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {getUserInitials(user?.user_metadata?.name, user?.email)}
                  </span>
                </div>
                <div className="text-left hidden md:block">
                  <div className="text-sm font-medium text-gray-900">
                    {user?.user_metadata?.name || 'User'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user?.email || 'user@example.com'}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Profile Dropdown */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowProfileDropdown(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <User className="w-4 h-4 mr-3" />
                    <span>Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('settings');
                      setShowProfileDropdown(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    <span>Settings</span>
                  </button>
                  <hr className="my-2 border-gray-100" />
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="app-main">
        <div className="animate-fade-in">
          {renderTabContent()}
        </div>
      </main>

      {/* Overlay to close dropdown */}
      {showProfileDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowProfileDropdown(false)}
        />
      )}
    </div>
  );
};

export default AppLayout;