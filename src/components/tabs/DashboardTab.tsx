import { useEffect, useState } from 'react'
import { User, Settings, Plus } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import CalorieProgressCard from '../dashboard/CalorieProgressCard'
import TodaysMealsList from '../dashboard/TodaysMealsList'
import MacroBreakdown from '../dashboard/MacroBreakdown'
import QuickActions from '../dashboard/QuickActions'

function DashboardTab() {
  const { user } = useAuthStore()
  const [currentDate, setCurrentDate] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date())
    }, 60000)

    return () => clearInterval(timer)
  }, [])

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
  }

  const getGreeting = () => {
    const hour = currentDate.getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {getGreeting()}{user?.user_metadata?.first_name ? `, ${user.user_metadata.first_name}` : ''}
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                {formatDate(currentDate)}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="p-2 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">
                <Plus size={20} className="text-blue-600" />
              </button>
              <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                <Settings size={20} className="text-gray-600" />
              </button>
              <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                <User size={20} className="text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        <CalorieProgressCard />
        <TodaysMealsList />
        <MacroBreakdown />
        <QuickActions />
      </div>
    </div>
  )
}

export default DashboardTab