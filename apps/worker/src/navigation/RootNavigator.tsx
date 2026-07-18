import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList, HomeTabParamList } from './types';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import JobsScreen from '../screens/JobsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const HomeTabs = createBottomTabNavigator<HomeTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} options={{ headerShown: true, title: '' }} />
    </AuthStack.Navigator>
  );
}

function HomeNavigator() {
  return (
    <HomeTabs.Navigator>
      <HomeTabs.Screen name="Jobs" component={JobsScreen} />
      <HomeTabs.Screen name="Profile" component={ProfileScreen} />
    </HomeTabs.Navigator>
  );
}

export default function RootNavigator() {
  const { firebaseUser, profile, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer>{!firebaseUser || !profile ? <AuthNavigator /> : <HomeNavigator />}</NavigationContainer>
  );
}
