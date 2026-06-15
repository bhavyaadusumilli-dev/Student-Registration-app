import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ScreenWrapper from '../../components/common/ScreenWrapper';
import type { ProfileNavigationProp } from '../../navigation/types';

type ProfileScreenProps = {
  navigation: ProfileNavigationProp;
};

export default function ProfileScreen(_props: ProfileScreenProps) {
  return (
    <ScreenWrapper>
      <Text style={styles.text}>Profile (placeholder)</Text>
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
