/**
 * CampusEnroll - Input Validators
 * Email, password, and other field validation
 */

import { ValidationError } from '../types';

/**
 * Validate email format
 */
export function validateEmail(email: string): void {
  const trimmed = email.trim();

  if (!trimmed) {
    throw new ValidationError('Email is required', 'email');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    throw new ValidationError('Invalid email format', 'email');
  }

  if (trimmed.length > 255) {
    throw new ValidationError('Email is too long', 'email');
  }
}

/**
 * Validate password
 * Min 6 characters for MVP (production would be more strict)
 */
export function validatePassword(password: string): void {
  if (!password) {
    throw new ValidationError('Password is required', 'password');
  }

  if (password.length < 6) {
    throw new ValidationError(
      'Password must be at least 6 characters',
      'password'
    );
  }

  if (password.length > 128) {
    throw new ValidationError('Password is too long', 'password');
  }
}

/**
 * Validate name field
 */
export function validateName(name: string): void {
  const trimmed = name.trim();

  if (!trimmed) {
    throw new ValidationError('Name is required', 'name');
  }

  if (trimmed.length < 2) {
    throw new ValidationError('Name must be at least 2 characters', 'name');
  }

  if (trimmed.length > 100) {
    throw new ValidationError('Name is too long', 'name');
  }
}

/**
 * Validate subject name
 */
export function validateSubjectName(name: string): void {
  const trimmed = name.trim();

  if (!trimmed) {
    throw new ValidationError('Subject name is required', 'name');
  }

  if (trimmed.length < 2) {
    throw new ValidationError(
      'Subject name must be at least 2 characters',
      'name'
    );
  }

  if (trimmed.length > 100) {
    throw new ValidationError('Subject name is too long', 'name');
  }
}

/**
 * Validate subject description (optional)
 */
export function validateSubjectDescription(description: string | null): void {
  if (!description) return;

  if (description.length > 500) {
    throw new ValidationError(
      'Description must be at most 500 characters',
      'description'
    );
  }
}

/**
 * Validate schedule
 */
export function validateSchedule(schedule: string): void {
  const trimmed = schedule.trim();

  if (!trimmed) {
    throw new ValidationError('Schedule is required', 'schedule');
  }

  if (trimmed.length < 2) {
    throw new ValidationError(
      'Schedule must be at least 2 characters',
      'schedule'
    );
  }

  if (trimmed.length > 100) {
    throw new ValidationError('Schedule is too long', 'schedule');
  }
}

/**
 * Validate capacity
 */
export function validateCapacity(capacity: unknown): void {
  const num = Number(capacity);

  if (Number.isNaN(num)) {
    throw new ValidationError('Capacity must be a number', 'capacity');
  }

  if (num < 1 || num > 9999) {
    throw new ValidationError(
      'Capacity must be between 1 and 9999',
      'capacity'
    );
  }

  if (!Number.isInteger(num)) {
    throw new ValidationError('Capacity must be an integer', 'capacity');
  }
}

/**
 * Check if email is already registered (will be called by service)
 * This is just a validator; actual duplicate check happens in service
 */
export function isValidEmailFormat(email: string): boolean {
  try {
    validateEmail(email);
    return true;
  } catch {
    return false;
  }
}

