import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ScreenWrapper from '../../components/common/ScreenWrapper';
import type { MyEnrollmentsNavigationProp } from '../../navigation/types';

type MyEnrollmentsScreenProps = {
  navigation: MyEnrollmentsNavigationProp;
};

export default function MyEnrollmentsScreen(_props: MyEnrollmentsScreenProps) {
  return (
    <ScreenWrapper>
      <Text style={styles.text}>My Enrollments (placeholder)</Text>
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
