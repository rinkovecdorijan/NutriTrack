import React, { useState } from 'react';
import { Moon, Sun, Globe, Scale, Bell, Shield, Smartphone } from 'lucide-react';

const SettingsTab: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [units, setUnits] = useState('metric');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Customize your NutriTrack experience</p>
      </div>

      {/* Appearance Settings */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Appearance</h3>
          <p className="card-subtitle">Customize how NutriTrack looks</p>
        </div>
        
        <div className="space-y-4">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {darkMode ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-600" />}
              <div>
                <h4 className="font-medium text-gray-900">Dark Mode</h4>
                <p className="text-sm text-gray-500">Switch between light and dark themes</p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                darkMode ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Units & Measurements */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Units & Measurements</h3>
          <p className="card-subtitle">Choose your preferred measurement system</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Scale className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">Measurement System</h4>
              <p className="text-sm text-gray-500">Weight, height, and distance units</p>
            </div>
            <select
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="input w-32"
            >
              <option value="metric">Metric</option>
              <option value="imperial">Imperial</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Notifications</h3>
          <p className="card-subtitle">Manage your notification preferences</p>
        </div>
        
        <div className="space-y-4">
          {/* Push Notifications */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <div>
                <h4 className="font-medium text-gray-900">Push Notifications</h4>
                <p className="text-sm text-gray-500">Receive notifications about meals and goals</p>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                notifications ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Email Notifications */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Globe className="w-5 h-5 text-gray-600" />
              <div>
                <h4 className="font-medium text-gray-900">Email Updates</h4>
                <p className="text-sm text-gray-500">Weekly summaries and tips via email</p>
              </div>
            </div>
            <button className="btn btn-secondary">Configure</button>
          </div>
        </div>
      </div>

      {/* Privacy & Security */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Privacy & Security</h3>
          <p className="card-subtitle">Control your data and privacy settings</p>
        </div>
        
        <div className="space-y-4">
          <div className="action-card">
            <Shield className="action-icon text-green-600" />
            <div className="flex-1">
              <h4 className="action-title">Data Privacy</h4>
              <p className="action-description">Review what data we collect and how it's used</p>
            </div>
            <button className="btn btn-secondary">Review</button>
          </div>
          
          <div className="action-card">
            <Smartphone className="action-icon text-blue-600" />
            <div className="flex-1">
              <h4 className="action-title">Connected Apps</h4>
              <p className="action-description">Manage integrations with fitness apps</p>
            </div>
            <button className="btn btn-secondary">Manage</button>
          </div>
        </div>
      </div>

      {/* Goal Settings */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Nutrition Goals</h3>
          <p className="card-subtitle">Update your daily nutrition targets</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Daily Calories</label>
            <input type="number" defaultValue="2000" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Protein (g)</label>
            <input type="number" defaultValue="150" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Carbs (g)</label>
            <input type="number" defaultValue="250" className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fat (g)</label>
            <input type="number" defaultValue="67" className="input" />
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button className="btn btn-primary">Save Changes</button>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Advanced</h3>
          <p className="card-subtitle">Advanced features and experimental options</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Beta Features</h4>
              <p className="text-sm text-gray-500">Try new features before they're released</p>
            </div>
            <button className="btn btn-secondary">Join Beta</button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Data Sync</h4>
              <p className="text-sm text-gray-500">Automatically sync with cloud backup</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-green-600">✓ Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;