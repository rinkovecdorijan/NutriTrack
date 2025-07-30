import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, Check, Plus, Trash2, Package } from 'lucide-react';
import useShoppingList from '../../hooks/useShoppingList';

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealPlanId: string;
  mealPlanName: string;
}

const ShoppingListModal: React.FC<ShoppingListModalProps> = ({
  isOpen,
  onClose,
  mealPlanId,
  mealPlanName
}) => {
  const {
    currentList,
    isGenerating,
    isLoading,
    error,
    generateShoppingList,
    loadShoppingList,
    toggleItemPurchased,
    addCustomItem,
    removeItem,
    clearShoppingList,
    getShoppingProgress,
    getItemsByCategory
  } = useShoppingList();

  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: '', category: 'Pantry' });

  const categories = [
    'Produce', 'Meat & Seafood', 'Dairy', 'Pantry', 'Frozen', 'Bakery', 'Beverages', 'Other'
  ];

  // Load existing shopping list when modal opens
  useEffect(() => {
    if (isOpen && mealPlanId) {
      loadShoppingList(mealPlanId);
    } else if (!isOpen) {
      clearShoppingList();
      setShowAddItem(false);
      setNewItem({ name: '', quantity: '', category: 'Pantry' });
    }
  }, [isOpen, mealPlanId, loadShoppingList, clearShoppingList]);

  const handleGenerateList = async () => {
    await generateShoppingList(mealPlanId, mealPlanName);
  };

  const handleAddCustomItem = async () => {
    if (!newItem.name.trim() || !newItem.quantity.trim()) return;

    await addCustomItem(newItem.name, newItem.quantity, newItem.category);
    setNewItem({ name: '', quantity: '', category: 'Pantry' });
    setShowAddItem(false);
  };

  const progress = getShoppingProgress();
  const itemsByCategory = getItemsByCategory();

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Produce': return '🥬';
      case 'Meat & Seafood': return '🥩';
      case 'Dairy': return '🥛';
      case 'Pantry': return '🥫';
      case 'Frozen': return '🧊';
      case 'Bakery': return '🍞';
      case 'Beverages': return '🥤';
      default: return '📦';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] w-full overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <ShoppingCart className="w-6 h-6 mr-3" />
                Shopping List
              </h2>
              <p className="text-gray-600 mt-1">{mealPlanName}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Progress Bar */}
          {currentList && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Shopping Progress</span>
                <span className="text-sm text-gray-500">
                  {progress.purchased} of {progress.total} items
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                ></div>
              </div>
              {progress.percentage === 100 && (
                <p className="text-green-600 text-sm mt-2 font-medium">
                  🎉 Shopping complete! You're ready to cook.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading shopping list...</p>
              </div>
            </div>
          ) : isGenerating ? (
            <div className="flex items-center justify-center p-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Generating your personalized shopping list...</p>
                <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
                <button
                  onClick={handleGenerateList}
                  className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : !currentList ? (
            /* No Shopping List Yet */
            <div className="flex items-center justify-center p-12">
              <div className="text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate Shopping List</h3>
                <p className="text-gray-600 mb-6">
                  Create a smart shopping list based on your meal plan ingredients
                </p>
                <button
                  onClick={handleGenerateList}
                  disabled={isGenerating}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  Generate Shopping List
                </button>
              </div>
            </div>
          ) : (
            /* Shopping List Content */
            <div className="p-6">
              {/* Add Custom Item */}
              <div className="mb-6">
                {showAddItem ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Add Custom Item</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder="Item name"
                        value={newItem.name}
                        onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Quantity"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem(prev => ({ ...prev, quantity: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <select
                        value={newItem.category}
                        onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <div className="flex space-x-2">
                        <button
                          onClick={handleAddCustomItem}
                          className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setShowAddItem(false)}
                          className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddItem(true)}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                  >
                    <Plus className="w-5 h-5 inline mr-2" />
                    Add Custom Item
                  </button>
                )}
              </div>

              {/* Shopping List by Category */}
              <div className="space-y-6">
                {Object.entries(itemsByCategory).map(([category, items]) => (
                  <div key={category}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                      <span className="text-2xl mr-2">{getCategoryIcon(category)}</span>
                      {category}
                      <span className="ml-2 text-sm font-normal text-gray-500">
                        ({items.filter(item => item.is_purchased).length}/{items.length})
                      </span>
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((item, index) => {
                        const globalIndex = currentList.items.findIndex(
                          listItem => listItem.name === item.name && listItem.category === item.category
                        );
                        
                        return (
                          <div
                            key={`${item.name}-${index}`}
                            className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                              item.is_purchased
                                ? 'bg-green-50 border-green-200'
                                : 'bg-white border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center space-x-3 flex-1">
                              <button
                                onClick={() => toggleItemPurchased(globalIndex)}
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                                  item.is_purchased
                                    ? 'bg-green-500 border-green-500 text-white'
                                    : 'border-gray-300 hover:border-green-400'
                                }`}
                              >
                                {item.is_purchased && <Check className="w-3 h-3" />}
                              </button>
                              <div className="flex-1">
                                <div className={`font-medium ${
                                  item.is_purchased ? 'text-green-700 line-through' : 'text-gray-900'
                                }`}>
                                  {item.name}
                                </div>
                                <div className={`text-sm ${
                                  item.is_purchased ? 'text-green-600' : 'text-gray-600'
                                }`}>
                                  {item.quantity}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => removeItem(globalIndex)}
                              className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
            {currentList && progress.percentage === 100 && (
              <button
                onClick={onClose}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                ✓ Shopping Complete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingListModal;