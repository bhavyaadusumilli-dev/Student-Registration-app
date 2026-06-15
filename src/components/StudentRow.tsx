/**
 * StudentRow Component
 * Display student info (for teacher/admin views)
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface StudentRowProps {
  name: string;
  email: string;
  onRemove?: () => void;
}

export default function StudentRow({ name, email, onRemove }: StudentRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email}</Text>
      </View>
      {onRemove && (
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={8}
          style={styles.removeButton}
        >
          <Ionicons name="close-circle" size={24} color="#dc3545" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 2,
  },
  email: {
    fontSize: 12,
    color: '#666',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
});
