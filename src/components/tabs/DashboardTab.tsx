import { useEffect, useMemo, useState } from 'react'
import { Activity, Flame, Footprints, Utensils, Droplets, Sparkles } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

function Ring({ percent }: { percent: number }) {
  const size = 180
  const strokeWidth = 12
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dash = circumference * Math.min(1, Math.max(0, percent / 100))

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={radius} strokeWidth={strokeWidth} className="text-gray-200" stroke="currentColor" fill="none" />
      <circle cx={size/2} cy={size/2} r={radius} strokeWidth={strokeWidth} strokeLinecap="round"
        className="text-emerald-500 transition-all duration-500" strokeDasharray={`${dash} ${circumference}`} stroke="currentColor" fill="none" />
    </svg>
  )
}

function DashboardTab() {
  const { user } = useAuthStore()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  const greeting = useMemo(() => {
    const h = now.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }, [now])

  // Demo data (replace with real)
  const target = 1650
  const consumed = 1420
  const remaining = Math.max(0, target - consumed)
  const percent = Math.min(100, Math.round((consumed / target) * 100))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">{greeting}{user?.user_metadata?.first_name ? `, ${user.user_metadata.first_name}` : ''}</h1>
            <p className="text-gray-500 mt-1">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium"><Sparkles className="w-4 h-4 mr-1"/>AI Coach Ready</span>
          </div>
        </div>
      </div>

      {/* Calorie Ring */}
      <div className="px-6">
        <div className="max-w-6xl mx-auto bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div className="grid md:grid-cols-[240px,1fr] gap-8 items-center">
            <div className="relative mx-auto">
              <Ring percent={percent} />
              <div className="absolute inset-0 flex flex-col items-center justify-center rotate-90">
                <div className="text-3xl font-extrabold text-emerald-600">{remaining}</div>
                <div className="text-xs uppercase tracking-wide text-gray-500">Remaining</div>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-gray-100 bg-emerald-50">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold"><Flame className="w-4 h-4"/> Goal</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">{target}</div>
              </div>
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="flex items-center gap-2 text-gray-700 font-semibold"><Utensils className="w-4 h-4"/> Food</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">{consumed}</div>
              </div>
              <div className="p-4 rounded-xl border border-gray-100 bg-blue-50">
                <div className="flex items-center gap-2 text-blue-700 font-semibold"><Footprints className="w-4 h-4"/> Exercise</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">0</div>
              </div>
            </div>
          </div>
          <div className="mt-4 text-center text-emerald-700 text-sm font-medium">You're on track for your goals!</div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="px-6 mt-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-4">
          <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-gray-700">Steps</div>
              <Activity className="w-4 h-4 text-emerald-600"/>
            </div>
            <div className="text-2xl font-bold mt-2 text-gray-900">7,245</div>
            <div className="text-xs text-gray-500">72% of 10,000</div>
          </div>
          <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-gray-700">Water</div>
              <Droplets className="w-4 h-4 text-blue-600"/>
            </div>
            <div className="text-2xl font-bold mt-2 text-gray-900">1.8L</div>
            <div className="text-xs text-gray-500">72% of 2.5L</div>
          </div>
          <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-gray-700">Protein Today</div>
              <Utensils className="w-4 h-4 text-purple-600"/>
            </div>
            <div className="text-2xl font-bold mt-2 text-gray-900">65g</div>
            <div className="text-xs text-gray-500">of 125g target</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardTab