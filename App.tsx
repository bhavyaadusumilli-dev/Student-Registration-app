/**
 * CampusEnroll - Main App Component
 * Initializes database, error boundary, and navigation
 * IMPORTANT: React-native-gesture-handler must be imported first
 */

import 'react-native-gesture-handler';
import React, { useEffect, useState, useRef, ReactNode } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  BackHandler,
} from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { openDatabase, initializePragmas } from './src/database/db';
import { initSchema } from './src/database/schema';
import { runSeed } from './src/database/seed';
import RootNavigator from './src/navigation/RootNavigator';
import { useAuthStore } from './src/store/useAuthStore';
import { logger } from './src/utils/logger';

// ──────────────────────────────
// Error Boundary
// ──────────────────────────────

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: { componentStack: string }) {
    logger.error('React Error Boundary caught', {
      error: error.message,
      stack: errorInfo.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.errorContainer}>
          <View style={styles.errorContent}>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>
              Please restart the app.
            </Text>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

// ──────────────────────────────
// Toast Configuration
// ──────────────────────────────

const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: '#10b981' }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{ fontSize: 15, fontWeight: '400' }}
      text2Style={{ fontSize: 13, color: '#666' }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{ borderLeftColor: '#ef4444' }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{ fontSize: 15, fontWeight: '400' }}
      text2Style={{ fontSize: 13, color: '#666' }}
    />
  ),
};

// ──────────────────────────────
// Main App Component
// ──────────────────────────────

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const initializationAttempted = useRef(false);

  useEffect(() => {
    if (initializationAttempted.current) return;
    initializationAttempted.current = true;

    const initialize = async (): Promise<void> => {
      try {
        logger.info('App: initializing');

        // Open database
        await openDatabase();
        logger.info('App: database connection opened');

        // Initialize PRAGMAs
        await initializePragmas();
        logger.info('App: PRAGMAs initialized');

        // Initialize schema
        await initSchema();
        logger.info('App: schema initialized');

        // Run seed (one-time)
        await runSeed();
        logger.info('App: seed completed');

        // Restore auth from AsyncStorage if available
        try {
          const savedUser = await AsyncStorage.getItem('user');
          if (savedUser) {
            const user = JSON.parse(savedUser);
            useAuthStore.getState().setUser(user);
            logger.info('App: auth restored from storage', {
              userId: user.id,
            });
          }
        } catch (error) {
          logger.warn('Could not restore auth', {
            error: error instanceof Error ? error.message : String(error),
          });
        }

        setIsInitialized(true);
        logger.info('App: initialization complete');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown initialization error';
        logger.error('App: initialization failed', { error: message });
        setInitError(message);
      }
    };

    initialize();
  }, []);

  // Handle hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        // Prevent back navigation in protected screens
        // This is handled by navigation strategy
        return false;
      }
    );

    return () => backHandler.remove();
  }, []);

  if (!isInitialized) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <View style={styles.splashContent}>
          <Text style={styles.splashTitle}>CampusEnroll</Text>
          <Text style={styles.splashSubtitle}>
            {initError ? `Error: ${initError}` : 'Initializing...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.container}>
        <NavigationContainer theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
        <Toast config={toastConfig} />
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

// ──────────────────────────────
// Styles
// ──────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1D4ED8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    alignItems: 'center',
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  splashSubtitle: {
    fontSize: 14,
    color: '#ccc',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

// ──────────────────────────────
// Navigation Theme
// ──────────────────────────────

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1D4ED8',
    background: '#f5f5f5',
    card: '#fff',
    text: '#111827',
    border: '#E5E7EB',
  },
};

