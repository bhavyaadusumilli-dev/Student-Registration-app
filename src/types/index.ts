/**
 * CampusEnroll - Type Definitions & Error Classes
 * Strict TypeScript with no `any`, no `ts-ignore`
 */

// ──────────────────────────────
// Enums & Literal Types
// ──────────────────────────────

export type Role = 'student' | 'teacher' | 'admin';

export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin',
}

// ──────────────────────────────
// Core Domain Types
// ──────────────────────────────

/**
 * User record in database
 * password_hash is never sent to frontend or stored in Zustand
 */
export interface User {
  id: number;
  name: string;
  email: string;
  password_hash?: string; // Optional: only for internal operations
  role: Role;
  created_at: string;
}

/**
 * User state in Zustand (no password_hash)
 */
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

/**
 * Subject/Course record
 */
export interface Subject {
  id: number;
  name: string;
  description: string | null;
  schedule: string;
  capacity: number;
  teacher_id: number | null;
  teacher_name?: string; // For display
  enrolled_count?: number; // For UI
  created_at: string;
}

/**
 * Subject with enrollment count (from queries)
 */
export interface SubjectWithEnrollment extends Subject {
  enrolled_count: number;
  seats_available: number;
}

/**
 * Registration record
 */
export interface Registration {
  id: number;
  student_id: number;
  subject_id: number;
  registered_at: string;
  subject?: Subject; // Denormalized for convenience
}

/**
 * Enrolled student (for teacher/admin view)
 */
export interface EnrolledStudent {
  id: number;
  name: string;
  email: string;
}

// ──────────────────────────────
// Base Error Class
// ──────────────────────────────

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// ──────────────────────────────
// Specific Error Classes
// ──────────────────────────────

export class DuplicateEmailError extends AppError {
  constructor(email: string) {
    super(`Email "${email}" already registered`, 'DUPLICATE_EMAIL', 409);
    this.name = 'DuplicateEmailError';
    Object.setPrototypeOf(this, DuplicateEmailError.prototype);
  }
}

export class InvalidCredentialsError extends AppError {
  constructor(message: string = 'Invalid email or password') {
    super(message, 'INVALID_CREDENTIALS', 401);
    this.name = 'InvalidCredentialsError';
    Object.setPrototypeOf(this, InvalidCredentialsError.prototype);
  }
}

export class SubjectFullError extends AppError {
  constructor(subjectName: string) {
    super(`Subject "${subjectName}" is at capacity`, 'SUBJECT_FULL', 409);
    this.name = 'SubjectFullError';
    Object.setPrototypeOf(this, SubjectFullError.prototype);
  }
}

export class AlreadyEnrolledError extends AppError {
  constructor(subjectName: string) {
    super(`Already enrolled in "${subjectName}"`, 'ALREADY_ENROLLED', 409);
    this.name = 'AlreadyEnrolledError';
    Object.setPrototypeOf(this, AlreadyEnrolledError.prototype);
  }
}

export class RegistrationNotFoundError extends AppError {
  constructor(message: string = 'Registration not found') {
    super(message, 'NOT_FOUND', 404);
    this.name = 'RegistrationNotFoundError';
    Object.setPrototypeOf(this, RegistrationNotFoundError.prototype);
  }
}

export class SwapFailedError extends AppError {
  constructor(reason: string) {
    super(`Cannot swap registration: ${reason}`, 'SWAP_FAILED', 409);
    this.name = 'SwapFailedError';
    Object.setPrototypeOf(this, SwapFailedError.prototype);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 403);
    this.name = 'UnauthorizedError';
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, public field?: string) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

// ──────────────────────────────
// Logging Types
// ──────────────────────────────

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  event: string;
  [key: string]: unknown; // Extra fields
}

