/**
 * CampusEnroll - Admin Navigation
 * Stack: Dashboard -> Add/Edit Subject -> Subject Detail
 */

import React from 'react';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AddSubjectScreen from '../screens/admin/AddSubjectScreen';
import EditSubjectScreen from '../screens/admin/EditSubjectScreen';
import AdminSubjectDetailScreen from '../screens/admin/AdminSubjectDetailScreen';

const Stack = createNativeStackNavigator();

/**
 * Admin Navigator: Main entry point
 */
export default function AdminNavigator() {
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
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddSubject"
        component={AddSubjectScreen}
        options={{ title: 'Add Subject' }}
      />
      <Stack.Screen
        name="EditSubject"
        component={EditSubjectScreen}
        options={{ title: 'Edit Subject' }}
      />
      <Stack.Screen
        name="AdminSubjectDetail"
        component={AdminSubjectDetailScreen}
        options={{ title: 'Subject Details' }}
      />
    </Stack.Navigator>
  );
}
