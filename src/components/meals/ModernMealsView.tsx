import React, { useState } from 'react';
import { Clock, CheckCircle, SkipForward, RefreshCw, Book, User, Calendar, ChefHat, Star, Timer, Heart, Search, Filter, Bookmark, Share } from 'lucide-react';

interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  scheduledTime: string;
  completed: boolean;
  image?: string;
  rating?: number;
  tags?: string[];
  description?: string;
  chef?: string;
  likes?: number;
  isLiked?: boolean;
  isSaved?: boolean;
}

interface ModernMealsViewProps {
  userMealTypes: string[];
}

const ModernMealsView: React.FC<ModernMealsViewProps> = ({ userMealTypes }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeView, setActiveView] = useState<'discover' | 'my-meals'>('discover');

  const [discoverMeals] = useState<Meal[]>([
    {
      id: '1',
      name: 'Avocado Toast with Poached Egg',
      type: 'breakfast',
      calories: 320,
      prepTime: 5,
      cookTime: 5,
      difficulty: 'easy',
      scheduledTime: '8:00 AM',
      completed: false,
      rating: 4.8,
      tags: ['healthy', 'quick', 'protein'],
      description: 'A perfect balance of healthy fats and protein to start your day',
      chef: 'Chef Maria',
      likes: 1247,
      isLiked: false,
      isSaved: true
    },
    {
      id: '2',
      name: 'Mediterranean Quinoa Bowl',
      type: 'lunch',
      calories: 450,
      prepTime: 15,
      cookTime: 0,
      difficulty: 'easy',
      scheduledTime: '12:30 PM',
      completed: false,
      rating: 4.9,
      tags: ['mediterranean', 'vegetarian', 'fiber-rich'],
      description: 'Fresh vegetables and quinoa with a lemon-herb dressing',
      chef: 'Chef Alex',
      likes: 892,
      isLiked: true,
      isSaved: false
    },
    {
      id: '3',
      name: 'Honey Garlic Salmon',
      type: 'dinner',
      calories: 380,
      prepTime: 10,
      cookTime: 15,
      difficulty: 'medium',
      scheduledTime: '7:00 PM',
      completed: false,
      rating: 4.7,
      tags: ['protein', 'omega-3', 'gluten-free'],
      description: 'Perfectly glazed salmon with roasted vegetables',
      chef: 'Chef David',
      likes: 2134,
      isLiked: false,
      isSaved: true
    },
    {
      id: '4',
      name: 'Chocolate Protein Smoothie',
      type: 'snack',
      calories: 280,
      prepTime: 3,
      cookTime: 0,
      difficulty: 'easy',
      scheduledTime: '3:00 PM',
      completed: false,
      rating: 4.6,
      tags: ['protein', 'chocolate', 'post-workout'],
      description: 'Rich and creamy protein smoothie perfect for recovery',
      chef: 'Chef Sarah',
      likes: 756,
      isLiked: true,
      isSaved: false
    },
    {
      id: '5',
      name: 'Asian Lettuce Wraps',
      type: 'lunch',
      calories: 290,
      prepTime: 20,
      cookTime: 10,
      difficulty: 'medium',
      scheduledTime: '1:00 PM',
      completed: false,
      rating: 4.5,
      tags: ['asian', 'low-carb', 'fresh'],
      description: 'Light and flavorful chicken lettuce wraps with Asian flavors',
      chef: 'Chef Kim',
      likes: 643,
      isLiked: false,
      isSaved: false
    }
  ]);

  const [myMeals] = useState<Meal[]>([
    {
      id: 'my1',
      name: 'Greek Yogurt Power Bowl',
      type: 'breakfast',
      calories: 320,
      prepTime: 5,
      cookTime: 0,
      difficulty: 'easy',
      scheduledTime: '8:00 AM',
      completed: true,
      rating: 4.8,
      tags: ['high-protein', 'quick', 'healthy'],
      description: 'My go-to breakfast with berries and granola',
      chef: 'You',
      likes: 0,
      isLiked: false,
      isSaved: true
    }
  ]);

  const getMealEmoji = (type: string) => {
    const emojis = {
      breakfast: '🥞',
      lunch: '🥙',
      dinner: '🍽️',
      snack: '🍎'
    };
    return emojis[type as keyof typeof emojis] || '🍴';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  const getGreeting = () => {
    const timeOfDay = getTimeOfDay();
    const greetings = {
      morning: 'Good morning! ☀️',
      afternoon: 'Good afternoon! 🌤️',
      evening: 'Good evening! 🌙'
    };
    return greetings[timeOfDay];
  };

  const handleLike = (mealId: string) => {
    console.log('Toggle like:', mealId);
  };

  const handleSave = (mealId: string) => {
    console.log('Toggle save:', mealId);
  };

  const handleAddToPlan = (meal: Meal) => {
    console.log('Add to plan:', meal.name);
  };

  const handleViewRecipe = (meal: Meal) => {
    console.log('View recipe for:', meal.name);
  };

  const filteredMeals = (activeView === 'discover' ? discoverMeals : myMeals).filter(meal => {
    const matchesSearch = meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         meal.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = selectedFilter === 'all' || meal.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-secondary pb-20">
      <div className="px-6 pt-6">
        {/* Instagram-style Header */}
        <div className="bg-primary p-6 rounded-2xl mb-6">
          <h1 className="text-3xl font-bold text-primary mb-4">Discover Meals</h1>
          
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5" />
            <input
              type="text"
              placeholder="Search recipes, ingredients, or chefs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-tertiary border border-gray-200 dark:border-gray-700 rounded-xl text-primary placeholder-secondary focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* View Toggle */}
          <div className="flex space-x-2 mb-4">
            <button
              onClick={() => setActiveView('discover')}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                activeView === 'discover'
                  ? 'bg-orange-500 text-white'
                  : 'bg-tertiary text-secondary hover:bg-orange-50 dark:hover:bg-orange-900/20'
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setActiveView('my-meals')}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                activeView === 'my-meals'
                  ? 'bg-orange-500 text-white'
                  : 'bg-tertiary text-secondary hover:bg-orange-50 dark:hover:bg-orange-900/20'
              }`}
            >
              My Meals
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {['all', 'breakfast', 'lunch', 'dinner', 'snack'].map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedFilter === filter
                    ? 'bg-orange-500 text-white'
                    : 'bg-tertiary text-secondary hover:bg-orange-50 dark:hover:bg-orange-900/20'
                }`}
              >
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Instagram-style Feed */}
        <div className="space-y-6">
          {filteredMeals.map((meal) => (
            <div key={meal.id} className="modern-card overflow-hidden">
              {/* Post Header */}
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
                    <ChefHat className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary">{meal.chef}</p>
                    <p className="text-sm text-secondary capitalize">{meal.type} • {meal.prepTime + meal.cookTime} min</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                  <Share className="w-5 h-5 text-secondary" />
                </button>
              </div>

              {/* Image Placeholder */}
              <div className="aspect-square bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                <div className="text-8xl opacity-60">
                  {getMealEmoji(meal.type)}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleLike(meal.id)}
                    className="flex items-center space-x-2 transition-all"
                  >
                    <Heart className={`w-6 h-6 ${meal.isLiked ? 'text-red-500 fill-current' : 'text-secondary'}`} />
                  </button>
                  <button
                    onClick={() => handleViewRecipe(meal)}
                    className="flex items-center space-x-2 transition-all"
                  >
                    <Book className="w-6 h-6 text-secondary" />
                  </button>
                </div>
                <button
                  onClick={() => handleSave(meal.id)}
                  className="transition-all"
                >
                  <Bookmark className={`w-6 h-6 ${meal.isSaved ? 'text-orange-500 fill-current' : 'text-secondary'}`} />
                </button>
              </div>

              {/* Likes and Content */}
              <div className="px-4 pb-4">
                {meal.likes !== undefined && meal.likes > 0 && (
                  <p className="font-semibold text-primary mb-2">{meal.likes.toLocaleString()} likes</p>
                )}
                
                <div className="mb-3">
                  <span className="font-semibold text-primary">{meal.chef}</span>
                  <span className="text-primary ml-2">{meal.name}</span>
                  {meal.description && (
                    <p className="text-secondary mt-1">{meal.description}</p>
                  )}
                </div>

                {/* Meal Stats */}
                <div className="flex items-center space-x-4 text-sm text-secondary mb-3">
                  <span className="font-medium text-orange-500">{meal.calories} cal</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span>{meal.rating}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(meal.difficulty)}`}>
                    {meal.difficulty}
                  </span>
                </div>

                {/* Tags */}
                {meal.tags && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {meal.tags.map((tag, index) => (
                      <span key={index} className="text-orange-500 text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Add to Plan Button */}
                <button
                  onClick={() => handleAddToPlan(meal)}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors"
                >
                  Add to My Plan
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredMeals.length === 0 && (
          <div className="modern-card p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-primary mb-2">No meals found</h3>
            <p className="text-secondary">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernMealsView;