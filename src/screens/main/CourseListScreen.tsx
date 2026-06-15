import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ScreenWrapper from '../../components/common/ScreenWrapper';
import type { CourseListNavigationProp } from '../../navigation/types';

type CourseListScreenProps = {
  navigation: CourseListNavigationProp;
};

export default function CourseListScreen(_props: CourseListScreenProps) {
  return (
    <ScreenWrapper>
      <Text style={styles.text}>Course List (placeholder)</Text>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
});
