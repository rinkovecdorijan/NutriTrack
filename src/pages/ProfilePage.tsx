import { useState } from 'react'

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    age: 28,
    weight: 75,
    height: 180,
    activityLevel: 'moderate',
    calorieGoal: 2000
  })

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
    { value: 'light', label: 'Lightly active (light exercise 1-3 days/week)' },
    { value: 'moderate', label: 'Moderately active (moderate exercise 3-5 days/week)' },
    { value: 'active', label: 'Very active (hard exercise 6-7 days/week)' },
    { value: 'very_active', label: 'Extremely active (very hard exercise, physical job)' }
  ]

  const handleInputChange = (field: string, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-gradient">NutriTrack</span>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-primary-600 transition-colors">
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h1>
          
          <form className="space-y-6">
            {/* Personal Information */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Physical Information */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Physical Information</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    value={profile.age}
                    onChange={(e) => handleInputChange('age', Number(e.target.value))}
                    className="input-field"
                    min="1"
                    max="120"
                  />
                </div>
                
                <div>
                  <label className="form-label">Weight (kg)</label>
                  <input
                    type="number"
                    value={profile.weight}
                    onChange={(e) => handleInputChange('weight', Number(e.target.value))}
                    className="input-field"
                    min="20"
                    max="300"
                    step="0.1"
                  />
                </div>
                
                <div>
                  <label className="form-label">Height (cm)</label>
                  <input
                    type="number"
                    value={profile.height}
                    onChange={(e) => handleInputChange('height', Number(e.target.value))}
                    className="input-field"
                    min="100"
                    max="250"
                  />
                </div>
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Activity Level</h2>
              <div className="space-y-3">
                {activityLevels.map((level) => (
                  <label key={level.value} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="activityLevel"
                      value={level.value}
                      checked={profile.activityLevel === level.value}
                      onChange={(e) => handleInputChange('activityLevel', e.target.value)}
                      className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <span className="text-gray-700">{level.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Nutrition Goals */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Nutrition Goals</h2>
              <div>
                <label className="form-label">Daily Calorie Goal</label>
                <input
                  type="number"
                  value={profile.calorieGoal}
                  onChange={(e) => handleInputChange('calorieGoal', Number(e.target.value))}
                  className="input-field"
                  min="1000"
                  max="5000"
                  step="50"
                />
                <p className="text-sm text-gray-600 mt-1">
                  Based on your profile, we recommend around {Math.round(profile.weight * 15)} calories per day.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button type="button" className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>

        {/* Account Settings */}
        <div className="card mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Settings</h2>
          <div className="space-y-4">
            <button className="btn-secondary w-full md:w-auto">
              Change Password
            </button>
            <button className="btn-secondary w-full md:w-auto">
              Export Data
            </button>
            <button className="text-red-600 hover:text-red-700 font-medium">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage 