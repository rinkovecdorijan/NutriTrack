import React, { useState, useEffect } from 'react';
import { X, Clock, Users, ChefHat, Lightbulb, Star, Shuffle } from 'lucide-react';
import useRecipeGenerator from '../../hooks/useRecipeGenerator';

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealName: string;
  ingredients: string[];
  onMarkComplete?: () => void;
}

const RecipeModal: React.FC<RecipeModalProps> = ({
  isOpen,
  onClose,
  mealName,
  ingredients,
  onMarkComplete
}) => {
  const {
    recipe,
    isLoading,
    error,
    generateRecipe,
    generateCookingTips,
    generateVariations,
    clearRecipe
  } = useRecipeGenerator();

  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [cookingTips, setCookingTips] = useState<{ [key: number]: string }>({});
  const [variations, setVariations] = useState<any[]>([]);
  const [showVariations, setShowVariations] = useState(false);

  // Generate recipe when modal opens
  useEffect(() => {
    if (isOpen && mealName && ingredients.length > 0) {
      generateRecipe(mealName, ingredients);
    } else if (!isOpen) {
      clearRecipe();
      setActiveStep(null);
      setCookingTips({});
      setVariations([]);
      setShowVariations(false);
    }
  }, [isOpen, mealName, ingredients, generateRecipe, clearRecipe]);

  // Get cooking tips for a specific step
  const handleGetTips = async (stepIndex: number, step: string) => {
    if (cookingTips[stepIndex]) {
      setActiveStep(activeStep === stepIndex ? null : stepIndex);
      return;
    }

    setActiveStep(stepIndex);
    const tips = await generateCookingTips(mealName, step);
    setCookingTips(prev => ({ ...prev, [stepIndex]: tips }));
  };

  // Load recipe variations
  const handleShowVariations = async () => {
    if (variations.length === 0) {
      const newVariations = await generateVariations(mealName);
      setVariations(newVariations);
    }
    setShowVariations(!showVariations);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 backdrop-blur flex items-center justify-center p-4 animate-fade-in">
      <div className="card max-w-4xl max-h-[90vh] w-full overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{mealName}</h2>
              <p className="text-gray-600 mt-1">Step-by-step cooking instructions</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors interactive-element"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Recipe Overview */}
          {recipe && (
            <div className="flex items-center space-x-6 mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-sm">
                  <span className="font-medium">{recipe.prepTime + recipe.cookTime} min</span>
                  <span className="text-gray-500 ml-1">total</span>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-green-600" />
                <span className="text-sm">
                  <span className="font-medium">{recipe.servings}</span>
                  <span className="text-gray-500 ml-1">servings</span>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <ChefHat className="w-5 h-5 text-purple-600" />
                <span className={`text-sm px-2 py-1 rounded-full font-medium ${getDifficultyColor(recipe.difficulty)}`}>
                  {recipe.difficulty}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <div className="text-center animate-fade-in">
                <div className="loading-dots mb-4 text-blue-500">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p className="text-gray-600">Generating your personalized recipe...</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-700">{error}</p>
              </div>
            </div>
          ) : recipe ? (
            <div className="p-6 space-y-8">
              {/* Ingredients Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ingredients</h3>
                <div className="bg-blue-50 rounded-lg p-4">
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ingredient, index) => (
                      <li key={index} className="flex items-center text-gray-700">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Instructions Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Instructions</h3>
                  <button
                    onClick={handleShowVariations}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center interactive-element"
                  >
                    <Shuffle className="w-4 h-4 mr-1" />
                    Recipe Variations
                  </button>
                </div>

                <div className="space-y-4">
                  {recipe.instructions.map((instruction, index) => (
                    <div
                      key={index}
                      className="card p-4 hover-lift animate-slide-up"
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-800 leading-relaxed">{instruction}</p>
                          
                          {/* Cooking Tips Button */}
                          <button
                            onClick={() => handleGetTips(index, instruction)}
                            className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center interactive-element"
                          >
                            <Lightbulb className="w-4 h-4 mr-1" />
                            {cookingTips[index] ? 'Hide Tips' : 'Get Cooking Tips'}
                          </button>

                          {/* Cooking Tips */}
                          {activeStep === index && cookingTips[index] && (
                            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg animate-slide-down">
                              <div className="flex items-start space-x-2">
                                <Star className="w-4 h-4 text-yellow-600 mt-0.5" />
                                <div className="text-sm text-yellow-800">
                                  {cookingTips[index]}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recipe Variations */}
              {showVariations && variations.length > 0 && (
                <div className="animate-fade-in">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recipe Variations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {variations.map((variation, index) => (
                      <div key={index} className="bg-purple-50 border border-purple-200 rounded-lg p-4 hover-lift animate-bounce-in" style={{animationDelay: `${index * 0.1}s`}}>
                        <h4 className="font-medium text-purple-900 mb-2">{variation.name}</h4>
                        <p className="text-sm text-purple-700">{variation.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recipe Tips */}
              {recipe.tips && recipe.tips.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Pro Tips</h3>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <ul className="space-y-2">
                      {recipe.tips.map((tip, index) => (
                        <li key={index} className="flex items-start text-green-700">
                          <Star className="w-4 h-4 text-green-600 mr-2 mt-0.5" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="btn btn-secondary flex-1"
            >
              Close Recipe
            </button>
            {onMarkComplete && (
              <button
                onClick={() => {
                  onMarkComplete();
                  onClose();
                }}
                className="btn btn-success flex-1"
              >
                ✓ Mark as Cooked
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeModal;