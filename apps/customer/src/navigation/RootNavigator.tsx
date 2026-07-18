import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import type {
  AuthStackParamList,
  BookStackParamList,
  BookingsStackParamList,
  HomeTabParamList,
} from './types';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CategoryDetailScreen from '../screens/CategoryDetailScreen';
import BookingFormScreen from '../screens/BookingFormScreen';
import BookingListScreen from '../screens/BookingListScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const BookStack = createNativeStackNavigator<BookStackParamList>();
const BookingsStack = createNativeStackNavigator<BookingsStackParamList>();
const HomeTabs = createBottomTabNavigator<HomeTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} options={{ headerShown: true, title: '' }} />
    </AuthStack.Navigator>
  );
}

function BookNavigator() {
  return (
    <BookStack.Navigator>
      <BookStack.Screen name="Categories" component={CategoriesScreen} options={{ headerShown: false }} />
      <BookStack.Screen name="CategoryDetail" component={CategoryDetailScreen} options={{ title: '' }} />
      <BookStack.Screen name="BookingForm" component={BookingFormScreen} options={{ title: '' }} />
      <BookStack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ title: 'Booking' }} />
    </BookStack.Navigator>
  );
}

function BookingsNavigator() {
  return (
    <BookingsStack.Navigator>
      <BookingsStack.Screen name="BookingList" component={BookingListScreen} options={{ title: 'My Bookings' }} />
      <BookingsStack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ title: 'Booking' }} />
    </BookingsStack.Navigator>
  );
}

function HomeNavigator() {
  return (
    <HomeTabs.Navigator screenOptions={{ headerShown: false }}>
      <HomeTabs.Screen name="Book" component={BookNavigator} />
      <HomeTabs.Screen name="MyBookings" component={BookingsNavigator} options={{ title: 'My Bookings' }} />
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
