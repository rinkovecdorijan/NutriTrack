import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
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
    const checkOnboardingStatus = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        // Check if user has a profile in the database (real onboarding check)
        const { data: profile, error } = await supabase
          .from('users')
          .select('profile')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          // PGRST116 = no rows returned, which is expected for new users
          console.error('Error checking user profile:', error);
        }

        // User has completed onboarding if they have a profile with basic data
        const hasValidProfile = profile?.profile && 
                               profile.profile.name && 
                               profile.profile.age && 
                               profile.profile.calorie_goal;

        if (hasValidProfile) {
          setHasCompletedOnboarding(true);
          // Update localStorage to match database state
          localStorage.setItem(`onboarding-completed-${user.id}`, 'true');
        } else {
          setHasCompletedOnboarding(false);
          // Clear any stale localStorage data
          localStorage.removeItem(`onboarding-completed-${user.id}`);
          localStorage.removeItem(`user-profile-${user.id}`);
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setHasCompletedOnboarding(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [user]);

  const handleOnboardingComplete = async (data: OnboardingData) => {
    if (!user) {
      toast.error('User not authenticated');
      return;
    }

    try {
      // Save profile data to Supabase database
      const profileData = {
        name: data.name,
        age: data.age,
        weight: data.weight,
        height: data.height,
        activity_level: data.activityLevel,
        goal: data.goal,
        calorie_goal: data.dailyCalories,
        protein_goal: data.targetProtein,
        carb_goal: data.targetCarbs,
        fat_goal: data.targetFat,
        dietary_restrictions: data.dietaryRestrictions,
        food_preferences: data.foodPreferences
      };

      const { error } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email,
          profile: profileData,
          created_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error saving profile to database:', error);
        toast.error('Failed to save profile. Please try again.');
        return;
      }

      // Update localStorage to match database state
      localStorage.setItem(`onboarding-completed-${user.id}`, 'true');
      localStorage.setItem(`user-profile-${user.id}`, JSON.stringify(data));
      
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