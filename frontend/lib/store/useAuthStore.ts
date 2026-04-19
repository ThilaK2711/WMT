import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { TOKEN_KEY } from '../api/client';
import type { UserProfile } from '../api/types';

const PROFILE_KEY = 'user_profile';
export const REFRESH_TOKEN_KEY = 'govconnect_refresh_token';

interface AuthState {
  token: string | null;
  profile: UserProfile | null;
  setToken: (token: string) => Promise<void>;
  setRefreshToken: (token: string) => Promise<void>;
  setProfile: (profile: UserProfile) => Promise<void>;
  clearToken: () => Promise<void>;
  loadToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  profile: null,
  setToken: async (token) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    set({ token });
  },
  setRefreshToken: async (token) => {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  },
  setProfile: async (profile) => {
    await SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(profile));
    set({ profile });
  },
  clearToken: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(PROFILE_KEY);
    set({ token: null, profile: null });
  },
  loadToken: async () => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const profileJson = await SecureStore.getItemAsync(PROFILE_KEY);
    set({ token, profile: profileJson ? JSON.parse(profileJson) : null });
  },
}));
