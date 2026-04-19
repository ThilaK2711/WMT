import { useQuery } from '@tanstack/react-query';
import { getDepartments, getStatutoryBoards } from '../api/departments';

export const useDepartments = () => useQuery({ queryKey: ['departments'], queryFn: getDepartments });

export const useStatutoryBoards = (departmentId?: string) =>
  useQuery({ queryKey: ['statutory-boards', departmentId], queryFn: () => getStatutoryBoards(departmentId!), enabled: !!departmentId });
