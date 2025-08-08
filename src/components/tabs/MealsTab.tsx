import { useMemo, useState } from 'react'
import { Clock, ChefHat, Utensils, Coffee, Filter, Search } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import useProgressiveMeals from '../../hooks/useProgressiveMeals'

function MealsTab() {
  const { user } = useAuthStore()
  const { currentMeal, nextMeal, todaysMeals, isLoading } = useProgressiveMeals()
  const [selectedMealType, setSelectedMealType] = useState<string | null>(null)

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return <Coffee className="w-5 h-5" />
      case 'lunch':
        return <Utensils className="w-5 h-5" />
      case 'dinner':
        return <ChefHat className="w-5 h-5" />
      default:
        return <Utensils className="w-5 h-5" />
    }
  }

  const getCurrentTimeBasedMeal = () => {
    const hour = new Date().getHours()
    if (hour < 11) return 'breakfast'
    if (hour < 16) return 'lunch'
    return 'dinner'
  }

  const suggestedMealType = getCurrentTimeBasedMeal()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="text-center animate-fade-in">
          <div className="loading-dots mb-4 text-emerald-500">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p className="text-gray-600">Loading your meals...</p>
        </div>
      </div>
    )
  }

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all'|'breakfast'|'lunch'|'dinner'|'snack'>('all')
  const safeMeals = Array.isArray(todaysMeals) ? todaysMeals : []
  const filtered = useMemo(() => {
    return safeMeals.filter(m => (filter==='all' || m.type===filter) && (m.name?.toLowerCase().includes(query.toLowerCase())))
  }, [safeMeals, filter, query])

  return (
    <div className="min-h-screen bg-white">
      <div className="px-6 pt-8 pb-6 border-b border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900">Recipes</h1>
              <p className="text-gray-500 text-sm">Browse and cook with confidence</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search recipes" className="pl-9 pr-3 py-2 border rounded-lg text-sm"/>
                <Search className="w-4 h-4 text-gray-500 absolute left-2 top-1/2 -translate-y-1/2"/>
              </div>
              <select value={filter} onChange={(e)=>setFilter(e.target.value as any)} className="border rounded-lg px-3 py-2 text-sm">
                <option value="all">All</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
        {/* Current Meal Focus */}
        {currentMeal && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              {getMealIcon(currentMeal.type)}
              <h2 className="text-lg font-semibold text-gray-900 ml-2 capitalize">
                Current: {currentMeal.type}
              </h2>
            </div>
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-xl p-4 text-white">
              <h3 className="font-semibold text-lg mb-2">{currentMeal.name}</h3>
              <div className="flex items-center justify-between">
                <span className="text-emerald-100">
                  {currentMeal.calories} calories
                </span>
                <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg font-medium transition-colors">
                  Mark Complete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Next Meal */}
        {nextMeal && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              {getMealIcon(nextMeal.type)}
              <h2 className="text-lg font-semibold text-gray-900 ml-2 capitalize">
                Up Next: {nextMeal.type}
              </h2>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-2">{nextMeal.name}</h3>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  {nextMeal.calories} calories
                </span>
                <button className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg font-medium transition-colors">
                  View Recipe
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Today's Full Meal List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Recipes</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((meal, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  meal.completed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {getMealIcon(meal.type)}
                    <div className="ml-3">
                      <h3 className="font-medium text-gray-900 capitalize">
                        {meal.type}
                      </h3>
                      <p className="text-sm text-gray-600">{meal.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {meal.calories} cal
                    </p>
                    {meal.completed && (
                      <p className="text-xs text-emerald-600">✓ Completed</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors">
              <ChefHat className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-emerald-700">Get Recipe</span>
            </button>
            <button className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors">
              <Utensils className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-blue-700">Swap Meal</span>
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

export default MealsTab