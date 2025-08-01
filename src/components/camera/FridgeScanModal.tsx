import React, { useState, useRef, useCallback } from 'react';
import { X, Camera, Upload, Loader, CheckCircle, AlertCircle } from 'lucide-react';

interface DetectedIngredient {
  name: string;
  confidence: number;
  category: string;
}

interface SuggestedMeal {
  id: string;
  name: string;
  calories: number;
  prepTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  matchPercentage: number;
  missingIngredients: string[];
  image?: string;
}

interface FridgeScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMealSelected: (meal: SuggestedMeal) => void;
  currentMealId: string;
}

const FridgeScanModal: React.FC<FridgeScanModalProps> = ({
  isOpen,
  onClose,
  onMealSelected,
  currentMealId
}) => {
  const [step, setStep] = useState<'capture' | 'analyzing' | 'results'>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [detectedIngredients, setDetectedIngredients] = useState<DetectedIngredient[]>([]);
  const [suggestedMeals, setSuggestedMeals] = useState<SuggestedMeal[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
        setError(null);
      }
    } catch (err) {
      setError('Could not access camera. Please try uploading a photo instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsStreaming(false);
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        stopCamera();
        analyzeImage(imageData);
      }
    }
  }, [stopCamera]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target?.result as string;
        setCapturedImage(imageData);
        analyzeImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const analyzeImage = async (imageData: string) => {
    setStep('analyzing');
    setError(null);

    try {
      // Mock AI analysis - in real implementation, this would call OpenAI Vision API
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing time
      
      // Mock detected ingredients
      const mockIngredients: DetectedIngredient[] = [
        { name: 'Chicken Breast', confidence: 0.95, category: 'protein' },
        { name: 'Broccoli', confidence: 0.88, category: 'vegetable' },
        { name: 'Bell Peppers', confidence: 0.82, category: 'vegetable' },
        { name: 'Onions', confidence: 0.90, category: 'vegetable' },
        { name: 'Garlic', confidence: 0.75, category: 'seasoning' },
        { name: 'Olive Oil', confidence: 0.85, category: 'oil' }
      ];

      // Mock suggested meals based on ingredients
      const mockMeals: SuggestedMeal[] = [
        {
          id: 'meal-1',
          name: 'Chicken Stir Fry',
          calories: 420,
          prepTime: 20,
          difficulty: 'easy',
          matchPercentage: 95,
          missingIngredients: ['Soy Sauce', 'Ginger']
        },
        {
          id: 'meal-2', 
          name: 'Roasted Chicken & Vegetables',
          calories: 380,
          prepTime: 35,
          difficulty: 'medium',
          matchPercentage: 88,
          missingIngredients: ['Herbs', 'Lemon']
        },
        {
          id: 'meal-3',
          name: 'Chicken Fajita Bowl',
          calories: 450,
          prepTime: 25,
          difficulty: 'easy',
          matchPercentage: 82,
          missingIngredients: ['Rice', 'Cumin', 'Lime']
        }
      ];

      setDetectedIngredients(mockIngredients);
      setSuggestedMeals(mockMeals);
      setStep('results');
    } catch (err) {
      setError('Failed to analyze image. Please try again.');
      setStep('capture');
    }
  };

  const handleMealSelection = (meal: SuggestedMeal) => {
    onMealSelected(meal);
    onClose();
    resetModal();
  };

  const resetModal = () => {
    setStep('capture');
    setCapturedImage(null);
    setDetectedIngredients([]);
    setSuggestedMeals([]);
    setError(null);
    stopCamera();
  };

  React.useEffect(() => {
    if (isOpen && step === 'capture') {
      startCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [isOpen, step, startCamera, stopCamera]);

  if (!isOpen) return null;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Scan Your Fridge</h2>
            <p className="text-sm text-gray-500 mt-1">
              {step === 'capture' && 'Take a photo of your fridge or ingredients'}
              {step === 'analyzing' && 'Analyzing your ingredients...'}
              {step === 'results' && 'Here are some meal suggestions!'}
            </p>
          </div>
          <button
            onClick={() => { onClose(); resetModal(); }}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {step === 'capture' && (
            <div className="space-y-6">
              {/* Camera View */}
              <div className="relative bg-gray-100 rounded-xl overflow-hidden aspect-video">
                {error ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 text-sm">{error}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {isStreaming && (
                      <div className="absolute inset-x-0 bottom-4 flex justify-center">
                        <button
                          onClick={capturePhoto}
                          className="bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-lg transition-colors"
                        >
                          <Camera size={24} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Upload Alternative */}
              <div className="text-center">
                <p className="text-gray-600 text-sm mb-4">Or upload a photo from your device</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  <Upload size={16} />
                  <span>Upload Photo</span>
                </button>
              </div>
            </div>
          )}

          {step === 'analyzing' && (
            <div className="text-center py-12">
              <Loader className="w-12 h-12 text-orange-500 mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyzing Your Ingredients</h3>
              <p className="text-gray-600">Our AI is identifying what you have available...</p>
              
              {capturedImage && (
                <div className="mt-6">
                  <img 
                    src={capturedImage} 
                    alt="Captured fridge contents" 
                    className="w-32 h-32 object-cover rounded-lg mx-auto border-2 border-gray-200"
                  />
                </div>
              )}
            </div>
          )}

          {step === 'results' && (
            <div className="space-y-6">
              {/* Detected Ingredients */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Detected Ingredients</h3>
                <div className="flex flex-wrap gap-2">
                  {detectedIngredients.map((ingredient, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm flex items-center space-x-1"
                    >
                      <CheckCircle size={12} />
                      <span>{ingredient.name}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Suggested Meals */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Suggested Meals</h3>
                <div className="space-y-3">
                  {suggestedMeals.map((meal) => (
                    <div 
                      key={meal.id}
                      className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/50 transition-colors cursor-pointer"
                      onClick={() => handleMealSelection(meal)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{meal.name}</h4>
                          <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                            <span>{meal.calories} cal</span>
                            <span>{meal.prepTime} min</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${getDifficultyColor(meal.difficulty)}`}>
                              {meal.difficulty}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-orange-600">{meal.matchPercentage}%</div>
                          <div className="text-xs text-gray-500">Match</div>
                        </div>
                      </div>
                      
                      {meal.missingIngredients.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-gray-500 mb-1">Missing ingredients:</p>
                          <div className="flex flex-wrap gap-1">
                            {meal.missingIngredients.map((ingredient, index) => (
                              <span 
                                key={index}
                                className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                              >
                                {ingredient}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FridgeScanModal;