import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Briefcase, Clock, House, User } from 'lucide-react-native';
import { colors } from '@banana/shared';
import { useAuth } from '../context/AuthContext';
import type { AuthStackParamList, JobsStackParamList, HomeTabParamList } from './types';
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import JobsListScreen from '../screens/JobsListScreen';
import JobRequestDetailScreen from '../screens/JobRequestDetailScreen';
import ActiveJobScreen from '../screens/ActiveJobScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const JobsStack = createNativeStackNavigator<JobsStackParamList>();
const HomeTabs = createBottomTabNavigator<HomeTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Auth" component={AuthScreen} />
    </AuthStack.Navigator>
  );
}

function JobsNavigator() {
  return (
    <JobsStack.Navigator>
      <JobsStack.Screen name="JobsList" component={JobsListScreen} options={{ headerShown: false }} />
      <JobsStack.Screen name="JobRequestDetail" component={JobRequestDetailScreen} options={{ headerShown: false }} />
      <JobsStack.Screen name="ActiveJob" component={ActiveJobScreen} options={{ headerShown: false }} />
    </JobsStack.Navigator>
  );
}

function HomeNavigator() {
  return (
    <HomeTabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.text,
        tabBarStyle: { borderTopColor: colors.divider, borderTopWidth: 1 },
      }}
    >
      <HomeTabs.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }}
      />
      <HomeTabs.Screen
        name="JobsTab"
        component={JobsNavigator}
        options={{ title: 'Jobs', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <HomeTabs.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarIcon: ({ color, size }) => <Clock color={color} size={size} /> }}
      />
      <HomeTabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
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
