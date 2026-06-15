/**
 * CampusEnroll - Subject Detail Screen
 * View subject details and manage enrollment
 */

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

import { getSubjectById } from '../../services/subjectService';
import { registerSubject, swapRegistration } from '../../services/registrationService';
import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import { useRegistrationStore } from '../../store/useRegistrationStore';
import AppButton from '../../components/common/AppButton';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import ErrorBanner from '../../components/common/ErrorBanner';
import ConfirmDialog from '../../utils/confirmDialog';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'SubjectDetail'>;

export default function SubjectDetailScreen({ navigation, route }: Props) {
  const params = route.params as any;
  const subjectId = params?.subjectId || 0;
  const swapMode = params?.swapMode ?? false;
  const swapFromSubjectId = params?.swapFromSubjectId ?? null;

  const user = useAuthStore((state) => state.user);
  const registrations = useRegistrationStore((state) => state.registrations);
  const addRegistration = useRegistrationStore((state) => state.addRegistration);
  const replaceRegistration = useRegistrationStore((state) => state.replaceRegistration);

  const [subject, setSubject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [capacityPercent, setCapacityPercent] = useState(0);

  const isEnrolled = registrations.some((r) => r.subject_id === subjectId);

  useEffect(() => {
    loadSubject();
  }, [subjectId]);

  useEffect(() => {
    if (subject?.capacity) {
      const percent = ((subject.capacity - (subject.seats_available || 0)) / subject.capacity) * 100;
      setCapacityPercent(percent);
    }
  }, [subject]);

  const loadSubject = async (): Promise<void> => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getSubjectById(subjectId);
      if (!data) {
        throw new Error('Subject not found');
      }
      setSubject(data);
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load subject';
      setError(message);
      logger.error('Failed to load subject', { error: message, subjectId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (): Promise<void> => {
    if (!user) return;

    ConfirmDialog({
      title: 'Confirm Enrollment',
      message: `Enroll in ${subject.name}?`,
      destructive: false,
      onConfirm: async () => {
        setIsSubmitting(true);
        setError('');
        try {
          const registration = await registerSubject(user.id, subjectId);
          addRegistration(registration);
          Toast.show({
            type: 'success',
            text1: 'Enrolled',
            text2: `Added to ${subject.name}`,
          });
          logger.info('Student enrolled', { userId: user.id, subjectId });
          navigation.goBack();
        } catch (err) {
          const message =
            err instanceof AppError ? err.message : 'Enrollment failed';
          setError(message);
          logger.error('Enrollment failed', { error: message });
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  const handleSwap = async (): Promise<void> => {
    if (!user || !swapFromSubjectId) return;

    const oldReg = registrations.find((r) => r.subject_id === swapFromSubjectId);
    if (!oldReg) return;

    ConfirmDialog({
      title: 'Confirm Swap',
      message: `Swap to ${subject.name}?`,
      destructive: true,
      onConfirm: async () => {
        setIsSubmitting(true);
        setError('');
        try {
          const newReg = await swapRegistration(oldReg.id, subjectId);
          replaceRegistration(oldReg.id, newReg);
          Toast.show({
            type: 'success',
            text1: 'Swapped',
            text2: `Switched to ${subject.name}`,
          });
          logger.info('Registration swapped', {
            userId: user.id,
            from: swapFromSubjectId,
            to: subjectId,
          });
          navigation.navigate('Enrollments' as any);
        } catch (err) {
          const message =
            err instanceof AppError ? err.message : 'Swap failed';
          setError(message);
          logger.error('Swap failed', { error: message });
        } finally {
          setIsSubmitting(false);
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

  const canEnroll = !isEnrolled && (subject.seats_available || 0) > 0;
  const canSwap = swapMode && !isEnrolled && (subject.seats_available || 0) > 0;
  const showActionButton = canEnroll || canSwap;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {error && (
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          isDismissible
        />
      )}

      {/* Subject Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{subject.name}</Text>
        <Text style={styles.schedule}>
          <Ionicons name="calendar-outline" size={14} color="#666" /> {subject.schedule}
        </Text>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{subject.description}</Text>
      </View>

      {/* Teacher Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructor</Text>
        <View style={styles.instructorRow}>
          <Ionicons name="person-circle" size={32} color="#1D4ED8" />
          <Text style={styles.instructorName}>{subject.teacher_name}</Text>
        </View>
      </View>

      {/* Capacity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Capacity</Text>
        <View style={styles.capacityInfo}>
          <Text style={styles.capacityText}>
            {subject.capacity - (subject.seats_available || 0)} / {subject.capacity} enrolled
          </Text>
          <View style={styles.capacityBar}>
            <View
              style={[
                styles.capacityFill,
                { width: `${capacityPercent}%` },
              ]}
            />
          </View>
          <Text
            style={[
              styles.seatsText,
              (subject.seats_available || 0) > 0
                ? styles.seatsAvailable
                : styles.seatsFull,
            ]}
          >
            {(subject.seats_available || 0) > 0
              ? `${subject.seats_available} seats available`
              : 'Class Full'}
          </Text>
        </View>
      </View>

      {/* Status */}
      {isEnrolled && (
        <View style={[styles.section, styles.enrolledSection]}>
          <View style={styles.enrolledBadge}>
            <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            <Text style={styles.enrolledText}>You're enrolled in this class</Text>
          </View>
        </View>
      )}

      {/* Action Button */}
      {showActionButton && (
        <View style={styles.actionContainer}>
          <AppButton
            label={swapMode ? 'Swap to This Class' : 'Enroll Now'}
            onPress={swapMode ? handleSwap : handleRegister}
            isLoading={isSubmitting}
          />
        </View>
      )}

      {!canEnroll && !swapMode && !isEnrolled && (subject.seats_available || 0) === 0 && (
        <View style={styles.fullNotice}>
          <Ionicons name="alert-circle" size={20} color="#dc3545" />
          <Text style={styles.fullNoticeText}>This class is full</Text>
        </View>
      )}
    </ScrollView>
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
    marginBottom: 8,
  },
  schedule: {
    fontSize: 13,
    color: '#666',
  },
  section: {
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instructorName: {
    fontSize: 15,
    color: '#111',
    fontWeight: '500',
  },
  capacityInfo: {
    gap: 8,
  },
  capacityText: {
    fontSize: 13,
    color: '#666',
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
  seatsText: {
    fontSize: 12,
    fontWeight: '500',
  },
  seatsAvailable: {
    color: '#10b981',
  },
  seatsFull: {
    color: '#dc3545',
  },
  enrolledSection: {
    marginBottom: 16,
    backgroundColor: '#e8f5e9',
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  enrolledText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  actionContainer: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
  },
  fullNotice: {
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fullNoticeText: {
    fontSize: 13,
    color: '#dc3545',
    fontWeight: '500',
  },
});
