/**
 * CampusEnroll - Login Screen
 * For students, teachers, and admin
 */

import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';

import FormInput from '../../components/common/FormInput';
import AppButton from '../../components/common/AppButton';
import ErrorBanner from '../../components/common/ErrorBanner';
import { loginUser } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const setUser = useAuthStore((state) => state.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (): Promise<void> => {
    setErrorMessage(null);

    // Basic client-side validation
    if (!email.trim() || !password) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const user = await loginUser(email, password);
      setUser(user);

      // Dispatch success toast
      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: `Welcome back, ${user.name}!`,
        visibilityTime: 2000,
      });

      logger.info('User logged in successfully', {
        userId: user.id,
        role: user.role,
      });
    } catch (error) {
      if (error instanceof AppError) {
        setErrorMessage(error.message);
        logger.warn('Login failed', {
          code: error.code,
          email: email.trim(),
        });
      } else {
        const message = error instanceof Error ? error.message : 'Login failed';
        setErrorMessage(message);
        logger.error('Login error', { error: message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>CampusEnroll</Text>
        <Text style={styles.subtitle}>Student Registration System</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Sign In</Text>

        <ErrorBanner
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />

        <FormInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="your@university.edu"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
          errorMessage={null}
        />

        <FormInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
          errorMessage={null}
        />

        <AppButton
          label={loading ? 'Signing in...' : 'Sign In'}
          onPress={handleLogin}
          disabled={loading}
          isLoading={loading}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register' as any)}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo Credentials</Text>
          <Text style={styles.demoText}>Student: alice@university.edu / student123</Text>
          <Text style={styles.demoText}>Teacher: john.doe@university.edu / teacher123</Text>
          <Text style={styles.demoText}>Admin: admin@university.edu / admin123</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#1D4ED8',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#ccc',
  },
  formContainer: {
    marginTop: 30,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 20,
  },
  button: {
    marginTop: 20,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  footerLink: {
    fontSize: 14,
    color: '#1D4ED8',
    fontWeight: '600',
  },
  demoBox: {
    marginTop: 30,
    padding: 12,
    backgroundColor: '#fffacd',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd700',
  },
  demoTitle: {
    fontWeight: '700',
    fontSize: 13,
    color: '#333',
    marginBottom: 6,
  },
  demoText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 4,
  },
});
