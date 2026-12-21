"use client";

import { create } from "zustand";

import type { StudentProfile } from "@/lib/apprenant.api";

interface ApprenantSessionState {
  profile: StudentProfile | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  onboardingCompleted: boolean;
  onboardingReopenRequested: boolean;
  setSession: (profile: StudentProfile) => void;
  updateProfile: (partial: Partial<StudentProfile>) => void;
  completeOnboarding: (profile?: StudentProfile) => void;
  requestReopenOnboarding: () => void;
  clearReopenOnboarding: () => void;
  clearSession: () => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useApprenantSessionStore = create<ApprenantSessionState>((set) => ({
  profile: null,
  isAuthenticated: false,
  isHydrated: false,
  onboardingCompleted: false,
  onboardingReopenRequested: false,

  setSession: (profile) =>
    set({
      profile,
      isAuthenticated: true,
      isHydrated: true,
      onboardingCompleted: Boolean(profile.onboardingCompleted),
    }),

  updateProfile: (partial) =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, ...partial } : null,
      onboardingCompleted:
        typeof partial.onboardingCompleted === "boolean" ? partial.onboardingCompleted : state.onboardingCompleted,
    })),

  completeOnboarding: (profile) =>
    set((state) => ({
      profile: profile ?? (state.profile ? { ...state.profile, onboardingCompleted: true } : null),
      onboardingCompleted: true,
      onboardingReopenRequested: false,
    })),

  requestReopenOnboarding: () => set({ onboardingReopenRequested: true }),
  clearReopenOnboarding: () => set({ onboardingReopenRequested: false }),

  clearSession: () =>
    set({
      profile: null,
      isAuthenticated: false,
      isHydrated: true,
      onboardingCompleted: false,
      onboardingReopenRequested: false,
    }),

  setHydrated: (hydrated) => set({ isHydrated: hydrated }),
}));
