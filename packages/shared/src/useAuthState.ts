import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from './firebase';
import { fetchUserProfile } from './userProfile';
import { UserProfile, UserRole } from './types';

export interface AuthState {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  initializing: boolean;
  setProfile: (profile: UserProfile | null) => void;
}

// Both apps share one Firebase Auth project, so the same credentials work on
// either app — expectedRole guards against a customer session ending up
// signed into the worker app (or vice versa) after a persisted session restores.
export function useAuthState(expectedRole: UserRole): AuthState {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setInitializing(false);
        return;
      }

      const fetchedProfile = await fetchUserProfile(user.uid);
      if (fetchedProfile && fetchedProfile.role !== expectedRole) {
        await signOut(auth);
        setFirebaseUser(null);
        setProfile(null);
        setInitializing(false);
        return;
      }

      setFirebaseUser(user);
      setProfile(fetchedProfile);
      setInitializing(false);
    });
    return unsubscribe;
  }, [expectedRole]);

  return { firebaseUser, profile, initializing, setProfile };
}
