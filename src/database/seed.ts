/**
 * CampusEnroll - Database Seeding
 * Pre-populate demo data with hashed passwords
 */

import { executeStatement, executeQuerySingle } from './db';
import { logger } from '../utils/logger';
import CryptoJS from 'crypto-js';

/**
 * Hash password using SHA-256
 */
function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString();
}

/**
 * Check if database is already seeded
 */
async function isSeeded(): Promise<boolean> {
  try {
    const { executeQuery } = await import('./db');
    const result = await executeQuery<{ count: number }>(
      'SELECT COUNT(*) as count FROM users'
    );
    return (result[0]?.count ?? 0) > 0;
  } catch (error) {
    logger.error('Failed to check if seeded', {
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

/**
 * Seed database with demo data
 * Only runs once
 */
export async function runSeed(): Promise<void> {
  try {
    const alreadySeeded = await isSeeded();

    if (alreadySeeded) {
      logger.info('Database already seeded, skipping');
      return;
    }

    logger.info('Seeding database with demo data');

    // Hash passwords for demo users
    const studentPasswordHash = hashPassword('student123');
    const teacherPasswordHash = hashPassword('teacher123');
    const adminPasswordHash = hashPassword('admin123');

    // Insert demo students
    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      [
        'Alice Johnson',
        'alice@university.edu',
        studentPasswordHash,
        'student',
      ]
    );

    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      ['Bob Smith', 'bob@university.edu', studentPasswordHash, 'student']
    );

    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      [
        'Carol Williams',
        'carol@university.edu',
        studentPasswordHash,
        'student',
      ]
    );

    // Insert demo teachers
    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      ['Dr. John Doe', 'john.doe@university.edu', teacherPasswordHash, 'teacher']
    );

    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      ['Prof. Jane Smith', 'jane.smith@university.edu', teacherPasswordHash, 'teacher']
    );

    // Insert demo admin
    await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      [
        'Admin User',
        'admin@university.edu',
        adminPasswordHash,
        'admin',
      ]
    );

    // Get teacher IDs
    const john = await executeQuerySingle<{ id: number }>(
      'SELECT id FROM users WHERE email = ?',
      ['john.doe@university.edu']
    );
    const jane = await executeQuerySingle<{ id: number }>(
      'SELECT id FROM users WHERE email = ?',
      ['jane.smith@university.edu']
    );

    const johnId = john?.id ?? 4;
    const janeId = jane?.id ?? 5;

    // Insert demo subjects
    await executeStatement(
      `INSERT INTO subjects (name, description, schedule, capacity, teacher_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Introduction to Computer Science',
        'Fundamentals of programming and algorithms',
        'MWF 9:00-10:30 AM',
        30,
        johnId,
      ]
    );

    await executeStatement(
      `INSERT INTO subjects (name, description, schedule, capacity, teacher_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Data Structures',
        'Advanced data structures and analysis',
        'TTh 10:00-11:30 AM',
        25,
        johnId,
      ]
    );

    await executeStatement(
      `INSERT INTO subjects (name, description, schedule, capacity, teacher_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Web Development',
        'Building modern web applications',
        'MWF 2:00-3:30 PM',
        20,
        janeId,
      ]
    );

    await executeStatement(
      `INSERT INTO subjects (name, description, schedule, capacity, teacher_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Database Design',
        'Relational databases and SQL',
        'TTh 2:00-3:30 PM',
        15,
        janeId,
      ]
    );

    logger.info('Database seeding completed successfully');
  } catch (error) {
    logger.error('Database seeding failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
