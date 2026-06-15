/**
 * CampusEnroll - Admin Subject Detail Screen
 * View subject details and manage student enrollments
 */

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  FlatList,
  StyleSheet,
  Text,
  View,
  RefreshControl,
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

import { getSubjectById } from '../../services/subjectService';
import { getEnrolledStudents, adminDropStudent } from '../../services/registrationService';
import { useAuthStore } from '../../store/useAuthStore';
import { useRegistrationStore } from '../../store/useRegistrationStore';
import StudentRow from '../../components/StudentRow';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import ErrorBanner from '../../components/common/ErrorBanner';
import ConfirmDialog from '../../utils/confirmDialog';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'AdminSubjectDetail'>;

export default function AdminSubjectDetailScreen({ route }: Props) {
  const { subjectId } = route.params as { subjectId: number };
  const user = useAuthStore((state) => state.user);
  const removeRegistration = useRegistrationStore((state) => state.removeRegistration);

  const [subject, setSubject] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string>('');
  const [capacityPercent, setCapacityPercent] = useState(0);
  const [removeLoading, setRemoveLoading] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, [subjectId]);

  useEffect(() => {
    if (subject?.capacity) {
      const percent = ((subject.capacity - (subject.seats_available || 0)) / subject.capacity) * 100;
      setCapacityPercent(percent);
    }
  }, [subject]);

  const loadData = async (): Promise<void> => {
    if (!user) return;

    setIsLoading(true);
    setError('');
    try {
      const [subjectData, studentsData] = await Promise.all([
        getSubjectById(subjectId),
        getEnrolledStudents(user.id, user.id, user.role),
      ]);

      if (!subjectData) {
        throw new Error('Subject not found');
      }

      setSubject(subjectData);
      const filtered = studentsData.filter((s: any) => s.subject_id === subjectId);
      setStudents(filtered);

      logger.info('Admin subject data loaded', {
        subjectId,
        studentCount: filtered.length,
      });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load data';
      setError(message);
      logger.error('Failed to load admin subject data', { error: message });
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async (): Promise<void> => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const handleRemoveStudent = (registrationId: number, studentName: string): void => {
    ConfirmDialog({
      title: 'Remove Student',
      message: `Drop ${studentName} from this class?`,
      destructive: true,
      onConfirm: async () => {
        setRemoveLoading(registrationId);
        try {
          await adminDropStudent(registrationId);
          removeRegistration(registrationId);
          setStudents((prev) =>
            prev.filter((s) => s.registration_id !== registrationId)
          );
          Toast.show({
            type: 'success',
            text1: 'Removed',
            text2: `${studentName} dropped from class`,
          });
          logger.info('Student removed by admin', { registrationId });
        } catch (err) {
          const message =
            err instanceof AppError ? err.message : 'Remove failed';
          setError(message);
          logger.error('Remove failed', { error: message });
        } finally {
          setRemoveLoading(null);
        }
      },
    });
  };

  if (isLoading) {
    return <LoadingOverlay visible size="large" />;
  }

  if (!subject) {
    return (
      <View style={styles.container}>
        <ErrorBanner message={error} isDismissible={false} />
      </View>
    );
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

      <ScrollView
        style={styles.header}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>{subject.name}</Text>
        <Text style={styles.meta}>
          <Ionicons name="calendar-outline" size={13} color="#666" /> {subject.schedule} • Taught by {subject.teacher_name}
        </Text>

        <View style={styles.descriptionSection}>
          <Text style={styles.description}>{subject.description}</Text>
        </View>

        <View style={styles.capacitySection}>
          <View style={styles.capacityHeader}>
            <Text style={styles.capacityLabel}>Enrollment</Text>
            <Text style={styles.capacityText}>
              {subject.capacity - (subject.seats_available || 0)} / {subject.capacity}
            </Text>
          </View>
          <View style={styles.capacityBar}>
            <View
              style={[
                styles.capacityFill,
                { width: `${capacityPercent}%` },
              ]}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.rosterHeader}>
        <Text style={styles.rosterTitle}>
          Enrolled Students ({students.length})
        </Text>
      </View>

      <FlatList
        data={students}
        keyExtractor={(item) => item.registration_id.toString()}
        renderItem={({ item }) => (
          <View style={styles.studentRow}>
            <View style={styles.studentContent}>
              <StudentRow
                name={item.user_name}
                email={item.user_email}
              />
            </View>
            <Pressable
              onPress={() => handleRemoveStudent(item.registration_id, item.user_name)}
              disabled={removeLoading === item.registration_id}
              style={{ opacity: removeLoading === item.registration_id ? 0.5 : 1 }}
            >
              <Ionicons name="close-circle" size={20} color="#dc3545" />
            </Pressable>
          </View>
        )}
        contentContainerStyle={styles.rosterContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#1D4ED8"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={40} color="#ccc" />
            <Text style={styles.emptyText}>No students enrolled</Text>
          </View>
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
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  descriptionSection: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  capacitySection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  capacityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  capacityLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
    textTransform: 'uppercase',
  },
  capacityText: {
    fontSize: 13,
    color: '#111',
    fontWeight: '500',
  },
  capacityBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    backgroundColor: '#1D4ED8',
  },
  rosterHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  rosterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  rosterContent: {
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  studentRow: {
    marginHorizontal: 8,
    marginVertical: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#dc3545',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studentContent: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});
