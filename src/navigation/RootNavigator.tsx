import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList, CustomerStackParamList, WorkerStackParamList } from './types';
import RoleSelectScreen from '../screens/auth/RoleSelectScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import CustomerHomeScreen from '../screens/customer/CustomerHomeScreen';
import WorkerHomeScreen from '../screens/worker/WorkerHomeScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const CustomerStack = createNativeStackNavigator<CustomerStackParamList>();
const WorkerStack = createNativeStackNavigator<WorkerStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} options={{ headerShown: true, title: '' }} />
      <AuthStack.Screen name="Signup" component={SignupScreen} options={{ headerShown: true, title: '' }} />
    </AuthStack.Navigator>
  );
}

function CustomerNavigator() {
  return (
    <CustomerStack.Navigator screenOptions={{ headerShown: false }}>
      <CustomerStack.Screen name="CustomerHome" component={CustomerHomeScreen} />
    </CustomerStack.Navigator>
  );
}

function WorkerNavigator() {
  return (
    <WorkerStack.Navigator screenOptions={{ headerShown: false }}>
      <WorkerStack.Screen name="WorkerHome" component={WorkerHomeScreen} />
    </WorkerStack.Navigator>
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
    <NavigationContainer>
      {!firebaseUser || !profile ? (
        <AuthNavigator />
      ) : profile.role === 'customer' ? (
        <CustomerNavigator />
      ) : (
        <WorkerNavigator />
      )}
    </NavigationContainer>
  );
}
