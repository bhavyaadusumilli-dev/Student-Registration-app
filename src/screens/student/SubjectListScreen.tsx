/**
 * CampusEnroll - Subject List Screen
 * Browse all available subjects with swapping capability
 */

import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase } from '@react-navigation/native';

import { getSubjects } from '../../services/subjectService';
import { useSubjectStore } from '../../store/useSubjectStore';
import { useRegistrationStore } from '../../store/useRegistrationStore';
import SubjectCard from '../../components/SubjectCard';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import EmptyState from '../../components/EmptyState';
import ErrorBanner from '../../components/common/ErrorBanner';
import { AppError } from '../../types';
import { logger } from '../../utils/logger';

type Props = NativeStackScreenProps<ParamListBase, 'SubjectList'>;

export default function SubjectListScreen({ navigation, route }: Props) {
  const swapMode = (route.params as any)?.swapMode ?? false;
  const swapFromSubjectId = (route.params as any)?.swapFromSubjectId ?? null;

  const subjects = useSubjectStore((state) => state.subjects);
  const setSubjects = useSubjectStore((state) => state.setSubjects);
  const setLoading = useSubjectStore((state) => state.setLoading);
  const isLoading = useSubjectStore((state) => state.isLoading);

  const registrations = useRegistrationStore((state) => state.registrations);
  const [error, setError] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      const data = await getSubjects();
      setSubjects(data);
      logger.info('Subjects loaded', { count: data.length });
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

  const handleSubjectPress = (subjectId: number): void => {
    navigation.navigate('SubjectDetail' as any, {
      subjectId,
      swapMode,
      swapFromSubjectId,
    });
  };

  const renderSubject = ({ item }: any): JSX.Element => (
    <View style={styles.cardContainer}>
      <SubjectCard
        subject={item}
        onPress={() => handleSubjectPress(item.id)}
        isEnrolled={registrations.some((r: any) => r.subject_id === item.id)}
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
        <Text style={styles.title}>
          {swapMode ? 'Select New Class' : 'Available Subjects'}
        </Text>
        <Text style={styles.subtitle}>
          {swapMode
            ? 'Choose a subject to swap into'
            : `${subjects.length} classes available`}
        </Text>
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
            message={
              swapMode
                ? 'No subjects available to swap'
                : 'No subjects available'
            }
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
  cardContainer: {
    marginHorizontal: 8,
    marginVertical: 6,
  },
});
