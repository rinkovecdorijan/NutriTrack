import React from 'react';
import { Dumbbell, Wheat, Droplets } from 'lucide-react';
import { MacroBreakdown as MacroBreakdownType } from '../../types/nutrition';

// Mock data - will be replaced with real data from hooks
const mockMacros: MacroBreakdownType = {
  protein: {
    current: 85,
    target: 125,
    percentage: 68,
  },
  carbs: {
    current: 140,
    target: 165,
    percentage: 85,
  },
  fat: {
    current: 58,
    target: 65,
    percentage: 89,
  },
};

const MacroBreakdown: React.FC = () => {
  const macros = mockMacros;

  const getMacroColor = (macro: 'protein' | 'carbs' | 'fat') => {
    const colors = {
      protein: 'var(--color-info)',
      carbs: 'var(--color-primary-orange)',
      fat: 'var(--color-primary-green)',
    };
    return colors[macro];
  };

  const getMacroIcon = (macro: 'protein' | 'carbs' | 'fat') => {
    const icons = {
      protein: Dumbbell,
      carbs: Wheat,
      fat: Droplets,
    };
    return icons[macro];
  };

  const getMacroLabel = (macro: 'protein' | 'carbs' | 'fat') => {
    const labels = {
      protein: 'Protein',
      carbs: 'Carbs',
      fat: 'Fat',
    };
    return labels[macro];
  };

  const getStatusColor = (percentage: number) => {
    if (percentage >= 90) return 'var(--color-success)';
    if (percentage >= 70) return 'var(--color-warning)';
    return 'var(--color-error)';
  };

  const MacroBar: React.FC<{
    macro: 'protein' | 'carbs' | 'fat';
    data: { current: number; target: number; percentage: number };
  }> = ({ macro, data }) => {
    const Icon = getMacroIcon(macro);
    const color = getMacroColor(macro);
    const statusColor = getStatusColor(data.percentage);

    return (
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${color}20` }}
            >
              <Icon size={16} style={{ color }} />
            </div>
            <span className="font-medium text-gray-900">
              {getMacroLabel(macro)}
            </span>
          </div>
          
          <div className="text-right">
            <div className="text-sm font-semibold text-gray-900">
              {data.current}g / {data.target}g
            </div>
            <div className="text-xs" style={{ color: statusColor }}>
              {data.percentage}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative">
          <div className="progress-bar h-2">
            <div 
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{ 
                width: `${Math.min(data.percentage, 100)}%`,
                backgroundColor: color
              }}
            />
          </div>
          
          {/* Overflow indicator */}
          {data.percentage > 100 && (
            <div className="absolute right-0 top-0 h-2 w-2 bg-red-500 rounded-full animate-pulse" />
          )}
        </div>

        {/* Status Message */}
        <div className="text-xs text-gray-600">
          {data.percentage >= 100 ? (
            <span style={{ color: 'var(--color-success)' }}>
              ✓ Target reached!
            </span>
          ) : data.percentage >= 90 ? (
            <span style={{ color: 'var(--color-warning)' }}>
              Almost there! {data.target - data.current}g to go
            </span>
          ) : data.percentage >= 70 ? (
            <span style={{ color: 'var(--color-info)' }}>
              Good progress, {data.target - data.current}g remaining
            </span>
          ) : (
            <span style={{ color: 'var(--color-error)' }}>
              Need {data.target - data.current}g more
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Macro Breakdown</h3>
        <div className="text-sm text-gray-600">
          Daily targets
        </div>
      </div>

      {/* Macro Bars */}
      <div className="space-y-6">
        <MacroBar macro="protein" data={macros.protein} />
        <MacroBar macro="carbs" data={macros.carbs} />
        <MacroBar macro="fat" data={macros.fat} />
      </div>

      {/* Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-xl">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">
          Today's Macro Summary
        </h4>
        
        <div className="grid grid-cols-3 gap-4">
          {(['protein', 'carbs', 'fat'] as const).map((macro) => {
            const data = macros[macro];
            const color = getMacroColor(macro);
            
            return (
              <div key={macro} className="text-center">
                <div 
                  className="text-lg font-bold"
                  style={{ color }}
                >
                  {data.current}g
                </div>
                <div className="text-xs text-gray-600 capitalize">
                  {macro}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {data.percentage}% of target
                </div>
              </div>
            );
          })}
        </div>

        {/* Macro Balance Tip */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <div className="text-sm">
            <span className="font-medium text-blue-800">Balance tip:</span>
            <span className="text-blue-700 ml-1">
              {macros.protein.percentage < 70 
                ? "Try adding more protein-rich foods to your next meal."
                : macros.carbs.percentage < 70
                ? "Consider adding healthy carbs like fruits or whole grains."
                : macros.fat.percentage < 70
                ? "Include healthy fats like avocado, nuts, or olive oil."
                : "Great macro balance today! Keep it up."
              }
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MacroBreakdown;