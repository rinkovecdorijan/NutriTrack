import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UnifiedOnboarding from '../components/onboarding/UnifiedOnboarding';
import { useAuthStore } from '../stores/authStore';
import useCostEffectiveMealPlanner from '../hooks/useCostEffectiveMealPlanner';

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { checkOnboardingStatus } = useCostEffectiveMealPlanner();
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    const checkAndRedirect = async () => {
      if (!user) {
        console.log('OnboardingPage: No user found, redirecting to login');
        navigate('/login', { replace: true });
        return;
      }

      // Prevent multiple checks
      if (hasChecked) {
        console.log('OnboardingPage: Already checked, skipping');
        return;
      }

      console.log('OnboardingPage: Checking onboarding status for user:', user.id);
      setHasChecked(true);
      
      try {
        // Check if user has already completed onboarding
        const hasCompleted = await checkOnboardingStatus();
        console.log('OnboardingPage: Onboarding completed?', hasCompleted);
        
        if (hasCompleted) {
          // User has already completed onboarding, redirect to dashboard
          console.log('OnboardingPage: User has completed onboarding, redirecting to dashboard');
          navigate('/dashboard', { replace: true });
        } else {
          // User needs to complete onboarding
          console.log('OnboardingPage: User needs onboarding, showing onboarding flow');
          setIsCheckingOnboarding(false);
        }
      } catch (error) {
        console.error('OnboardingPage: Error checking onboarding status:', error);
        // If there's an error, show onboarding flow as fallback
        setIsCheckingOnboarding(false);
      }
    };

    checkAndRedirect();
  }, [user, navigate, checkOnboardingStatus, hasChecked]);

  const handleOnboardingComplete = () => {
    // Redirect to dashboard after onboarding completion
    console.log('OnboardingPage: Onboarding completed, redirecting to dashboard');
    navigate('/dashboard', { replace: true });
  };

  // Show loading while checking onboarding status
  if (isCheckingOnboarding) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Setting up your account</h2>
          <p className="text-gray-600">Just a moment while we check your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <UnifiedOnboarding onComplete={handleOnboardingComplete} />
  );
};

export default OnboardingPage;