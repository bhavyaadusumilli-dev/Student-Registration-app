/**
 * SubjectCard Component
 * Display subject info with seat availability badge
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SubjectWithEnrollment } from '../types';

interface SubjectCardProps {
  subject: SubjectWithEnrollment;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isEnrolled?: boolean;
  isTeacherView?: boolean;
  isDeleting?: boolean;
}

export default function SubjectCard({
  subject,
  onPress,
  onEdit,
  onDelete,
  isEnrolled,
  isTeacherView,
  isDeleting,
}: SubjectCardProps) {
  const isFull = (subject.seats_available || 0) <= 0;
  const seatsColor = isFull ? '#dc3545' : '#28a745';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isFull && !isEnrolled && styles.cardFull,
        isEnrolled && styles.cardEnrolled
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={isDeleting}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {subject.name}
          </Text>
          {!isTeacherView && (
            <View style={[styles.badge, { backgroundColor: isEnrolled ? '#10b981' : seatsColor }]}>
              <Text style={styles.badgeText}>
                {isEnrolled ? 'Enrolled' : `${subject.seats_available}/${subject.capacity}`}
              </Text>
            </View>
          )}
          {isTeacherView && (
             <View style={[styles.badge, { backgroundColor: '#1D4ED8' }]}>
             <Text style={styles.badgeText}>
               {subject.capacity - (subject.seats_available || 0)} Students
             </Text>
           </View>
          )}
        </View>

        {subject.description && (
          <Text style={styles.description} numberOfLines={2}>
            {subject.description}
          </Text>
        )}

        <View style={styles.footer}>
          <View style={styles.scheduleRow}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            <Text style={styles.schedule}>{subject.schedule}</Text>
          </View>

          {!isTeacherView && subject.teacher_name && (
            <View style={styles.teacherRow}>
              <Ionicons name="person-outline" size={14} color="#666" />
              <Text style={styles.teacher}>{subject.teacher_name}</Text>
            </View>
          )}
        </View>
      </View>

      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              hitSlop={8}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color="#1D4ED8" />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              onPress={onDelete}
              hitSlop={8}
              style={styles.actionButton}
              disabled={isDeleting}
            >
              <Ionicons name="trash-outline" size={20} color="#dc3545" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardFull: {
    opacity: 0.7,
  },
  cardEnrolled: {
    borderColor: '#10b981',
    borderLeftWidth: 4,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  footer: {
    gap: 6,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  schedule: {
    fontSize: 12,
    color: '#666',
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  teacher: {
    fontSize: 12,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 8,
  },
  actionButton: {
    padding: 8,
  },
});
