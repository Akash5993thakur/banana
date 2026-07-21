import React from 'react';
import { AuthScreen as SharedAuthScreen } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { logIn, signUp } = useAuth();

  return (
    <SharedAuthScreen
      appName="banana Worker"
      taglineLogin="Get job requests near you."
      taglineSignup="Start earning with jobs near you."
      onLogin={logIn}
      onSignup={({ name, email, phone, password }) => signUp(email, password, name, phone)}
    />
  );
}
