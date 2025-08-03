import { Target, TrendingUp, TrendingDown, Flame } from 'lucide-react'
import { CalorieProgress } from '../../types/nutrition'

const mockProgress: CalorieProgress = {
  consumed: 1420,
  target: 1650,
  remaining: 230,
  percentage: 86,
  status: 'on_track'
}

function CalorieProgressCard() {
  const { consumed, target, remaining, percentage, status } = mockProgress

  const getStatusInfo = () => {
    switch (status) {
      case 'under':
        return {
          color: 'var(--color-warning)',
          icon: TrendingDown,
          message: `${remaining} calories remaining`,
          tip: 'Perfect amount for a healthy dinner!'
        };
      case 'on_track':
        return {
          color: 'var(--color-success)',
          icon: Target,
          message: `${remaining} calories remaining`,
          tip: 'You\'re on track for your goals!'
        };
      case 'over':
        return {
          color: 'var(--color-error)',
          icon: TrendingUp,
          message: `${Math.abs(remaining)} calories over`,
          tip: 'Try a lighter meal tomorrow'
        };
      default:
        return {
          color: 'var(--color-neutral-gray)',
          icon: Target,
          message: `${remaining} calories remaining`,
          tip: ''
        };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Calories</h2>
        <p className="text-sm text-gray-600">Remaining = Goal - Food + Exercise</p>
      </div>

      {/* Main Progress Circle */}
      <div className="flex justify-center mb-6">
        <div className="relative w-48 h-48">
          {/* Background Circle */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="42"
              stroke="#e5e7eb"
              strokeWidth="6"
              fill="none"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r="42"
              stroke={status === 'over' ? '#ef4444' : status === 'under' ? '#f59e0b' : '#10b981'}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${Math.min(percentage, 100) * 2.64} 264`}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-gray-900">{remaining > 0 ? remaining : Math.abs(remaining)}</div>
            <div className="text-sm text-gray-600">Remaining</div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Target className="w-4 h-4 text-blue-500 mr-1" />
            <span className="text-xs text-gray-600">Base Goal</span>
          </div>
          <div className="font-semibold text-gray-900">{target}</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Flame className="w-4 h-4 text-orange-500 mr-1" />
            <span className="text-xs text-gray-600">Food</span>
          </div>
          <div className="font-semibold text-gray-900">{consumed}</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-xs text-gray-600">Exercise</span>
          </div>
          <div className="font-semibold text-gray-900">0</div>
        </div>
      </div>

      {/* Status Message */}
      {statusInfo.tip && (
        <div className={`p-3 rounded-lg text-center ${
          status === 'over' ? 'bg-red-50 text-red-700' : 
          status === 'under' ? 'bg-amber-50 text-amber-700' : 
          'bg-emerald-50 text-emerald-700'
        }`}>
          <p className="text-sm font-medium">{statusInfo.tip}</p>
        </div>
      )}
    </div>
  )
};

export default CalorieProgressCard;