/**
 * CampusEnroll - Teacher Dashboard Screen
 * View assigned subjects and statistics
 */

import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { getSubjectsByTeacher } from '../../services/subjectService';
import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import SubjectCard from '../../components/SubjectCard';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/common/ErrorBanner';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'TeacherDashboard'>;

export default function TeacherDashboardScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);
  const subjects = useSubjectStore((state) => state.subjects);
  const setSubjects = useSubjectStore((state) => state.setSubjects);
  const setLoading = useSubjectStore((state) => state.setLoading);
  const isLoading = useSubjectStore((state) => state.isLoading);

  const [error, setError] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [totalEnrolled, setTotalEnrolled] = useState(0);

  useEffect(() => {
    loadTeacherSubjects();
  }, []);

  useEffect(() => {
    // Calculate total enrolled across all subjects
    const total = subjects.reduce(
      (sum, s) => sum + (s.capacity - (s.seats_available || 0)),
      0
    );
    setTotalEnrolled(total);
  }, [subjects]);

  const loadTeacherSubjects = async (): Promise<void> => {
    if (!user) return;

    setLoading(true);
    setError('');
    try {
      const data = await getSubjectsByTeacher(user.id, user.id, user.role);
      setSubjects(data);
      logger.info('Teacher subjects loaded', { count: data.length });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load subjects';
      setError(message);
      logger.error('Failed to load teacher subjects', { error: message });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async (): Promise<void> => {
    setIsRefreshing(true);
    await loadTeacherSubjects();
    setIsRefreshing(false);
  };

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
              logger.info('Teacher logged out');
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

  const handleSubjectPress = (subjectId: number): void => {
    navigation.navigate('TeacherSubjectDetail' as any, { subjectId });
  };

  const renderSubject = ({ item }: any): JSX.Element => (
    <View style={styles.cardContainer}>
      <SubjectCard
        subject={item}
        onPress={() => handleSubjectPress(item.id)}
        isTeacherView
      />
    </View>
  );

  if (isLoading && subjects.length === 0) {
    return <LoadingOverlay visible size="large" />;
  }

  return (
    <View style={styles.container}>
      {error && (
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          isDismissible
        />
      )}

      <View style={styles.headerContainer}>
        <View>
          <Text style={styles.welcome}>Welcome,</Text>
          <Text style={styles.name}>{user?.name}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out" size={28} color="#dc3545" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.stat1]}>
          <Text style={styles.statValue}>{subjects.length}</Text>
          <Text style={styles.statLabel}>My Subjects</Text>
        </View>
        <View style={[styles.statCard, styles.stat2]}>
          <Text style={styles.statValue}>{totalEnrolled}</Text>
          <Text style={styles.statLabel}>Total Students</Text>
        </View>
      </View>

      <View style={styles.title}>
        <Text style={styles.titleText}>Your Classes</Text>
      </View>

      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderSubject}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#1D4ED8"
          />
        }
        ListEmptyComponent={
          <EmptyState message="No subjects assigned yet" />
        }
        scrollEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcome: {
    fontSize: 13,
    color: '#666',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 1,
    elevation: 1,
  },
  stat1: {
    backgroundColor: '#e3f2fd',
  },
  stat2: {
    backgroundColor: '#f0f4ff',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  title: {
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardContainer: {
    marginHorizontal: 8,
    marginVertical: 6,
  },
});
