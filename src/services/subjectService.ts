/**
 * CampusEnroll - Subject Service
 * CRUD operations on subjects with role-based access control
 */

import {
  Subject,
  SubjectWithEnrollment,
  UnauthorizedError,
} from '../types';
import {
  executeQuery,
  executeQuerySingle,
  executeStatement,
} from '../database/db';
import { logger } from '../utils/logger';
import {
  validateSubjectName,
  validateSubjectDescription,
  validateSchedule,
  validateCapacity,
} from '../utils/validators';

/**
 * Get all subjects with enrollment counts
 * Available to all authenticated roles
 */
export async function getSubjects(): Promise<SubjectWithEnrollment[]> {
  try {
    const subjects = await executeQuery<
      Subject & { enrolled_count: number }
    >(`
      SELECT
        s.id,
        s.name,
        s.description,
        s.schedule,
        s.capacity,
        s.teacher_id,
        u.name as teacher_name,
        (SELECT COUNT(*) FROM registrations r WHERE r.subject_id = s.id) as enrolled_count,
        s.created_at
      FROM subjects s
      LEFT JOIN users u ON s.teacher_id = u.id
      ORDER BY s.name ASC
    `);

    return subjects.map((subject) => ({
      ...subject,
      seats_available: subject.capacity - subject.enrolled_count,
    }));
  } catch (error) {
    logger.error('Failed to fetch subjects', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Get a specific subject by ID
 */
export async function getSubjectById(subjectId: number): Promise<SubjectWithEnrollment | null> {
  try {
    const subject = await executeQuerySingle<Subject & { enrolled_count: number }>(
      `
      SELECT
        s.id,
        s.name,
        s.description,
        s.schedule,
        s.capacity,
        s.teacher_id,
        u.name as teacher_name,
        (SELECT COUNT(*) FROM registrations r WHERE r.subject_id = s.id) as enrolled_count,
        s.created_at
      FROM subjects s
      LEFT JOIN users u ON s.teacher_id = u.id
      WHERE s.id = ?
      `,
      [subjectId]
    );

    if (!subject) return null;

    return {
      ...subject,
      seats_available: subject.capacity - subject.enrolled_count,
    };
  } catch (error) {
    logger.error('Failed to fetch subject', {
      error: error instanceof Error ? error.message : String(error),
      subjectId,
    });
    throw error;
  }
}

/**
 * Get subjects assigned to a specific teacher
 * Only teachers can call this with their own ID
 */
export async function getSubjectsByTeacher(
  teacherId: number,
  currentUserId: number,
  currentUserRole: string
): Promise<SubjectWithEnrollment[]> {
  // Teachers can only view their own subjects
  if (currentUserRole === 'teacher' && teacherId !== currentUserId) {
    throw new UnauthorizedError('Cannot view another teacher\'s subjects');
  }

  try {
    const subjects = await executeQuery<Subject & { enrolled_count: number }>(
      `
      SELECT
        s.id,
        s.name,
        s.description,
        s.schedule,
        s.capacity,
        s.teacher_id,
        u.name as teacher_name,
        (SELECT COUNT(*) FROM registrations r WHERE r.subject_id = s.id) as enrolled_count,
        s.created_at
      FROM subjects s
      LEFT JOIN users u ON s.teacher_id = u.id
      WHERE s.teacher_id = ?
      ORDER BY s.name ASC
      `,
      [teacherId]
    );

    return subjects.map((subject) => ({
      ...subject,
      seats_available: subject.capacity - subject.enrolled_count,
    }));
  } catch (error) {
    logger.error('Failed to fetch teacher subjects', {
      error: error instanceof Error ? error.message : String(error),
      teacherId,
    });
    throw error;
  }
}

/**
 * Create a new subject
 * Admin-only operation
 */
export async function createSubject(
  name: string,
  description: string | null,
  schedule: string,
  capacity: number,
  teacherId: number | null,
  currentUserRole: string
): Promise<Subject> {
  // Admin-only check
  if (currentUserRole !== 'admin') {
    throw new UnauthorizedError('Only admin can create subjects');
  }

  // Validate inputs
  validateSubjectName(name);
  validateSubjectDescription(description);
  validateSchedule(schedule);
  validateCapacity(capacity);

  try {
    const result = await executeStatement(
      `
      INSERT INTO subjects (name, description, schedule, capacity, teacher_id)
      VALUES (?, ?, ?, ?, ?)
      `,
      [name.trim(), description?.trim() || null, schedule.trim(), capacity, teacherId]
    );

    const subjectId = result.lastInsertRowid;

    logger.info('Subject created', {
      subjectId,
      name,
      capacity,
      teacherId,
    });

    return {
      id: subjectId,
      name: name.trim(),
      description: description?.trim() || null,
      schedule: schedule.trim(),
      capacity,
      teacher_id: teacherId,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Failed to create subject', {
      error: error instanceof Error ? error.message : String(error),
      name,
    });
    throw error;
  }
}

/**
 * Update an existing subject
 * Admin-only operation
 */
export async function updateSubject(
  subjectId: number,
  name: string,
  description: string | null,
  schedule: string,
  capacity: number,
  teacherId: number | null,
  currentUserRole: string
): Promise<Subject> {
  // Admin-only check
  if (currentUserRole !== 'admin') {
    throw new UnauthorizedError('Only admin can update subjects');
  }

  // Validate inputs
  validateSubjectName(name);
  validateSubjectDescription(description);
  validateSchedule(schedule);
  validateCapacity(capacity);

  try {
    await executeStatement(
      `
      UPDATE subjects
      SET name = ?, description = ?, schedule = ?, capacity = ?, teacher_id = ?
      WHERE id = ?
      `,
      [name.trim(), description?.trim() || null, schedule.trim(), capacity, teacherId, subjectId]
    );

    logger.info('Subject updated', {
      subjectId,
      name,
      capacity,
      teacherId,
    });

    return {
      id: subjectId,
      name: name.trim(),
      description: description?.trim() || null,
      schedule: schedule.trim(),
      capacity,
      teacher_id: teacherId,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    logger.error('Failed to update subject', {
      error: error instanceof Error ? error.message : String(error),
      subjectId,
    });
    throw error;
  }
}

/**
 * Delete a subject
 * Admin-only operation
 */
export async function deleteSubject(
  subjectId: number,
  currentUserRole: string = 'admin'
): Promise<void> {
  // Admin-only check
  if (currentUserRole !== 'admin') {
    throw new UnauthorizedError('Only admin can delete subjects');
  }

  try {
    await executeStatement(
      'DELETE FROM subjects WHERE id = ?',
      [subjectId]
    );

    logger.info('Subject deleted', { subjectId });
  } catch (error) {
    logger.error('Failed to delete subject', {
      error: error instanceof Error ? error.message : String(error),
      subjectId,
    });
    throw error;
  }
}
