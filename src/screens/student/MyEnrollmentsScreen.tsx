/**
 * CampusEnroll - My Enrollments Screen
 * View and manage student's current registrations
 */

import React, { useEffect, useState } from 'react';
import {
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

import { getStudentRegistrations, dropSubject } from '../../services/registrationService';
import { useAuthStore } from '../../store/useAuthStore';
import { useRegistrationStore } from '../../store/useRegistrationStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/common/ErrorBanner';
import ConfirmDialog from '../../utils/confirmDialog';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'Enrollments'>;

interface EnrollmentItem {
  registration: any;
  subject: any;
}

/**
 * Compact action button for enrollment card
 */
function EnrollmentActionButton({
  icon,
  label,
  onPress,
  isLoading = false,
  variant = 'secondary',
}: {
  icon: string;
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  variant?: 'secondary' | 'danger';
}): JSX.Element {
  const colorMap = {
    secondary: '#1D4ED8',
    danger: '#dc3545',
  };
  const color = colorMap[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isLoading}
      style={[styles.actionButton, { opacity: isLoading ? 0.5 : 1 }]}
    >
      <Ionicons name={icon as any} size={16} color={color} />
      <Text style={[styles.actionButtonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function MyEnrollmentsScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const registrations = useRegistrationStore((state) => state.registrations);
  const setRegistrations = useRegistrationStore((state) => state.setRegistrations);
  const removeRegistration = useRegistrationStore((state) => state.removeRegistration);
  const subjects = useSubjectStore((state) => state.subjects);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string>('');
  const [dropLoading, setDropLoading] = useState<number | null>(null);

  useEffect(() => {
    loadEnrollments();
  }, []);

  const loadEnrollments = async (): Promise<void> => {
    if (!user) return;

    setIsLoading(true);
    setError('');
    try {
      const data = await getStudentRegistrations(user.id);
      setRegistrations(data);
      logger.info('Enrollments loaded', { userId: user.id, count: data.length });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load enrollments';
      setError(message);
      logger.error('Failed to load enrollments', { error: message });
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async (): Promise<void> => {
    setIsRefreshing(true);
    await loadEnrollments();
    setIsRefreshing(false);
  };

  const handleDrop = (registrationId: number, subjectName: string): void => {
    ConfirmDialog({
      title: 'Drop Class',
      message: `Remove ${subjectName}? This cannot be undone.`,
      destructive: true,
      onConfirm: async () => {
        setDropLoading(registrationId);
        setError('');
        try {
          await dropSubject(registrationId);
          removeRegistration(registrationId);
          Toast.show({
            type: 'success',
            text1: 'Dropped',
            text2: `Removed from ${subjectName}`,
          });
          logger.info('Registration dropped', { registrationId });
        } catch (err) {
          const message =
            err instanceof AppError ? err.message : 'Drop failed';
          setError(message);
          logger.error('Drop failed', { error: message });
        } finally {
          setDropLoading(null);
        }
      },
    });
  };

  const handleSwap = (): void => {
    navigation.navigate('SubjectList' as any, {
      swapMode: true,
      swapFromSubjectId: null,
    });
  };

  const enrichedEnrollments: EnrollmentItem[] = registrations.map((reg) => ({
    registration: reg,
    subject: subjects.find((s) => s.id === reg.subject_id) || null,
  }));

  const renderEnrollment = ({ item }: { item: EnrollmentItem }): JSX.Element => {
    if (!item.subject) return null as any;

    const isDropping = dropLoading === item.registration.id;

    return (
      <View style={styles.enrollmentCard}>
        <View style={styles.enrollmentContent}>
          <Text style={styles.subjectName}>{item.subject.name}</Text>
          <View style={styles.enrollmentMeta}>
            <View style={styles.metaRow}>
              <Ionicons name="person" size={13} color="#666" />
              <Text style={styles.metaText}>{item.subject.teacher_name}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="calendar" size={13} color="#666" />
              <Text style={styles.metaText}>{item.subject.schedule}</Text>
            </View>
          </View>
        </View>

        <View style={styles.enrollmentActions}>
          <EnrollmentActionButton
            icon="swap-horizontal"
            label="Swap"
            onPress={() => handleSwap()}
            variant="secondary"
          />
          <EnrollmentActionButton
            icon="trash"
            label="Drop"
            onPress={() => handleDrop(item.registration.id, item.subject.name)}
            isLoading={isDropping}
            variant="danger"
          />
        </View>
      </View>
    );
  };

  if (isLoading && registrations.length === 0) {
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
        <Text style={styles.title}>My Classes</Text>
        <Text style={styles.subtitle}>
          {registrations.length} class{registrations.length !== 1 ? 'es' : ''} enrolled
        </Text>
      </View>

      <FlatList
        data={enrichedEnrollments}
        keyExtractor={(item) => item.registration.id.toString()}
        renderItem={renderEnrollment}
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
            message="No classes yet. Start by browsing available subjects!"
            actionLabel="Browse Subjects"
            onAction={() => navigation.navigate('SubjectList' as any)}
          />
        }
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
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  enrollmentCard: {
    marginHorizontal: 8,
    marginVertical: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1D4ED8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 1,
    elevation: 1,
  },
  enrollmentContent: {
    marginBottom: 12,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
    marginBottom: 6,
  },
  enrollmentMeta: {
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  enrollmentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#f0f4ff',
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
