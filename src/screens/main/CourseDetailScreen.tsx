import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ScreenWrapper from '../../components/common/ScreenWrapper';
import type {
  CourseDetailNavigationProp,
  CourseDetailRouteProp,
} from '../../navigation/types';

type CourseDetailScreenProps = {
  navigation: CourseDetailNavigationProp;
  route: CourseDetailRouteProp;
};

export default function CourseDetailScreen({ route }: CourseDetailScreenProps) {
  return (
    <ScreenWrapper>
      <Text style={styles.text}>
        Course Detail (placeholder) — id: {route.params.courseId}
      </Text>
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
