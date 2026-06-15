/**
 * CampusEnroll - Register Screen
 * Students self-register with name, email, and password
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
import { createStudent } from '../../services/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { AppError, ValidationError } from '../../types';
import { logger } from '../../utils/logger';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async (): Promise<void> => {
    setErrorMessage(null);

    // Client-side validation
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const user = await createStudent(name, email, password);
      setUser(user);

      Toast.show({
        type: 'success',
        text1: 'Registration Successful',
        text2: `Welcome to CampusEnroll, ${user.name}!`,
        duration: 2000,
      });

      logger.info('Student registered successfully', {
        userId: user.id,
        email: user.email,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        setErrorMessage(error.message);
      } else if (error instanceof AppError) {
        setErrorMessage(error.message);
        logger.warn('Registration failed', { code: error.code, email });
      } else {
        const message = error instanceof Error ? error.message : 'Registration failed';
        setErrorMessage(message);
        logger.error('Registration error', { error: message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join CampusEnroll</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Sign Up</Text>

        <ErrorBanner
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />

        <FormInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="John Doe"
          autoCapitalize="words"
          editable={!loading}
          errorMessage={null}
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

        <FormInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
          errorMessage={null}
        />

        <AppButton
          label={loading ? 'Creating Account...' : 'Sign Up'}
          onPress={handleRegister}
          disabled={loading}
          isLoading={loading}
          style={styles.button}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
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
});

