import { useCallback, useMemo, useState } from 'react';

import { validateLoginForm } from '../utils/validators';

type LoginErrors = {
  email: string | null;
  password: string | null;
  general: string | null;
};

type UseLoginResult = {
  email: string;
  password: string;
  errors: LoginErrors;
  isLoading: boolean;
  canSubmit: boolean;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  submit: (onSuccess: (userName: string) => void) => Promise<void>;
  clearGeneralError: () => void;
};

const DUMMY_EMAIL = 'student@test.com';
const DUMMY_PASSWORD = 'password123';

export function useLogin(): UseLoginResult {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<LoginErrors>({
    email: null,
    password: null,
    general: null,
  });

  const canSubmit = useMemo(() => {
    return !isLoading;
  }, [isLoading]);

  const clearGeneralError = useCallback(() => {
    setErrors(prev => ({ ...prev, general: null }));
  }, []);

  const submit = useCallback(
    async (onSuccess: (userName: string) => void) => {
      if (isLoading) return;

      const fieldErrors = validateLoginForm({ email, password });
      const hasFieldErrors = Boolean(fieldErrors.email || fieldErrors.password);

      if (hasFieldErrors) {
        setErrors(prev => ({
          ...prev,
          email: fieldErrors.email,
          password: fieldErrors.password,
          general: null,
        }));
        return;
      }

      setErrors(prev => ({ ...prev, general: null }));
      setIsLoading(true);

      await new Promise(resolve => setTimeout(resolve, 1500));

      const matches =
        email.trim().toLowerCase() === DUMMY_EMAIL &&
        password === DUMMY_PASSWORD;

      if (!matches) {
        setErrors(prev => ({
          ...prev,
          general: 'Invalid email or password.',
        }));
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      onSuccess('Test Student');
    },
    [email, isLoading, password],
  );

  return {
    email,
    password,
    errors,
    isLoading,
    canSubmit,
    setEmail,
    setPassword,
    submit,
    clearGeneralError,
  };
}

