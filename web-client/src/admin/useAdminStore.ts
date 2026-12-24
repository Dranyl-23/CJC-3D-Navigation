import { create } from 'zustand';
import { AdminApiClient, AdminApiError } from './adminApiClient';
import type { AdminTabId, AdminUser } from './types';

const TOKEN_STORAGE_KEY = 'cjc_admin_sanctum_token';
const API_URL_STORAGE_KEY = 'cjc_admin_api_base_url';

function getInitialApiBaseUrl(): string {
  const envUrl = (import.meta.env?.VITE_API_BASE_URL ?? '').trim();
  if (typeof window !== 'undefined') {
    const saved = window.sessionStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  }
  return envUrl || 'http://127.0.0.1:8000/api/v1';
}

function getInitialToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

interface AdminNotice {
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AdminStoreState {
  apiBaseUrl: string;
  token: string | null;
  user: AdminUser | null;
  authLoading: boolean;
  authError: string | null;
  activeTab: AdminTabId;
  notice: AdminNotice | null;

  setApiBaseUrl: (url: string) => void;
  setActiveTab: (tab: AdminTabId) => void;
  setNotice: (notice: AdminNotice | null) => void;
  getClient: () => AdminApiClient;
  hasPermission: (permission: string) => boolean;

  login: (email: string, password: string) => Promise<boolean>;
  restoreSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAdminStore = create<AdminStoreState>((set, get) => ({
  apiBaseUrl: getInitialApiBaseUrl(),
  token: getInitialToken(),
  user: null,
  authLoading: false,
  authError: null,
  activeTab: 'buildings',
  notice: null,

  setApiBaseUrl: (url) => {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(API_URL_STORAGE_KEY, cleaned);
    }
    set({ apiBaseUrl: cleaned, authError: null });
  },

  setActiveTab: (tab) => set({ activeTab: tab, notice: null }),

  setNotice: (notice) => set({ notice }),

  getClient: () => new AdminApiClient(get().apiBaseUrl, get().token),

  hasPermission: (permission) => {
    const user = get().user;
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    return user.permissions.includes('*') || user.permissions.includes(permission);
  },

  login: async (email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const client = new AdminApiClient(get().apiBaseUrl, null);
      const res = await client.login(email.trim(), password);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      }
      set({
        token: res.token,
        user: res.user,
        authLoading: false,
        authError: null,
        notice: { type: 'success', text: `Signed in as ${res.user.name} (${res.user.role}).` },
      });
      return true;
    } catch (err) {
      const message =
        err instanceof AdminApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Sign-in failed.';
      set({ authLoading: false, authError: message });
      return false;
    }
  },

  restoreSession: async () => {
    const token = get().token;
    if (!token) return;
    set({ authLoading: true, authError: null });
    try {
      const res = await get().getClient().me();
      set({ user: res.user, authLoading: false });
    } catch {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      set({ token: null, user: null, authLoading: false });
    }
  },

  logout: async () => {
    try {
      if (get().token) {
        await get().getClient().logout();
      }
    } catch {
      // Clear local session regardless of network state
    } finally {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      set({
        token: null,
        user: null,
        authError: null,
        notice: { type: 'info', text: 'Signed out cleanly.' },
      });
    }
  },
}));
