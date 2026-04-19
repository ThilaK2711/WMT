import { create } from 'zustand';
import type { TargetType, GeminiAnalysis } from '../api/types';

export interface PendingFile {
  uri: string; name: string; mimeType: string; isImage: boolean;
}

export interface ComplaintDraft {
  categoryCode: string; descriptionText: string; geminiAnalysis: GeminiAnalysis | null;
  incidentProvinceId: string; incidentDistrictId: string;
  incidentDsDivisionId: string; incidentGnDivisionId?: string;
  targetType: TargetType; selectedDepartmentId?: string; selectedStatutoryBoardId?: string;
  officialName: string; officialRole: string; officialOffice: string;
  files: PendingFile[];
}

interface ComplaintDraftState {
  draft: Partial<ComplaintDraft>;
  setDraft: (u: Partial<ComplaintDraft>) => void;
  clearDraft: () => void;
}

export const useComplaintDraftStore = create<ComplaintDraftState>((set) => ({
  draft: {},
  setDraft: (u) => set((s) => ({ draft: { ...s.draft, ...u } })),
  clearDraft: () => set({ draft: {} }),
}));
