/**
 * CampusEnroll - Teacher Navigation
 * Stack: Dashboard -> Subject Detail
 */

import React from 'react';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';

import TeacherDashboardScreen from '../screens/teacher/TeacherDashboardScreen';
import TeacherSubjectDetailScreen from '../screens/teacher/TeacherSubjectDetailScreen';

const Stack = createNativeStackNavigator();

/**
 * Teacher Navigator: Main entry point
 */
export default function TeacherNavigator() {
  const screenOptions: NativeStackNavigationOptions = {
    headerStyle: {
      backgroundColor: '#fff',
    },
    headerTitleStyle: {
      fontWeight: '600',
      fontSize: 18,
    },
    headerTintColor: '#1D4ED8',
    headerBackTitle: 'Back',
  };

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="TeacherDashboard"
        component={TeacherDashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TeacherSubjectDetail"
        component={TeacherSubjectDetailScreen}
        options={{ title: 'Subject Details' }}
      />
    </Stack.Navigator>
  );
}
