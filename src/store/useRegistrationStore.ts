/**
 * CampusEnroll - Registration Store (Zustand)
 * Global registration state management with optimistic updates
 */

import { create } from 'zustand';
import { Registration, AppError } from '../types';
import { logger } from '../utils/logger';

interface RegistrationStoreState {
  registrations: Registration[];
  isLoading: boolean;
  error: string | null;

  setRegistrations: (registrations: Registration[]) => void;
  addRegistration: (registration: Registration) => void;
  removeRegistration: (id: number) => void;
  replaceRegistration: (oldId: number, newRegistration: Registration) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useRegistrationStore = create<RegistrationStoreState>((set) => ({
  registrations: [],
  isLoading: false,
  error: null,

  setRegistrations: (registrations: Registration[]) => {
    logger.debug('Registration store: setting registrations', {
      count: registrations.length,
    });
    set({ registrations, error: null });
  },

  addRegistration: (registration: Registration) => {
    logger.info('Registration store: adding registration', {
      registrationId: registration.id,
      studentId: registration.student_id,
      subjectId: registration.subject_id,
    });
    set((state) => ({
      registrations: [...state.registrations, registration],
    }));
  },

  removeRegistration: (id: number) => {
    logger.info('Registration store: removing registration', {
      registrationId: id,
    });
    set((state) => ({
      registrations: state.registrations.filter((reg) => reg.id !== id),
    }));
  },

  replaceRegistration: (oldId: number, newRegistration: Registration) => {
    logger.info('Registration store: replacing registration', {
      oldId,
      newId: newRegistration.id,
      newSubjectId: newRegistration.subject_id,
    });
    set((state) => ({
      registrations: state.registrations
        .filter((reg) => reg.id !== oldId)
        .concat(newRegistration),
    }));
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    if (error) {
      logger.warn('Registration store error', { error });
    }
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
