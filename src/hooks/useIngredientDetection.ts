import { useState, useCallback } from 'react';
import { openai, PROMPTS, DetectedIngredient, callOpenAI } from '../lib/openai';

interface IngredientDetectionState {
  currentStep: number;
  capturedImage: string | null;
  detectedIngredients: DetectedIngredient[];
  confirmedIngredients: string[];
  selectedGoals: string[];
  selectedTimeframe: string;
  generatedMeals: any[];
  isLoading: boolean;
  error: string | null;
}

const useIngredientDetection = () => {
  const [state, setState] = useState<IngredientDetectionState>({
    currentStep: 1,
    capturedImage: null,
    detectedIngredients: [],
    confirmedIngredients: [],
    selectedGoals: [],
    selectedTimeframe: 'today',
    generatedMeals: [],
    isLoading: false,
    error: null
  });

  // Step 2: AI ingredient detection
  const detectIngredients = useCallback(async (imageData: string) => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4-vision-preview",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: PROMPTS.INGREDIENT_DETECTION() },
                {
                  type: "image_url",
                  image_url: { url: imageData }
                }
              ]
            }
          ],
          max_tokens: 1000,
          temperature: 0.3
        });
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content);
        const ingredients = parsed.ingredients || [];
        
        setState(prev => ({
          ...prev,
          detectedIngredients: ingredients,
          confirmedIngredients: ingredients.map((ing: DetectedIngredient) => ing.name),
          isLoading: false
        }));
      }
    } catch (error) {
      console.error('Ingredient detection error:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to detect ingredients. Please try manual entry.',
        isLoading: false
      }));
    }
  }, []);

  // Step 1: Camera/Photo capture
  const capturePhoto = useCallback(async (imageFile: File | string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      let imageData: string;
      
      if (typeof imageFile === 'string') {
        imageData = imageFile;
      } else {
        // Convert File to base64
        imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
      }

      setState(prev => ({
        ...prev,
        capturedImage: imageData,
        currentStep: 2,
        isLoading: false
      }));

      // Immediately start ingredient detection
      await detectIngredients(imageData);
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to capture photo. Please try again.',
        isLoading: false
      }));
    }
  }, [detectIngredients]);

  // Step 3: Confirm/edit ingredients
  const updateConfirmedIngredients = useCallback((ingredients: string[]) => {
    setState(prev => ({
      ...prev,
      confirmedIngredients: ingredients
    }));
  }, []);

  const addIngredient = useCallback((ingredient: string) => {
    setState(prev => ({
      ...prev,
      confirmedIngredients: [...prev.confirmedIngredients, ingredient]
    }));
  }, []);

  const removeIngredient = useCallback((ingredient: string) => {
    setState(prev => ({
      ...prev,
      confirmedIngredients: prev.confirmedIngredients.filter(ing => ing !== ingredient)
    }));
  }, []);

  // Step 4: Select goals
  const updateGoals = useCallback((goals: string[]) => {
    setState(prev => ({
      ...prev,
      selectedGoals: goals
    }));
  }, []);

  // Step 5: Select timeframe
  const updateTimeframe = useCallback((timeframe: string) => {
    setState(prev => ({
      ...prev,
      selectedTimeframe: timeframe
    }));
  }, []);

  // Generate meals based on ingredients and preferences
  const generateMeals = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await callOpenAI(async () => {
        return await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "user",
              content: PROMPTS.INGREDIENT_BASED_MEALS(
                state.confirmedIngredients,
                state.selectedTimeframe,
                state.selectedGoals
              )
            }
          ],
          max_tokens: 2000,
          temperature: 0.7
        });
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        const parsed = JSON.parse(content);
        const meals = parsed.meals || [];
        
        setState(prev => ({
          ...prev,
          generatedMeals: meals,
          currentStep: 5,
          isLoading: false
        }));
      }
    } catch (error) {
      console.error('Meal generation error:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to generate meals. Please try again.',
        isLoading: false
      }));
    }
  }, [state.confirmedIngredients, state.selectedTimeframe, state.selectedGoals]);

  // Navigation helpers
  const nextStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.min(5, prev.currentStep + 1)
    }));
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(1, prev.currentStep - 1)
    }));
  }, []);

  const goToStep = useCallback((step: number) => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(1, Math.min(5, step))
    }));
  }, []);

  // Reset wizard
  const resetWizard = useCallback(() => {
    setState({
      currentStep: 1,
      capturedImage: null,
      detectedIngredients: [],
      confirmedIngredients: [],
      selectedGoals: [],
      selectedTimeframe: 'today',
      generatedMeals: [],
      isLoading: false,
      error: null
    });
  }, []);

  // Camera access helper
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      return stream;
    } catch (error) {
      throw new Error('Camera access denied. Please check permissions.');
    }
  }, []);

  return {
    // State
    ...state,
    
    // Actions
    capturePhoto,
    detectIngredients,
    updateConfirmedIngredients,
    addIngredient,
    removeIngredient,
    updateGoals,
    updateTimeframe,
    generateMeals,
    nextStep,
    prevStep,
    goToStep,
    resetWizard,
    startCamera
  };
};

export default useIngredientDetection;