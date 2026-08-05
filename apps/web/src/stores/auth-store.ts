import { create } from 'zustand';

export type AuthUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  name: string;
};

type AuthState = {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  markEmailVerified: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  markEmailVerified: () =>
    set((state) =>
      state.user
        ? { user: { ...state.user, isEmailVerified: true } }
        : state,
    ),
}));
