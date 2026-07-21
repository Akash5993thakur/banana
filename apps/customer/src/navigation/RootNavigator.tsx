import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Calendar, House, User } from 'lucide-react-native';
import { colors } from '@banana/shared';
import { useAuth } from '../context/AuthContext';
import type {
  AuthStackParamList,
  BookStackParamList,
  BookingsStackParamList,
  ProfileStackParamList,
  HomeTabParamList,
} from './types';
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import ServiceListScreen from '../screens/ServiceListScreen';
import BookingFormScreen from '../screens/BookingFormScreen';
import BookingListScreen from '../screens/BookingListScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddressesScreen from '../screens/AddressesScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const BookStack = createNativeStackNavigator<BookStackParamList>();
const BookingsStack = createNativeStackNavigator<BookingsStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();
const HomeTabs = createBottomTabNavigator<HomeTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Auth" component={AuthScreen} />
    </AuthStack.Navigator>
  );
}

function BookNavigator() {
  return (
    <BookStack.Navigator>
      <BookStack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <BookStack.Screen name="ServiceList" component={ServiceListScreen} options={{ headerShown: false }} />
      <BookStack.Screen name="BookingForm" component={BookingFormScreen} options={{ headerShown: false }} />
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

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
      <ProfileStack.Screen name="Addresses" component={AddressesScreen} options={{ title: 'Addresses' }} />
    </ProfileStack.Navigator>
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
        name="Book"
        component={BookNavigator}
        options={{ tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }}
      />
      <HomeTabs.Screen
        name="MyBookings"
        component={BookingsNavigator}
        options={{ title: 'My Bookings', tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} /> }}
      />
      <HomeTabs.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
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
