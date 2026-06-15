/**
 * CampusEnroll - Edit Subject Screen
 * Update existing subject details
 */

import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

import { getSubjectById, updateSubject } from '../../services/subjectService';
import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import FormInput from '../../components/common/FormInput';
import AppButton from '../../components/common/AppButton';
import ErrorBanner from '../../components/common/ErrorBanner';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import { AppError, ValidationError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'EditSubject'>;

interface FormState {
  name: string;
  description: string;
  schedule: string;
  capacity: string;
}

export default function EditSubjectScreen({ route, navigation }: Props) {
  const { subjectId } = route.params as { subjectId: number };
  const user = useAuthStore((state) => state.user);
  const updateStore = useSubjectStore((state) => state.updateSubject);

  const [form, setForm] = useState<FormState>({
    name: '',
    description: '',
    schedule: '',
    capacity: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSubject();
  }, [subjectId]);

  const loadSubject = async (): Promise<void> => {
    setIsLoading(true);
    setError('');
    try {
      const subject = await getSubjectById(subjectId);
      if (!subject) {
        throw new Error('Subject not found');
      }
      setForm({
        name: subject.name,
        description: subject.description || '',
        schedule: subject.schedule,
        capacity: String(subject.capacity),
      });
      logger.info('Subject loaded for edit', { subjectId });
    } catch (err) {
      const message =
        err instanceof AppError ? err.message : 'Failed to load subject';
      setError(message);
      logger.error('Failed to load subject', { error: message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (): Promise<void> => {
    if (!user) return;

    setError('');
    setFieldErrors({});

    if (!form.name.trim()) {
      setFieldErrors({ name: 'Subject name is required' });
      return;
    }
    if (!form.description.trim()) {
      setFieldErrors({ description: 'Description is required' });
      return;
    }
    if (!form.schedule.trim()) {
      setFieldErrors({ schedule: 'Schedule is required' });
      return;
    }
    if (!form.capacity.trim()) {
      setFieldErrors({ capacity: 'Capacity is required' });
      return;
    }

    const capacity = parseInt(form.capacity, 10);
    if (isNaN(capacity) || capacity < 1) {
      setFieldErrors({ capacity: 'Capacity must be a positive number' });
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateSubject(
        subjectId,
        form.name,
        form.description,
        form.schedule,
        capacity,
        null, // teacher_id unchanged
        user.role
      );

      updateStore(subjectId, updated);
      Toast.show({
        type: 'success',
        text1: 'Updated',
        text2: `"${form.name}" saved`,
      });

      logger.info('Subject updated', { subjectId });
      navigation.goBack();
    } catch (err) {
      if (err instanceof ValidationError) {
        setFieldErrors({ [err.field || '']: err.message });
      } else {
        const message =
          err instanceof AppError ? err.message : 'Failed to update subject';
        setError(message);
        logger.error('Update failed', { error: message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingOverlay visible size="large" />;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {error && (
        <ErrorBanner
          message={error}
          onDismiss={() => setError('')}
          isDismissible
        />
      )}

      <View style={styles.contentContainer}>
        <Text style={styles.title}>Edit Subject</Text>

        <FormInput
          label="Subject Name"
          value={form.name}
          onChangeText={(name) => setForm({ ...form, name })}
          errorMessage={fieldErrors.name}
        />

        <FormInput
          label="Description"
          value={form.description}
          onChangeText={(description) => setForm({ ...form, description })}
          multiline
          numberOfLines={4}
          errorMessage={fieldErrors.description}
        />

        <FormInput
          label="Schedule"
          value={form.schedule}
          onChangeText={(schedule) => setForm({ ...form, schedule })}
          errorMessage={fieldErrors.schedule}
        />

        <FormInput
          label="Capacity"
          value={form.capacity}
          onChangeText={(capacity) => setForm({ ...form, capacity })}
          keyboardType="number-pad"
          errorMessage={fieldErrors.capacity}
        />

        <AppButton
          label="Save Changes"
          onPress={handleSubmit}
          isLoading={isSubmitting}
          style={styles.submitButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 20,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});
