/**
 * CampusEnroll - Root Navigator
 * Entry point for role-based navigation
 */

import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuthStore } from '../store/useAuthStore';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import StudentNavigator from './StudentNavigator';
import TeacherNavigator from './TeacherNavigator';
import AdminNavigator from './AdminNavigator';
import { logger } from '../utils/logger';

export type RootStackParamList = {
  Auth: undefined;
  Student: undefined;
  Teacher: undefined;
  Admin: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Auth Stack Navigator for login/register
 */
const AuthStack = createNativeStackNavigator();
function AuthStackNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen as any} />
      <AuthStack.Screen name="Register" component={RegisterScreen as any} />
    </AuthStack.Navigator>
  );
}

/**
 * Root Navigator: Main entry point
 */
export default function RootNavigator() {
  const user = useAuthStore((state) => state.user);

  // Listen for user state changes and persist to AsyncStorage
  useEffect(() => {
    if (user) {
      AsyncStorage.setItem('user', JSON.stringify(user)).catch(
        (error: unknown) => {
          logger.error('Failed to persist user', {
            error:
              error instanceof Error ? error.message : String(error),
          });
        }
      );
    } else {
      AsyncStorage.removeItem('user').catch((error: unknown) => {
        logger.error('Failed to remove user', {
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }
  }, [user]);

  // Not authenticated - show auth stack
  if (!user) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthStackNavigator as any} />
      </Stack.Navigator>
    );
  }

  // Authenticated - show role-based navigator
  if (user.role === 'student') {
    return <StudentNavigator />;
  }

  if (user.role === 'teacher') {
    return <TeacherNavigator />;
  }

  if (user.role === 'admin') {
    return <AdminNavigator />;
  }

  logger.warn('Unknown user role', { role: user.role });
  return null;
}

