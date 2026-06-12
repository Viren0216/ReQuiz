import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth-store';
import type {
  AuthResponse,
  LoginUserDto,
  MessageResponse,
  RegisterUserDto,
  ResendVerificationDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  UserResponse,
} from '@/types';

// Query keys
export const authQueryKeys = {
  me: ['auth', 'me'] as const,
};

// Hook to get current user
export function useCurrentUser() {
  return useQuery({
    queryKey: authQueryKeys.me,
    queryFn: async (): Promise<UserResponse> => {
      const { data } = await api.get('/auth/me');
      return data.user;
    },
    enabled: useAuthStore((state) => state.isAuthenticated),
  });
}

// Hook to initialize auth on app load
export function useInitializeAuth() {
  const queryClient = useQueryClient();
  const { refreshToken, isAuthenticated } = useAuthStore();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setInitialized = useAuthStore((state) => state.setInitialized);
  const logout = useAuthStore((state) => state.logout);

  return useQuery({
    queryKey: ['auth', 'initialize'],
    queryFn: async () => {
      if (!refreshToken) {
        setInitialized();
        return { initialized: true };
      }

      if (isAuthenticated) {
        setInitialized();
        return { initialized: true };
      }

      try {
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/auth/refresh-token`,
          { token: refreshToken }
        );
        setAuth(data.user, data.accessToken, data.refreshToken);
        queryClient.setQueryData(authQueryKeys.me, data.user);
        setInitialized();
        return { initialized: true };
      } catch (error) {
        logout();
        queryClient.clear();
        setInitialized();
        return { initialized: true };
      }
    },
    retry: false,
    enabled: true, // Always run this on mount
    staleTime: Infinity, // Don't refetch
  });
}

// Login mutation
export function useLogin() {
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    mutationFn: async (credentials: LoginUserDto): Promise<AuthResponse> => {
      const { data } = await api.post('/auth/login', credentials);
      return data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken, data.refreshToken);
      queryClient.setQueryData(authQueryKeys.me, data.user);
    },
  });
}

// Register mutation
export function useRegister() {
  return useMutation({
    mutationFn: async (userData: RegisterUserDto): Promise<MessageResponse> => {
      const { data } = await api.post('/auth/register', userData);
      return data;
    },
  });
}

// Verify email mutation
export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (token: string): Promise<MessageResponse> => {
      const { data } = await api.get('/auth/verify-email', {
        params: { token },
      });
      return data;
    },
  });
}

// Resend verification email
export function useResendVerificationEmail() {
  return useMutation({
    mutationFn: async (emailData: ResendVerificationDto): Promise<MessageResponse> => {
      const { data } = await api.post('/auth/resend-verification', emailData);
      return data;
    },
  });
}

// Forgot password
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (emailData: ForgotPasswordDto): Promise<MessageResponse> => {
      const { data } = await api.post('/auth/forgot-password', emailData);
      return data;
    },
  });
}

// Reset password
export function useResetPassword() {
  return useMutation({
    mutationFn: async (resetData: ResetPasswordDto): Promise<MessageResponse> => {
      const { data } = await api.post('/auth/reset-password', resetData);
      return data;
    },
  });
}

// Logout
export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  return useMutation({
    mutationFn: async (): Promise<MessageResponse> => {
      const { data } = await api.post('/auth/logout', { token: refreshToken });
      return data;
    },
    onSuccess: () => {
      logout();
      queryClient.clear();
    },
    onError: () => {
      logout();
      queryClient.clear();
    },
  });
}
