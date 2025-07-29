import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useMealBuilder from '../hooks/useMealBuilder';

const MealBuilderPage = () => {
  const navigate = useNavigate();
  const {
    mealName,
    setMealName,
    selectedIngredients,
    foodCategories,
    totals,
    isSaving,
    error,
    addIngredient,
    updateIngredientQuantity,
    removeIngredient,
    saveMeal,
    resetMealBuilder
  } = useMealBuilder();

  // Show error toast if there's an error
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle save meal
  const handleSaveMeal = async () => {
    const { success, error: saveError } = await saveMeal();
    if (success) {
      toast.success('Meal saved successfully!');
      resetMealBuilder();
      navigate('/dashboard');
    } else if (saveError) {
      toast.error(saveError);
    }
  };

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900 flex items-center"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Meal Builder</h1>
          <button
            onClick={handleSaveMeal}
            disabled={!mealName.trim() || selectedIngredients.length === 0 || isSaving}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Meal
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Meal Name Input */}
        <div className="mb-8">
          <label htmlFor="meal-name" className="block text-sm font-medium text-gray-700">
            Meal Name
          </label>
          <input
            type="text"
            id="meal-name"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Enter meal name"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Food Categories */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Add Ingredients</h2>
            <div className="space-y-4">
              {foodCategories.map((category) => (
                <div key={category.name} className="bg-white rounded-lg shadow p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">{category.name}</h3>
                  <div className="space-y-2">
                    {category.foods.map((food) => (
                      <button
                        key={food.id}
                        onClick={() => addIngredient(food)}
                        className="w-full flex justify-between items-center p-2 text-sm text-left text-gray-700 hover:bg-gray-50 rounded"
                      >
                        <span>{food.name}</span>
                        <Plus className="h-4 w-4 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Selected Ingredients */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Selected Ingredients</h2>
              </div>
              
              {selectedIngredients.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-500">No ingredients added yet. Select ingredients from the left panel.</p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-gray-200">
                    {selectedIngredients.map((ingredient) => (
                      <div key={ingredient.id} className="p-4 flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{ingredient.name}</p>
                          <p className="text-xs text-gray-500">{ingredient.category}</p>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <input
                              type="number"
                              min="1"
                              value={ingredient.quantity}
                              onChange={(e) => updateIngredientQuantity(ingredient.id, parseInt(e.target.value) || 1)}
                              className="w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            />
                            <span className="ml-2 text-sm text-gray-500">g</span>
                          </div>
                          <button
                            onClick={() => removeIngredient(ingredient.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="border-t border-gray-200 p-4">
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <p className="text-gray-500">Calories</p>
                        <p className="font-medium">{Math.round(totals.calories)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Protein</p>
                        <p className="font-medium">{Math.round(totals.protein * 10) / 10}g</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Carbs</p>
                        <p className="font-medium">{Math.round(totals.carbs * 10) / 10}g</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Fat</p>
                        <p className="font-medium">{Math.round(totals.fat * 10) / 10}g</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MealBuilderPage;