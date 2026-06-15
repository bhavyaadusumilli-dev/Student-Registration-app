/**
 * CampusEnroll - Database Schema
 * Creates tables, indexes, and constraints
 */

import { getDb } from './db';
import { logger } from '../utils/logger';

/**
 * Initialize database schema
 * Creates tables if they don't exist
 */
export async function initSchema(): Promise<void> {
  const db = await getDb();

  try {
    logger.info('Initializing database schema');

    // users table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
    logger.info('users table created/verified');

    // subjects table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        schedule TEXT NOT NULL,
        capacity INTEGER NOT NULL DEFAULT 30,
        teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
    logger.info('subjects table created/verified');

    // registrations table
    await db.executeSql(`
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        registered_at TEXT DEFAULT (datetime('now')),
        UNIQUE(student_id, subject_id)
      )
    `);
    logger.info('registrations table created/verified');

    // Create indexes for performance
    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_reg_student 
      ON registrations(student_id)
    `);
    logger.info('idx_reg_student index created/verified');

    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_reg_subject 
      ON registrations(subject_id)
    `);
    logger.info('idx_reg_subject index created/verified');

    await db.executeSql(`
      CREATE INDEX IF NOT EXISTS idx_users_email 
      ON users(email)
    `);
    logger.info('idx_users_email index created/verified');

    logger.info('Database schema initialization complete');
  } catch (error) {
    logger.error('Schema initialization failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Drop all tables (for testing/reset)
 */
export async function dropSchema(): Promise<void> {
  const db = await getDb();

  try {
    logger.warn('Dropping all tables');

    await db.executeSql('DROP TABLE IF EXISTS registrations');
    await db.executeSql('DROP TABLE IF EXISTS subjects');
    await db.executeSql('DROP TABLE IF EXISTS users');

    logger.warn('All tables dropped');
  } catch (error) {
    logger.error('Failed to drop schema', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
