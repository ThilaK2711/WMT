import { apiClient } from './client';
import type { ComplaintDto, ComplaintTimelineResponse, CreateComplaintRequest } from './types';

export const createComplaint = async (req: CreateComplaintRequest): Promise<ComplaintDto> =>
  (await apiClient.post<ComplaintDto>('/api/complaints', req)).data;

export const getMyComplaints = async (): Promise<ComplaintDto[]> =>
  (await apiClient.get<ComplaintDto[]>('/api/complaints/mine')).data;

export const getComplaintTimeline = async (id: string): Promise<ComplaintTimelineResponse> =>
  (await apiClient.get<ComplaintTimelineResponse>(`/api/complaints/${id}/timeline`)).data;

export const provideDetails = async (id: string, message: string): Promise<ComplaintDto> =>
  (await apiClient.post<ComplaintDto>(`/api/complaints/${id}/provide-details`, { message })).data;
