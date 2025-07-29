import React, { useState } from 'react';
import BottomNavigation from '../navigation/BottomNavigation';
import DashboardTab from '../tabs/DashboardTab';
import CalendarTab from '../tabs/CalendarTab';
import ChatTab from '../tabs/ChatTab';

type ActiveTab = 'calendar' | 'dashboard' | 'chat';

const AppLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'calendar':
        return <CalendarTab />;
      case 'dashboard':
        return <DashboardTab />;
      case 'chat':
        return <ChatTab />;
      default:
        return <DashboardTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content Area */}
      <main className="pb-20"> {/* Bottom padding for fixed navigation */}
        <div className="animate-scale-in">
          {renderActiveTab()}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />
    </div>
  );
};

export default AppLayout;