import React, { useState } from 'react';
import { Clock, Users, RefreshCw, Camera, Utensils } from 'lucide-react';

interface MealItem {
  id: string;
  name: string;
  calories: number;
  prepTime: number;
  servings: number;
  image?: string;
  tags?: string[];
}

interface InteractiveMealCardProps {
  meal: MealItem;
  type: string;
  onChangePlan?: (mealId: string) => void;
  onScanFridge?: (mealId: string) => void;
}

const InteractiveMealCard: React.FC<InteractiveMealCardProps> = ({ 
  meal, 
  type, 
  onChangePlan, 
  onScanFridge 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getMealEmoji = (mealType: string) => {
    const emojis = {
      breakfast: '🥞',
      lunch: '🥙', 
      dinner: '🍽️',
      snack: '🍎'
    };
    return emojis[mealType as keyof typeof emojis] || '🍴';
  };

  const getMealIcon = (mealType: string) => {
    // This could be expanded to use actual food images or icons
    return getMealEmoji(mealType);
  };

  return (
    <div 
      className="relative overflow-hidden bg-white rounded-2xl border border-gray-200 transition-all duration-300 hover:border-orange-500 hover:shadow-lg group cursor-pointer">
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main card content */}
      <div className={`transition-all duration-300 ${isHovered ? 'blur-sm' : ''}`}>
        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">
                {getMealIcon(type)}
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 text-sm leading-tight">{meal.name}</h4>
                <p className="text-xs text-gray-500 capitalize mt-1">{type}</p>
              </div>
            </div>
            <button 
              className={`text-gray-500 hover:text-orange-500 p-1 transition-all duration-200 ${
                isHovered ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <RefreshCw size={14} />
            </button>
          </div>
          
          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
            <div className="flex items-center space-x-3">
              <span className="font-semibold text-orange-500">{meal.calories} cal</span>
              {meal.prepTime > 0 && (
                <span className="flex items-center space-x-1">
                  <Clock size={10} />
                  <span>{meal.prepTime}m</span>
                </span>
              )}
              <span className="flex items-center space-x-1">
                <Users size={10} />
                <span>{meal.servings}</span>
              </span>
            </div>
          </div>
          
          {/* Tags */}
          {meal.tags && meal.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {meal.tags.slice(0, 2).map((tag, index) => (
                <span 
                  key={index}
                  className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hover overlay with glassmorphism effect */}
      <div className={`
        absolute inset-0 bg-white/95 backdrop-blur-sm transition-all duration-300 flex items-center justify-center
        ${isHovered ? 'opacity-100 visible' : 'opacity-0 invisible'}
      `}>
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 shadow-xl transform transition-all duration-300 scale-95 hover:scale-100">
          <div className="text-center mb-4">
            <div className="text-2xl mb-2">{getMealIcon(type)}</div>
            <h4 className="font-bold text-gray-700 text-sm">{meal.name}</h4>
            <p className="text-xs text-gray-500 mt-1">What would you like to do?</p>
          </div>
          
          <div className="space-y-3">
            {/* Change Plan Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onChangePlan?.(meal.id);
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all duration-200 text-sm font-semibold shadow-md hover:shadow-lg"
            >
              <RefreshCw size={16} />
              <span>Change Plan</span>
            </button>
            
            {/* Scan Fridge Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onScanFridge?.(meal.id);
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all duration-200 text-sm font-semibold border border-gray-300"
            >
              <Camera size={16} />
              <span>Scan Fridge</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveMealCard;