import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProfileTab: React.FC = () => {
  const navigate = useNavigate();

  // Redirect to the new profile page immediately
  useEffect(() => {
    navigate('/profile');
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-6"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Redirecting to Profile</h2>
        <p className="text-gray-600">Taking you to your account settings...</p>
      </div>
    </div>
  );
};

export default ProfileTab;