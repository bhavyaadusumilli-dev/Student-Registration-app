/**
 * CampusEnroll - Add Subject Screen
 * Create new subject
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
import Toast from 'react-native-toast-message';

import { createSubject, getSubjects } from '../../services/subjectService';
import { useAuthStore } from '../../store/useAuthStore';
import { useSubjectStore } from '../../store/useSubjectStore';
import FormInput from '../../components/common/FormInput';
import AppButton from '../../components/common/AppButton';
import ErrorBanner from '../../components/common/ErrorBanner';
import { AppError, ValidationError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'AddSubject'>;

interface FormState {
  name: string;
  description: string;
  schedule: string;
  capacity: string;
  teacher_id: number | null;
}

export default function AddSubjectScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const addSubject = useSubjectStore((state) => state.addSubject);

  const [form, setForm] = useState<FormState>({
    name: '',
    description: '',
    schedule: '',
    capacity: '',
    teacher_id: null,
  });

  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async (): Promise<void> => {
    if (!user) return;

    setIsLoading(true);
    try {
      const data = await getSubjects();
      // Extract unique teachers from subjects
      const uniqueTeachers = Array.from(
        new Map(data.filter(s => s.teacher_id).map((s: any) => [s.teacher_id, { id: s.teacher_id, name: s.teacher_name }])).values()
      );
      setTeachers(uniqueTeachers);
      logger.info('Teachers loaded', { count: uniqueTeachers.length });
    } catch (err) {
      logger.error('Failed to load teachers', {
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (): Promise<void> => {
    if (!user) return;

    setError('');
    setFieldErrors({});

    // Basic validation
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
    if (form.teacher_id === null) {
      setFieldErrors({ teacher_id: 'Teacher is required' });
      return;
    }

    const capacity = parseInt(form.capacity, 10);
    if (isNaN(capacity) || capacity < 1) {
      setFieldErrors({ capacity: 'Capacity must be a positive number' });
      return;
    }

    setIsSubmitting(true);
    try {
      const newSubject = await createSubject(
        form.name,
        form.description,
        form.schedule,
        capacity,
        form.teacher_id,
        user.role
      );

      addSubject(newSubject);
      Toast.show({
        type: 'success',
        text1: 'Created',
        text2: `"${form.name}" added to system`,
      });

      logger.info('Subject created', {
        subjectId: newSubject.id,
        name: form.name,
      });

      navigation.goBack();
    } catch (err) {
      if (err instanceof ValidationError) {
        setFieldErrors({ [err.field || '']: err.message });
      } else {
        const message =
          err instanceof AppError ? err.message : 'Failed to create subject';
        setError(message);
        logger.error('Subject creation failed', { error: message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading teachers...</Text>
      </View>
    );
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
        <Text style={styles.title}>Add New Subject</Text>

        <FormInput
          label="Subject Name"
          placeholder="e.g., Introduction to Computer Science"
          value={form.name}
          onChangeText={(name) => setForm({ ...form, name })}
          errorMessage={fieldErrors.name}
        />

        <FormInput
          label="Description"
          placeholder="Subject overview and topics"
          value={form.description}
          onChangeText={(description) => setForm({ ...form, description })}
          multiline
          numberOfLines={4}
          errorMessage={fieldErrors.description}
        />

        <FormInput
          label="Schedule"
          placeholder="e.g., MWF 10:00-11:00 AM"
          value={form.schedule}
          onChangeText={(schedule) => setForm({ ...form, schedule })}
          errorMessage={fieldErrors.schedule}
        />

        <FormInput
          label="Capacity"
          placeholder="Maximum number of students"
          value={form.capacity}
          onChangeText={(capacity) => setForm({ ...form, capacity })}
          keyboardType="number-pad"
          errorMessage={fieldErrors.capacity}
        />

        <View style={styles.teacherSelect}>
          <Text style={styles.label}>Teacher (Assigned)</Text>
          <View style={styles.teacherDisplay}>
            <Text style={styles.teacherText}>
              {form.teacher_id
                ? teachers.find((t: any) => t.id === form.teacher_id)
                    ?.name || 'Select a teacher'
                : 'Select a teacher'}
            </Text>
          </View>
          {teachers.length > 0 ? (
            <View style={styles.teacherList}>
              {teachers.map((teacher: any) => (
                <Pressable
                  key={teacher.id}
                  style={[styles.teacherOption, form.teacher_id === teacher.id && styles.teacherOptionSelected]}
                  onPress={() => setForm({ ...form, teacher_id: teacher.id })}
                >
                  <Text
                    style={[
                      styles.teacherOptionText,
                      form.teacher_id === teacher.id && styles.teacherOptionTextSelected,
                    ]}
                  >
                    {teacher.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={styles.noTeachersText}>No teachers available</Text>
          )}
          {fieldErrors.teacher_id && (
            <Text style={styles.errorText}>{fieldErrors.teacher_id}</Text>
          )}
        </View>

        <AppButton
          label="Create Subject"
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
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
    marginBottom: 8,
  },
  teacherSelect: {
    marginBottom: 20,
  },
  teacherDisplay: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  teacherText: {
    fontSize: 14,
    color: '#666',
  },
  teacherList: {
    gap: 6,
  },
  teacherOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  teacherOptionSelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#1D4ED8',
  },
  teacherOptionText: {
    fontSize: 14,
    color: '#666',
  },
  teacherOptionTextSelected: {
    color: '#1D4ED8',
    fontWeight: '600',
  },
  noTeachersText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: 12,
    color: '#dc3545',
    marginTop: 4,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});
