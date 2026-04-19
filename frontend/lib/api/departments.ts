import { apiClient } from './client';
import type { Department, StatutoryBoard } from './types';

export const getDepartments = async (): Promise<Department[]> =>
  (await apiClient.get<Department[]>('/api/departments')).data;

export const getStatutoryBoards = async (departmentId: string): Promise<StatutoryBoard[]> =>
  (await apiClient.get<StatutoryBoard[]>('/api/statutory-boards', {
    params: { department_id: departmentId },
  })).data;
