/**
 * CampusEnroll - Admin Dashboard Screen
 * Manage all subjects with CRUD operations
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
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

import { getSubjects, deleteSubject } from '../../services/subjectService';
import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import SubjectCard from '../../components/SubjectCard';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/common/ErrorBanner';
import ConfirmDialog from '../../utils/confirmDialog';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'AdminDashboard'>;

export default function AdminDashboardScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);
  const subjects = useSubjectStore((state) => state.subjects);
  const setSubjects = useSubjectStore((state) => state.setSubjects);
  const removeSubject = useSubjectStore((state) => state.removeSubject);
  const setLoading = useSubjectStore((state) => state.setLoading);
  const isLoading = useSubjectStore((state) => state.isLoading);

  const [error, setError] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      const data = await getSubjects();
      setSubjects(data);
      logger.info('All subjects loaded', { count: data.length });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load subjects';
      setError(message);
      logger.error('Failed to load subjects', { error: message });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async (): Promise<void> => {
    setIsRefreshing(true);
    await loadSubjects();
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
              logger.info('Admin logged out');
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

  const handleDelete = (subjectId: number, subjectName: string): void => {
    ConfirmDialog({
      title: 'Delete Subject',
      message: `Permanently delete "${subjectName}"? All enrollments will be removed.`,
      destructive: true,
      onConfirm: async () => {
        setDeleteLoading(subjectId);
        try {
          await deleteSubject(subjectId);
          removeSubject(subjectId);
          Toast.show({
            type: 'success',
            text1: 'Deleted',
            text2: `"${subjectName}" removed`,
          });
          logger.info('Subject deleted', { subjectId });
        } catch (err) {
          const message =
            err instanceof AppError ? err.message : 'Delete failed';
          setError(message);
          logger.error('Delete failed', { error: message });
        } finally {
          setDeleteLoading(null);
        }
      },
    });
  };

  const renderSubject = ({ item }: any): JSX.Element => (
    <View style={styles.cardContainer}>
      <SubjectCard
        subject={item}
        onPress={() =>
          navigation.navigate('AdminSubjectDetail' as any, {
            subjectId: item.id,
          })
        }
        onEdit={() =>
          navigation.navigate('EditSubject' as any, { subjectId: item.id })
        }
        onDelete={() => handleDelete(item.id, item.name)}
        isDeleting={deleteLoading === item.id}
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
          <Text style={styles.welcome}>System Admin</Text>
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
          <Text style={styles.statLabel}>Total Subjects</Text>
        </View>
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title}>All Classes</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('AddSubject' as any)}
        >
          <Ionicons name="add-circle" size={28} color="#1D4ED8" />
        </Pressable>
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
          <EmptyState
            message="No subjects yet"
            actionLabel="Add First Subject"
            onAction={() => navigation.navigate('AddSubject' as any)}
          />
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
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  addButton: {
    padding: 4,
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
