import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppButton from '../../components/common/AppButton';
import ScreenWrapper from '../../components/common/ScreenWrapper';

type DashboardScreenProps = {
  userName: string;
  onLogout: () => void;
};

export default function DashboardScreen({
  userName,
  onLogout,
}: DashboardScreenProps) {
  return (
    <ScreenWrapper>
      <View style={styles.topRow}>
        <Text style={styles.welcome}>Welcome back, {userName}!</Text>
        <AppButton
          label="Logout"
          variant="secondary"
          onPress={onLogout}
          style={styles.logoutButton}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Courses</Text>
        <View style={styles.placeholderCard} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Browse Courses</Text>
        <View style={styles.placeholderCard} />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  welcome: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  logoutButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  placeholderCard: {
    height: 90,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});
