/**
 * CampusEnroll - Authentication Service
 * User registration and login with SHA-256 password hashing
 */

import { User, DuplicateEmailError, InvalidCredentialsError } from '../types';
import {
  validateEmail,
  validatePassword,
  validateName,
} from '../utils/validators';
import { executeStatement, executeQuerySingle } from '../database/db';
import { logger } from '../utils/logger';
import CryptoJS from 'crypto-js';

/**
 * Hash password using SHA-256
 */
export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString();
}

/**
 * Create a new student account
 * Only students can self-register
 */
export async function createStudent(
  name: string,
  email: string,
  password: string
): Promise<User> {
  // Validate inputs
  validateName(name);
  validateEmail(email);
  validatePassword(password);

  const trimmedEmail = email.trim().toLowerCase();

  try {
    // Check if email already exists
    const existing = await executeQuerySingle<{ id: number }>(
      'SELECT id FROM users WHERE LOWER(email) = ?',
      [trimmedEmail]
    );

    if (existing) {
      throw new DuplicateEmailError(trimmedEmail);
    }

    // Hash password
    const passwordHash = hashPassword(password);

    // Insert new student
    const result = await executeStatement(
      `INSERT INTO users (name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
      [name.trim(), trimmedEmail, passwordHash, 'student']
    );

    const userId = result.lastInsertRowid;

    logger.info('Student account created', { userId, email: trimmedEmail });

    // Return user without password_hash
    return {
      id: userId,
      name: name.trim(),
      email: trimmedEmail,
      role: 'student',
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      throw error;
    }

    logger.error('Failed to create student account', {
      error: error instanceof Error ? error.message : String(error),
      email: trimmedEmail,
    });

    throw error;
  }
}

/**
 * Login user with email and password
 * Works for all roles: student, teacher, admin
 */
export async function loginUser(
  email: string,
  password: string
): Promise<User> {
  // Validate inputs
  validateEmail(email);
  validatePassword(password);

  const trimmedEmail = email.trim().toLowerCase();

  try {
    // Fetch user from database
    const user = await executeQuerySingle<{
      id: number;
      name: string;
      email: string;
      password_hash: string;
      role: string;
      created_at: string;
    }>(
      `SELECT id, name, email, password_hash, role, created_at 
       FROM users WHERE LOWER(email) = ?`,
      [trimmedEmail]
    );

    if (!user) {
      logger.warn('Login failed: user not found', { email: trimmedEmail });
      throw new InvalidCredentialsError();
    }

    // Hash provided password and compare
    const providedHash = hashPassword(password);
    if (providedHash !== user.password_hash) {
      logger.warn('Login failed: invalid password', {
        email: trimmedEmail,
        role: user.role,
      });
      throw new InvalidCredentialsError();
    }

    // Successful login
    const result: User = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as 'student' | 'teacher' | 'admin',
      created_at: user.created_at,
    };

    logger.info('User login successful', {
      userId: user.id,
      email: trimmedEmail,
      role: user.role,
    });

    return result;
  } catch (error) {
    if (error instanceof InvalidCredentialsError) {
      throw error;
    }

    logger.error('Login operation failed', {
      error: error instanceof Error ? error.message : String(error),
      email: trimmedEmail,
    });

    throw error;
  }
}
