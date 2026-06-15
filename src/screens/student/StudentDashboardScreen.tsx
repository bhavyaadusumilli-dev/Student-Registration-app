/**
 * CampusEnroll - Student Dashboard Screen
 * Welcome screen with stats and navigation
 */

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import { useRegistrationStore } from '../../store/useRegistrationStore';
import AppButton from '../../components/common/AppButton';
import { logger } from '../../utils/logger';

type StudentStackParamList = {
  StudentDashboard: undefined;
  SubjectList: undefined;
  Enrollments: undefined;
};

type Props = NativeStackScreenProps<StudentStackParamList, 'StudentDashboard'>;

export default function StudentDashboardScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);
  const subjects = useSubjectStore((state) => state.subjects);
  const registrations = useRegistrationStore((state) => state.registrations);

  const [totalSeats, setTotalSeats] = useState(0);

  useEffect(() => {
    // Calculate total available seats
    const total = subjects.reduce((sum, s) => sum + (s.seats_available || 0), 0);
    setTotalSeats(total);
  }, [subjects]);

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
              // Navigation will be handled by RootNavigator based on user state
              logger.info('Student logged out');
            } catch (error) {
              logger.error('Logout failed', {
                error: error instanceof Error ? error.message : String(error),
              });
            }
          },
        },
      ]
    );
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.name}>{user.name}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out" size={28} color="#dc3545" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statCard1]}>
          <Text style={styles.statValue}>{subjects.length}</Text>
          <Text style={styles.statLabel}>Total Subjects</Text>
        </View>
        <View style={[styles.statCard, styles.statCard2]}>
          <Text style={styles.statValue}>{registrations.length}</Text>
          <Text style={styles.statLabel}>My Enrollments</Text>
        </View>
        <View style={[styles.statCard, styles.statCard3]}>
          <Text style={styles.statValue}>{totalSeats}</Text>
          <Text style={styles.statLabel}>Available Seats</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <AppButton
          label="Browse Subjects"
          onPress={() => navigation.navigate('SubjectList' as any)}
          style={styles.actionButton}
        />
        <AppButton
          label="My Classes"
          onPress={() => navigation.navigate('Enrollments' as any)}
          variant="secondary"
          style={styles.actionButton}
        />
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStatsContainer}>
        <Text style={styles.quickStatsTitle}>Quick Stats</Text>
        <View style={styles.quickStatRow}>
          <Ionicons name="book-outline" size={20} color="#1D4ED8" />
          <Text style={styles.quickStatText}>
            Explore {Math.max(0, subjects.length - registrations.length)} more subjects
          </Text>
        </View>
        <View style={styles.quickStatRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
          <Text style={styles.quickStatText}>
            You're enrolled in {registrations.length} class{registrations.length !== 1 ? 'es' : ''}
          </Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcome: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111',
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statCard1: {
    backgroundColor: '#e3f2fd',
  },
  statCard2: {
    backgroundColor: '#f0f4ff',
  },
  statCard3: {
    backgroundColor: '#e8f5e9',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  actionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  actionButton: {
    minHeight: 50,
  },
  quickStatsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1D4ED8',
  },
  quickStatsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
    marginBottom: 12,
  },
  quickStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  quickStatText: {
    fontSize: 13,
    color: '#666',
  },
});
