import React from 'react';
import { AuthScreen as SharedAuthScreen } from '@banana/shared';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { logIn, signUp } = useAuth();

  return (
    <SharedAuthScreen
      appName="banana"
      taglineLogin="Book trusted help for your home in minutes."
      taglineSignup="Get trusted help at your door in minutes."
      onLogin={logIn}
      onSignup={({ name, email, phone, password }) => signUp(email, password, name, phone)}
    />
  );
}
