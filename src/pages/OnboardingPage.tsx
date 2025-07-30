import React from 'react';
import { useNavigate } from 'react-router-dom';
import UnifiedOnboarding from '../components/onboarding/UnifiedOnboarding';
import { useAuthStore } from '../stores/authStore';

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleOnboardingComplete = () => {
    // Redirect to dashboard after onboarding completion
    navigate('/dashboard', { replace: true });
  };

  // Redirect to login if no user
  if (!user) {
    navigate('/login', { replace: true });
    return null;
  }

  return (
    <UnifiedOnboarding onComplete={handleOnboardingComplete} />
  );
};

export default OnboardingPage;