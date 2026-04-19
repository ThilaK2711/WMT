import { apiClient } from './client';
import type { Province, District, DsDivision, GnDivision } from './types';

export const getProvinces = async (): Promise<Province[]> =>
  (await apiClient.get<Province[]>('/api/geo/provinces')).data;

export const getDistricts = async (provinceId: string): Promise<District[]> =>
  (await apiClient.get<District[]>(`/api/geo/provinces/${provinceId}/districts`)).data;

export const getDsDivisions = async (districtId: string): Promise<DsDivision[]> =>
  (await apiClient.get<DsDivision[]>(`/api/geo/districts/${districtId}/ds-divisions`)).data;

export const getGnDivisions = async (dsDivisionId: string): Promise<GnDivision[]> =>
  (await apiClient.get<GnDivision[]>(`/api/geo/ds-divisions/${dsDivisionId}/gn-divisions`)).data;
