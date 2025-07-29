import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import OnboardingFlow from '../components/onboarding/OnboardingFlow';
import AppLayout from '../components/layout/AppLayout';
import toast from 'react-hot-toast';

interface OnboardingData {
  name: string;
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  dailyCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  dietaryRestrictions: string[];
  foodPreferences: string[];
}

const DashboardPage = () => {
  const { user } = useAuthStore();
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user has completed onboarding
    // For now, we'll check localStorage, but in production this would be from the database
    const completedOnboarding = localStorage.getItem(`onboarding-completed-${user?.id}`);
    setHasCompletedOnboarding(!!completedOnboarding);
    setIsLoading(false);
  }, [user]);

  const handleOnboardingComplete = async (data: OnboardingData) => {
    try {
      // In production, this would save to Supabase database
      console.log('Onboarding data:', data);
      
      // For now, save to localStorage
      localStorage.setItem(`onboarding-completed-${user?.id}`, 'true');
      localStorage.setItem(`user-profile-${user?.id}`, JSON.stringify(data));
      
      setHasCompletedOnboarding(true);
      toast.success(`Welcome to NutriTrack, ${data.name}! 🎉`);
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      toast.error('Something went wrong. Please try again.');
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  // Show onboarding if not completed
  if (!hasCompletedOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  // Show main app
  return <AppLayout />;
}

export default DashboardPage 