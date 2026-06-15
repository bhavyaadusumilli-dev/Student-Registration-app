/**
 * CampusEnroll - Student Navigation
 * Bottom tabs navigator for student role
 */

import React from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuthStore } from '../store/useAuthStore';
import StudentDashboardScreen from '../screens/student/StudentDashboardScreen';
import SubjectListScreen from '../screens/student/SubjectListScreen';
import SubjectDetailScreen from '../screens/student/SubjectDetailScreen';
import MyEnrollmentsScreen from '../screens/student/MyEnrollmentsScreen';
import { logger } from '../utils/logger';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

/**
 * Subject Stack: Browse and enroll in subjects
 */
function SubjectStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerBackTitle: 'Back',
        headerTintColor: '#1D4ED8',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="SubjectList"
        component={SubjectListScreen as any}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SubjectDetail"
        component={SubjectDetailScreen as any}
        options={{ title: 'Subject Details' }}
      />
    </Stack.Navigator>
  );
}

/**
 * Enrollments Stack: View and manage registrations
 */
function EnrollmentsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerBackTitle: 'Back',
        headerTintColor: '#1D4ED8',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="Enrollments"
        component={MyEnrollmentsScreen as any}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SubjectListForSwap"
        component={SubjectListScreen as any}
        options={{
          title: 'Swap Class',
          headerBackTitle: 'Cancel',
        }}
      />
    </Stack.Navigator>
  );
}

/**
 * Student Navigator: Main entry point with bottom tabs
 */
export default function StudentNavigator() {
  const clearUser = useAuthStore((state) => state.clearUser);

  const handleLogout = (): void => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('user');
              clearUser();
              logger.info('Student logged out from navigation');
            } catch (error) {
              logger.error('Logout error', {
                error: error instanceof Error ? error.message : String(error),
              });
            }
          },
        },
      ]
    );
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerTintColor: '#1D4ED8',
        headerRight: () => (
          <TouchableOpacity
            onPress={handleLogout}
            style={{ marginRight: 16 }}
          >
            <Ionicons name="log-out" size={24} color="#dc3545" />
          </TouchableOpacity>
        ),
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          paddingBottom: 4,
          paddingTop: 8,
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: string = 'home';

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'SubjectList') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'MyEnrollments') {
            iconName = focused ? 'checkmark-done' : 'checkmark-done-outline';
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={StudentDashboardScreen as any}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="SubjectList"
        component={SubjectStack}
        options={{
          title: 'Subjects',
          tabBarLabel: 'Subjects',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="MyEnrollments"
        component={EnrollmentsStack}
        options={{
          title: 'My Classes',
          tabBarLabel: 'Classes',
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
