import { apiClient } from './client';
import type { AuthResponse, LoginRequest, RegisterRequest, SendOtpRequest, UserProfile } from './types';

type WrappedResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

function unwrap<T>(payload: T | WrappedResponse<T>): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const wrapped = payload as WrappedResponse<T>;
    if (wrapped.data !== undefined) {
      return wrapped.data;
    }
  }
  return payload as T;
}

function normalizeAuthResponse(payload: unknown): AuthResponse {
  const raw = unwrap(payload as Record<string, unknown>);

  const accessToken =
    (raw.accessToken as string | undefined) ??
    (raw.token as string | undefined) ??
    '';

  const refreshToken =
    (raw.refreshToken as string | undefined) ??
    accessToken;

  const expiresInSeconds =
    Number(raw.expiresInSeconds ?? 86400);

  const refreshExpiresInSeconds =
    Number(raw.refreshExpiresInSeconds ?? 604800);

  return {
    accessToken,
    refreshToken,
    expiresInSeconds,
    refreshExpiresInSeconds,
  };
}

export async function login(req: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post('/api/auth/login', req);
  return normalizeAuthResponse(data);
}

export async function sendOtp(req: SendOtpRequest): Promise<{ message: string }> {
  try {
    const { data } = await apiClient.post('/api/auth/otp/send', req);
    const unwrapped = unwrap(data as { message?: string });
    return { message: unwrapped.message ?? 'OTP sent' };
  } catch (error: unknown) {
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (status !== 404) {
      throw error;
    }

    const { data } = await apiClient.post('/api/auth/otp/request', req);
    const unwrapped = unwrap(data as { message?: string });
    return { message: unwrapped.message ?? 'OTP sent' };
  }
}

export async function register(req: RegisterRequest): Promise<AuthResponse> {
  const payload = {
    ...req,
    name: req.fullName,
    phone: req.mobileNumber,
  };

  const { data } = await apiClient.post('/api/auth/register', payload);
  return normalizeAuthResponse(data);
}

export async function getMe(): Promise<UserProfile> {
  const { data } = await apiClient.get('/api/auth/me');
  return unwrap(data as UserProfile);
}

export async function checkAvailability(
  field: 'username' | 'email' | 'mobile',
  value: string,
): Promise<{ available: boolean }> {
  const { data } = await apiClient.get('/api/auth/check', {
    params: { field, value },
  });

  return unwrap(data as { available: boolean });
}

export async function refreshAccessToken(refreshToken: string): Promise<AuthResponse> {
  const { data } = await apiClient.post('/api/auth/refresh', { refreshToken });
  return normalizeAuthResponse(data);
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/api/auth/logout');
}

export async function resetPassword(req: {
  email?: string;
  mobileNumber?: string;
  otp: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const { data } = await apiClient.post('/api/auth/reset-password', req);
  const unwrapped = unwrap(data as { message?: string });
  return { message: unwrapped.message ?? 'Password reset successful' };
}
