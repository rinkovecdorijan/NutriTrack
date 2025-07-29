import React from 'react';
import { CreditCard, Shield, Download, Trash2, User, Mail, Lock } from 'lucide-react';

const ProfileTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Your Account</h1>
        <p className="text-gray-600">Update your profile, billing, and account preferences</p>
      </div>

      {/* Account Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Plan */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Current Plan</h3>
              <button className="btn btn-secondary">Manage</button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">Pro</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Pro Plan</h4>
              <p className="text-sm text-gray-500">Active since 2024</p>
            </div>
          </div>
        </div>

        {/* Billing Information */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="card-title">Billing Information</h3>
              <button className="btn btn-secondary">Update</button>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Name</span>
              <span className="font-medium">John Doe</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Email</span>
              <span className="font-medium">john@example.com</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Payment Method</span>
              <div className="flex items-center space-x-2">
                <CreditCard className="w-4 h-4 text-gray-400" />
                <span className="font-medium">•••• 8870</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Profile Settings</h3>
            <p className="card-subtitle">Update your personal information</p>
          </div>
          
          <div className="space-y-4">
            <div className="action-card">
              <User className="action-icon" />
              <div>
                <h4 className="action-title">Personal Information</h4>
                <p className="action-description">Update name, email, and profile details</p>
              </div>
            </div>
            
            <div className="action-card">
              <Lock className="action-icon" />
              <div>
                <h4 className="action-title">Password & Security</h4>
                <p className="action-description">Change password and security settings</p>
              </div>
            </div>
            
            <div className="action-card">
              <Mail className="action-icon" />
              <div>
                <h4 className="action-title">Notifications</h4>
                <p className="action-description">Manage email and push notifications</p>
              </div>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Data Management</h3>
            <p className="card-subtitle">Export or delete your data</p>
          </div>
          
          <div className="space-y-4">
            <div className="action-card">
              <Download className="action-icon text-blue-600" />
              <div>
                <h4 className="action-title">Export Data</h4>
                <p className="action-description">Download all your nutrition data</p>
              </div>
            </div>
            
            <div className="action-card">
              <Shield className="action-icon text-green-600" />
              <div>
                <h4 className="action-title">Privacy Settings</h4>
                <p className="action-description">Control your data privacy preferences</p>
              </div>
            </div>
            
            <div className="action-card border-red-200 hover:border-red-300">
              <Trash2 className="action-icon text-red-600" />
              <div>
                <h4 className="action-title text-red-600">Delete Account</h4>
                <p className="action-description">Permanently delete your account and data</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
          <p className="card-subtitle">Your account activity over the last 30 days</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Profile updated</p>
                <p className="text-sm text-gray-500">You updated your nutrition goals</p>
              </div>
            </div>
            <span className="text-sm text-gray-500">2 days ago</span>
          </div>
          
          <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <Download className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Data exported</p>
                <p className="text-sm text-gray-500">You downloaded your nutrition data</p>
              </div>
            </div>
            <span className="text-sm text-gray-500">1 week ago</span>
          </div>
          
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Payment processed</p>
                <p className="text-sm text-gray-500">Monthly subscription renewed</p>
              </div>
            </div>
            <span className="text-sm text-gray-500">2 weeks ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTab;