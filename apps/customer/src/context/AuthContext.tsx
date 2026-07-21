import React, { createContext, useContext, useMemo } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, fetchUserProfile, saveUserProfile, useAuthState, UserProfile } from '@banana/shared';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  initializing: boolean;
  signUp: (email: string, password: string, name: string, phone: string) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { firebaseUser, profile, initializing, setProfile } = useAuthState('customer');

  const signUp = async (email: string, password: string, name: string, phone: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const newProfile: UserProfile = {
      uid: credential.user.uid,
      email,
      name,
      phone,
      role: 'customer',
      createdAt: Date.now(),
    };
    await saveUserProfile(newProfile);
    setProfile(newProfile);
  };

  const logIn = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const fetchedProfile = await fetchUserProfile(credential.user.uid);
    if (fetchedProfile && fetchedProfile.role !== 'customer') {
      await signOut(auth);
      throw new Error('This account is registered as a worker. Please use the banana Worker app instead.');
    }
  };

  const logOut = () => signOut(auth);

  const value = useMemo(
    () => ({ firebaseUser, profile, initializing, signUp, logIn, logOut }),
    [firebaseUser, profile, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
