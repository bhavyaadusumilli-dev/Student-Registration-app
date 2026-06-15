/**
 * CampusEnroll - Subject Store (Zustand)
 * Global subject state management with optimistic updates
 */

import { create } from 'zustand';
import { Subject, SubjectWithEnrollment, AppError } from '../types';
import { logger } from '../utils/logger';

interface SubjectStoreState {
  subjects: SubjectWithEnrollment[];
  isLoading: boolean;
  error: string | null;

  setSubjects: (subjects: SubjectWithEnrollment[]) => void;
  addSubject: (subject: SubjectWithEnrollment) => void;
  updateSubject: (id: number, subject: Partial<SubjectWithEnrollment>) => void;
  removeSubject: (id: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useSubjectStore = create<SubjectStoreState>((set) => ({
  subjects: [],
  isLoading: false,
  error: null,

  setSubjects: (subjects: SubjectWithEnrollment[]) => {
    logger.debug('Subject store: setting subjects', {
      count: subjects.length,
    });
    set({ subjects, error: null });
  },

  addSubject: (subject: SubjectWithEnrollment) => {
    logger.info('Subject store: adding subject', {
      subjectId: subject.id,
      name: subject.name,
    });
    set((state) => ({
      subjects: [...state.subjects, subject],
    }));
  },

  updateSubject: (id: number, updates: Partial<SubjectWithEnrollment>) => {
    logger.info('Subject store: updating subject', { subjectId: id });
    set((state) => ({
      subjects: state.subjects.map((subject) =>
        subject.id === id ? { ...subject, ...updates } : subject
      ),
    }));
  },

  removeSubject: (id: number) => {
    logger.info('Subject store: removing subject', { subjectId: id });
    set((state) => ({
      subjects: state.subjects.filter((subject) => subject.id !== id),
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    if (error) {
      logger.warn('Subject store error', { error });
    }
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
