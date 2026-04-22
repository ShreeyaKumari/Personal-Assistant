import { useState, useEffect } from 'react';
import { UserProfile } from '../lib/userProfile';

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user_secretary_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure legacy profiles get the preferences field
      if (!parsed.preferences) {
        parsed.preferences = [];
      }
      setProfile(parsed);
    } else {
      setIsFirstTime(true);
    }
  }, []);

  const saveProfile = (newProfile: UserProfile) => {
    localStorage.setItem('user_secretary_profile', JSON.stringify(newProfile));
    setProfile(newProfile);
    setIsFirstTime(false);
  };

  return { profile, isFirstTime, saveProfile };
}
