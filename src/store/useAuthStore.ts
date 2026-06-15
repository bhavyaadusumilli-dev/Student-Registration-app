/**
 * CampusEnroll - Auth Store (Zustand)
 * Global auth state management
 */

import { create } from 'zustand';
import { User } from '../types';
import { logger } from '../utils/logger';

interface AuthStoreState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  setUser: (user: User) => {
    logger.info('Auth store: setting user', { userId: user.id, role: user.role });
    set({
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  clearUser: () => {
    logger.info('Auth store: clearing user');
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));
