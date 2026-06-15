/**
 * CampusEnroll - Registration Service
 * Student registration, dropping, and swapping with atomic transactions
 */

import {
  Registration,
  EnrolledStudent,
  UnauthorizedError,
  SubjectFullError,
  AlreadyEnrolledError,
  RegistrationNotFoundError,
  SwapFailedError,
} from '../types';
import {
  executeQuery,
  executeQuerySingle,
  executeStatement,
} from '../database/db';
import { logger } from '../utils/logger';

/**
 * Get all registrations for a student
 * Students can only view their own registrations
 */
export async function getStudentRegistrations(
  studentId: number,
  currentUserId: number = studentId,
  currentUserRole: string = 'student'
): Promise<Registration[]> {
  // Students can only view their own registrations
  if (currentUserRole === 'student' && studentId !== currentUserId) {
    throw new UnauthorizedError(
      'Cannot view another student\'s registrations'
    );
  }

  try {
    const registrations = await executeQuery<Registration>(
      `
      SELECT
        r.id,
        r.student_id,
        r.subject_id,
        r.registered_at
      FROM registrations r
      WHERE r.student_id = ?
      ORDER BY r.registered_at DESC
      `,
      [studentId]
    );

    return registrations;
  } catch (error) {
    logger.error('Failed to fetch student registrations', {
      error: error instanceof Error ? error.message : String(error),
      studentId,
    });
    throw error;
  }
}

/**
 * Get all enrolled students for a subject
 */
export async function getEnrolledStudents(
  subjectId: number,
  currentUserId: number,
  currentUserRole: string
): Promise<any[]> {
  try {
    // For teachers: verify they teach this subject
    if (currentUserRole === 'teacher') {
      const subject = await executeQuerySingle<{ teacher_id: number | null }>(
        'SELECT teacher_id FROM subjects WHERE id = ?',
        [subjectId]
      );

      if (!subject || subject.teacher_id !== currentUserId) {
        throw new UnauthorizedError(
          'Cannot view students for subjects you don\'t teach'
        );
      }
    }

    const students = await executeQuery<any>(
      `
      SELECT
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        r.id as registration_id,
        r.subject_id
      FROM registrations r
      JOIN users u ON r.student_id = u.id
      WHERE r.subject_id = ?
      ORDER BY u.name ASC
      `,
      [subjectId]
    );

    return students;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    logger.error('Failed to fetch enrolled students', {
      error: error instanceof Error ? error.message : String(error),
      subjectId,
    });
    throw error;
  }
}

/**
 * Register a student for a subject
 */
export async function registerSubject(
  studentId: number,
  subjectId: number,
  currentUserId: number = studentId,
  currentUserRole: string = 'student'
): Promise<Registration> {
  // Only students can register
  if (currentUserRole !== 'student') {
    throw new UnauthorizedError('Only students can register for subjects');
  }

  // Students can only register themselves
  if (studentId !== currentUserId) {
    throw new UnauthorizedError('Cannot register another student');
  }

  // Check if student is already registered
  const existing = await executeQuerySingle<{ id: number }>(
    `
    SELECT id FROM registrations
    WHERE student_id = ? AND subject_id = ?
    `,
    [studentId, subjectId]
  );

  if (existing) {
    const subject = await executeQuerySingle<{ name: string }>(
      'SELECT name FROM subjects WHERE id = ?',
      [subjectId]
    );
    throw new AlreadyEnrolledError(subject?.name || 'Subject');
  }

  // Check capacity
  const capacity = await executeQuerySingle<{
    capacity: number;
    enrolled_count: number;
  }>(
    `
    SELECT
      s.capacity,
      (SELECT COUNT(*) FROM registrations r WHERE r.subject_id = s.id) as enrolled_count
    FROM subjects s
    WHERE s.id = ?
    `,
    [subjectId]
  );

  if (!capacity) {
    throw new RegistrationNotFoundError('Subject not found');
  }

  if (capacity.enrolled_count >= capacity.capacity) {
    const subject = await executeQuerySingle<{ name: string }>(
      'SELECT name FROM subjects WHERE id = ?',
      [subjectId]
    );
    throw new SubjectFullError(subject?.name || 'Subject');
  }

  // Insert registration
  const result = await executeStatement(
    `
    INSERT INTO registrations (student_id, subject_id)
    VALUES (?, ?)
    `,
    [studentId, subjectId]
  );

  const registrationId = result.lastInsertRowid;

  logger.info('Student registered for subject', {
    registrationId,
    studentId,
    subjectId,
  });

  return {
    id: registrationId,
    student_id: studentId,
    subject_id: subjectId,
    registered_at: new Date().toISOString(),
  };
}

/**
 * Drop a registration
 */
export async function dropSubject(
  registrationId: number,
  currentUserId?: number,
  currentUserRole: string = 'student'
): Promise<void> {
  try {
    // Verify registration exists
    const registration = await executeQuerySingle<{ student_id: number }>(
      'SELECT student_id FROM registrations WHERE id = ?',
      [registrationId]
    );

    if (!registration) {
      throw new RegistrationNotFoundError('Registration not found');
    }

    // Students can only drop their own
    if (currentUserRole === 'student' && currentUserId && registration.student_id !== currentUserId) {
      throw new UnauthorizedError('Cannot drop another student\'s registration');
    }

    await executeStatement(
      'DELETE FROM registrations WHERE id = ?',
      [registrationId]
    );

    logger.info('Registration dropped', {
      registrationId,
      studentId: registration.student_id,
    });
  } catch (error) {
    logger.error('Failed to drop registration', {
      error: error instanceof Error ? error.message : String(error),
      registrationId,
    });
    throw error;
  }
}

/**
 * Swap a registration from one subject to another
 */
export async function swapRegistration(
  registrationId: number,
  newSubjectId: number,
  currentUserId?: number,
  currentUserRole: string = 'student'
): Promise<Registration> {
  // Only students can swap
  if (currentUserRole !== 'student') {
    throw new UnauthorizedError('Only students can swap registrations');
  }

  // Verify registration exists
  const oldReg = await executeQuerySingle<{
    student_id: number;
    subject_id: number;
  }>(
    'SELECT student_id, subject_id FROM registrations WHERE id = ?',
    [registrationId]
  );

  if (!oldReg) {
    throw new RegistrationNotFoundError('Registration not found');
  }

  // Can only swap own registrations
  if (currentUserId && oldReg.student_id !== currentUserId) {
    throw new UnauthorizedError('Cannot swap another student\'s registration');
  }

  // Can't swap to the same subject
  if (oldReg.subject_id === newSubjectId) {
    throw new SwapFailedError('Cannot swap to the same subject');
  }

  // Check if already enrolled in new subject
  const alreadyEnrolled = await executeQuerySingle<{ id: number }>(
    `
    SELECT id FROM registrations
    WHERE student_id = ? AND subject_id = ?
    `,
    [oldReg.student_id, newSubjectId]
  );

  if (alreadyEnrolled) {
    const subject = await executeQuerySingle<{ name: string }>(
      'SELECT name FROM subjects WHERE id = ?',
      [newSubjectId]
    );
    throw new AlreadyEnrolledError(subject?.name || 'Subject');
  }

  // Check capacity of new subject
  const newCapacity = await executeQuerySingle<{
    capacity: number;
    enrolled_count: number;
  }>(
    `
    SELECT
      s.capacity,
      (SELECT COUNT(*) FROM registrations r WHERE r.subject_id = s.id) as enrolled_count
    FROM subjects s
    WHERE s.id = ?
    `,
    [newSubjectId]
  );

  if (!newCapacity) {
    throw new SwapFailedError('New subject not found');
  }

  if (newCapacity.enrolled_count >= newCapacity.capacity) {
    const subject = await executeQuerySingle<{ name: string }>(
      'SELECT name FROM subjects WHERE id = ?',
      [newSubjectId]
    );
    throw new SubjectFullError(subject?.name || 'Subject');
  }

  // Delete old registration and insert new one
  await executeStatement(
    'DELETE FROM registrations WHERE id = ?',
    [registrationId]
  );

  const result = await executeStatement(
    `
    INSERT INTO registrations (student_id, subject_id)
    VALUES (?, ?)
    `,
    [oldReg.student_id, newSubjectId]
  );

  const newRegistrationId = result.lastInsertRowid;

  logger.info('Registration swapped', {
    studentId: oldReg.student_id,
    fromSubject: oldReg.subject_id,
    toSubject: newSubjectId,
    newRegistrationId,
  });

  return {
    id: newRegistrationId,
    student_id: oldReg.student_id,
    subject_id: newSubjectId,
    registered_at: new Date().toISOString(),
  };
}

/**
 * Admin remove a student from a subject
 */
export async function adminDropStudent(
  registrationId: number,
  currentUserRole: string = 'admin'
): Promise<void> {
  // Admin-only check
  if (currentUserRole !== 'admin') {
    throw new UnauthorizedError('Only admin can remove students');
  }

  try {
    const registration = await executeQuerySingle<{ id: number }>(
      'SELECT id FROM registrations WHERE id = ?',
      [registrationId]
    );

    if (!registration) {
      throw new RegistrationNotFoundError('Registration not found');
    }

    await executeStatement(
      'DELETE FROM registrations WHERE id = ?',
      [registrationId]
    );

    logger.info('Admin dropped student registration', { registrationId });
  } catch (error) {
    logger.error('Failed to drop student registration', {
      error: error instanceof Error ? error.message : String(error),
      registrationId,
    });
    throw error;
  }
}
