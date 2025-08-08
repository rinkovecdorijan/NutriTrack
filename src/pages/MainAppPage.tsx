import { useState } from 'react'
import { BookOpenCheck, LayoutDashboard, BookOpen } from 'lucide-react'
import PlanTab from '../components/tabs/PlanTab'
import DashboardTab from '../components/tabs/DashboardTab'
import MealsTab from '../components/tabs/MealsTab'

type TabType = 'dashboard' | 'plan' | 'recipes'

function MainAppPage() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')

  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'plan' as const, label: 'Meal Plan', icon: BookOpenCheck },
    { id: 'recipes' as const, label: 'Recipes', icon: BookOpen },
  ]

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'plan':
        return <PlanTab />
      case 'dashboard':
        return <DashboardTab />
      case 'recipes':
        return <MealsTab />
      default:
        return <DashboardTab />
    }
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex justify-start items-center gap-2 max-w-3xl mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} className={`mr-2 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {renderActiveTab()}
      </div>
    </div>
  )
}

export default MainAppPage