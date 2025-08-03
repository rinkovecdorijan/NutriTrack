import { Plus, Coffee, Sun, Moon, Apple } from 'lucide-react'

function TodaysMealsList() {

  return (
    <div className="space-y-3">
      {/* Breakfast */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Coffee className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">Breakfast</h3>
          </div>
          <span className="text-sm text-gray-600">0</span>
        </div>
        <button className="w-full border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-blue-300 hover:bg-blue-50 transition-colors group">
          <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-500 mx-auto mb-1" />
          <span className="text-sm text-gray-500 group-hover:text-blue-600">ADD FOOD</span>
        </button>
      </div>

      {/* Lunch */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Sun className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Lunch</h3>
          </div>
          <span className="text-sm text-gray-600">0</span>
        </div>
        <button className="w-full border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-blue-300 hover:bg-blue-50 transition-colors group">
          <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-500 mx-auto mb-1" />
          <span className="text-sm text-gray-500 group-hover:text-blue-600">ADD FOOD</span>
        </button>
      </div>

      {/* Dinner */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Moon className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Dinner</h3>
          </div>
          <span className="text-sm text-gray-600">0</span>
        </div>
        <button className="w-full border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-blue-300 hover:bg-blue-50 transition-colors group">
          <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-500 mx-auto mb-1" />
          <span className="text-sm text-gray-500 group-hover:text-blue-600">ADD FOOD</span>
        </button>
      </div>

      {/* Snacks */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Apple className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Snacks</h3>
          </div>
          <span className="text-sm text-gray-600">0</span>
        </div>
        <button className="w-full border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-blue-300 hover:bg-blue-50 transition-colors group">
          <Plus className="w-5 h-5 text-gray-400 group-hover:text-blue-500 mx-auto mb-1" />
          <span className="text-sm text-gray-500 group-hover:text-blue-600">ADD FOOD</span>
        </button>
      </div>
    </div>
  )
}

export default TodaysMealsList;