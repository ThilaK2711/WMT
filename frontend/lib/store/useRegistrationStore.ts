import { create } from 'zustand';

export interface RegistrationDraft {
  fullName: string; username: string; email: string; password: string;
  mobileNumber: string; provinceId: string; districtId: string;
  districtName: string; dsDivisionId: string; gnDivisionId?: string;
}

interface RegistrationState {
  draft: Partial<RegistrationDraft>;
  setDraft: (u: Partial<RegistrationDraft>) => void;
  clearDraft: () => void;
}

export const useRegistrationStore = create<RegistrationState>((set) => ({
  draft: {},
  setDraft: (u) => set((s) => ({ draft: { ...s.draft, ...u } })),
  clearDraft: () => set({ draft: {} }),
}));
