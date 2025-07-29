import React from 'react';
import { Target, TrendingUp, TrendingDown } from 'lucide-react';
import { CalorieProgress } from '../../types/nutrition';

// Mock data - will be replaced with real data from hooks
const mockProgress: CalorieProgress = {
  consumed: 1420,
  target: 1650,
  remaining: 230,
  percentage: 86,
  status: 'on_track'
};

const CalorieProgressCard: React.FC = () => {
  const { consumed, target, remaining, percentage, status } = mockProgress;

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
    <div className="card-elevated">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: statusInfo.color }}
          >
            <Target size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Today's Progress</h2>
            <p className="text-sm text-gray-600">Daily calorie goal</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {consumed} / {target}
          </div>
          <div className="text-sm text-gray-600">calories</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ 
              width: `${Math.min(percentage, 100)}%`,
              backgroundColor: statusInfo.color
            }}
          />
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <span className="text-sm font-medium text-gray-600">
            {percentage}% complete
          </span>
          <span 
            className="text-sm font-medium flex items-center space-x-1"
            style={{ color: statusInfo.color }}
          >
            <StatusIcon size={16} />
            <span>{statusInfo.message}</span>
          </span>
        </div>
      </div>

      {/* Status Message */}
      <div 
        className="p-4 rounded-xl"
        style={{ backgroundColor: `${statusInfo.color}15` }}
      >
        <div className="flex items-start space-x-3">
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ backgroundColor: statusInfo.color }}
          >
            <StatusIcon size={14} className="text-white" />
          </div>
          <div>
            <p 
              className="font-medium text-sm mb-1"
              style={{ color: statusInfo.color }}
            >
              {status === 'on_track' ? 'Great progress!' : status === 'under' ? 'Room for more' : 'Over target'}
            </p>
            <p className="text-sm text-gray-600">
              {statusInfo.tip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalorieProgressCard;