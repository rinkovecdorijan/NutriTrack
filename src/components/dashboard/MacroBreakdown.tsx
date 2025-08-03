import { Dumbbell, Wheat, Droplets } from 'lucide-react'
import { MacroBreakdown as MacroBreakdownType } from '../../types/nutrition'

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

function MacroBreakdown() {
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
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Nutrients</h3>
      
      <div className="space-y-4">
        {(['protein', 'carbs', 'fat'] as const).map((macro) => {
          const data = macros[macro];
          const color = getMacroColor(macro);
          const Icon = getMacroIcon(macro);
          
          return (
            <div key={macro} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Icon className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900 capitalize">
                  {getMacroLabel(macro)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-gray-900">
                  {data.current} / {data.target}g
                </div>
                <div className="w-20 h-2 bg-gray-200 rounded-full mt-1">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(data.percentage, 100)}%`,
                      backgroundColor: color
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )
}

export default MacroBreakdown;