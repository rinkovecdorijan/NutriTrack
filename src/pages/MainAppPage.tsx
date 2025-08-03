import { useState } from 'react'
import { Calendar, Home, Bot } from 'lucide-react'
import PlanTab from '../components/tabs/PlanTab'
import DashboardTab from '../components/tabs/DashboardTab'
import MealsTab from '../components/tabs/MealsTab'

type TabType = 'plan' | 'dashboard' | 'meals'

function MainAppPage() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')

  const tabs = [
    { id: 'plan' as const, label: 'Plan', icon: Calendar },
    { id: 'dashboard' as const, label: 'Today', icon: Home },
    { id: 'meals' as const, label: 'Meals', icon: Bot },
  ]

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'plan':
        return <PlanTab />
      case 'dashboard':
        return <DashboardTab />
      case 'meals':
        return <MealsTab />
      default:
        return <DashboardTab />
    }
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {renderActiveTab()}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon 
                  size={24} 
                  className={`mb-1 ${isActive ? 'text-blue-600' : 'text-gray-500'}`}
                />
                <span className={`text-xs font-medium ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default MainAppPage