import axios from 'axios';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';

const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
  withCredentials: true
});

type AuthState = {
  user: User | null;
  accessToken: string | null;
  isReady: boolean;
  setSession: (session: { user: User; accessToken: string }) => void;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { name: string; email: string; password: string }) => Promise<void>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  logoutLocal: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isReady: false,
      setSession: (session) => set({ user: session.user, accessToken: session.accessToken, isReady: true }),
      login: async (payload) => {
        const { data } = await authApi.post('/auth/login', payload);
        set({ user: data.user, accessToken: data.accessToken, isReady: true });
      },
      register: async (payload) => {
        const { data } = await authApi.post('/auth/register', payload);
        set({ user: data.user, accessToken: data.accessToken, isReady: true });
      },
      refresh: async () => {
        const { data } = await authApi.post('/auth/refresh');
        set({ user: data.user, accessToken: data.accessToken, isReady: true });
      },
      logout: async () => {
        await authApi.post('/auth/logout').catch(() => undefined);
        set({ user: null, accessToken: null, isReady: true });
      },
      logoutLocal: () => set({ user: null, accessToken: null, isReady: true })
    }),
    {
      name: 'threadlab-auth',
      partialize: (state) => ({ user: state.user })
    }
  )
);

