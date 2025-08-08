import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, ChefHat, User, Settings, Bell, ChevronDown, LogOut, Moon, Sun, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useTheme } from '../../contexts/ThemeContext';
import Logo from '../common/Logo';
import PlanTab from '../tabs/PlanTab';
import DashboardTab from '../tabs/DashboardTab';
import MealsTab from '../tabs/MealsTab';
import ProfileTab from '../tabs/ProfileTab';
import SettingsTab from '../tabs/SettingsTab';
import toast from 'react-hot-toast';

type ActiveTab = 'dashboard' | 'plan' | 'recipes' | 'profile' | 'settings';

interface NavigationItem {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
}

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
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
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      id: 'plan',
      label: 'Meal Plan',
      icon: <CalendarDays className="w-5 h-5" />
    },
    {
      id: 'recipes',
      label: 'Recipes',
      icon: <ChefHat className="w-5 h-5" />
    }
  ];

  const renderTabContent = () => {
    const tabs = [
      { id: 'dashboard', component: <DashboardTab /> },
      { id: 'plan', component: <PlanTab /> },
      { id: 'recipes', component: <MealsTab /> },
      { id: 'profile', component: <ProfileTab /> },
      { id: 'settings', component: <SettingsTab /> }
    ];

    return (
      <div className="relative">
        {tabs.map(({ id, component }) => (
          <div
            key={id}
            className={`${
              activeTab === id 
                ? 'block animate-fade-in' 
                : 'hidden'
            }`}
          >
            {component}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="app-container">
      {/* Top Navigation Header */}
      <header className="app-header">
        <div className="flex items-center justify-between h-full px-4 md:px-8 max-w-[1400px] mx-auto">
          {/* Logo */}
          <Logo size="sm" />
          
          {/* Main Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-chip ${activeTab === item.id ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Compact nav for small screens */}
          <nav className="md:hidden">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as ActiveTab)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {navigationItems.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </nav>

          {/* Profile Section */}
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              ) : (
                <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              )}
            </button>

            <button className="relative p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-300">
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full"></span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center space-x-3 p-2 rounded-full border border-gray-200 hover:shadow-sm transition"
              >
                <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {getUserInitials(user?.user_metadata?.name, user?.email)}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="text-sm font-semibold text-gray-900">{user?.user_metadata?.name || 'User'}</div>
                    <div className="text-xs text-gray-500">{user?.email || 'user@example.com'}</div>
                  </div>
                  <button
                    onClick={() => { navigate('/profile'); setShowProfileDropdown(false); }}
                    className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <User className="w-4 h-4 mr-3" /> Profile
                  </button>
                  <button
                    onClick={() => { setActiveTab('settings'); setShowProfileDropdown(false); }}
                    className="w-full flex items-center px-4 py-2 text-left text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <Settings className="w-4 h-4 mr-3" /> Settings
                  </button>
                  <hr className="my-2" />
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center px-4 py-2 text-left text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4 mr-3" /> Sign Out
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