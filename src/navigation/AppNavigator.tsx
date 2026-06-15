import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type {
  RootStackParamList,
} from './types';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

import DashboardScreen from '../screens/main/DashboardScreen';
import CourseListScreen from '../screens/main/CourseListScreen';
import CourseDetailScreen from '../screens/main/CourseDetailScreen';
import MyEnrollmentsScreen from '../screens/main/MyEnrollmentsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

type AppNavigatorProps = {
  isAuthenticated: boolean;
  userName?: string;
  onLoginSuccess: (userName: string) => void;
  onLogout: () => void;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator({
  isAuthenticated,
  userName,
  onLoginSuccess,
  onLogout,
}: AppNavigatorProps) {
  return (
    <Stack.Navigator
      key={isAuthenticated ? 'main' : 'auth'}
      initialRouteName={isAuthenticated ? 'Dashboard' : 'Login'}
    >
      {!isAuthenticated ? (
        <Stack.Group screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login">
            {props => <LoginScreen {...props} onLoginSuccess={onLoginSuccess} />}
          </Stack.Screen>
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Group>
      ) : (
        <Stack.Group screenOptions={{ headerShown: true }}>
          <Stack.Screen
            name="Dashboard"
            options={{ title: 'Dashboard' }}
            initialParams={{ userName: userName ?? 'Student' }}
          >
            {props => <DashboardScreen {...props} onLogout={onLogout} />}
          </Stack.Screen>
          <Stack.Screen
            name="CourseList"
            component={CourseListScreen}
            options={{ title: 'Courses' }}
          />
          <Stack.Screen
            name="CourseDetail"
            component={CourseDetailScreen}
            options={{ title: 'Course' }}
          />
          <Stack.Screen
            name="MyEnrollments"
            component={MyEnrollmentsScreen}
            options={{ title: 'My Enrollments' }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Profile' }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
