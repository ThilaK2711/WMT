import { useQuery } from '@tanstack/react-query';
import { getProvinces, getDistricts, getDsDivisions, getGnDivisions } from '../api/geo';

export const useProvinces = () => useQuery({ queryKey: ['geo', 'provinces'], queryFn: getProvinces });

export const useDistricts = (provinceId?: string) =>
  useQuery({ queryKey: ['geo', 'districts', provinceId], queryFn: () => getDistricts(provinceId!), enabled: !!provinceId });

export const useDsDivisions = (districtId?: string) =>
  useQuery({ queryKey: ['geo', 'ds-divisions', districtId], queryFn: () => getDsDivisions(districtId!), enabled: !!districtId });

export const useGnDivisions = (dsDivisionId?: string) =>
  useQuery({ queryKey: ['geo', 'gn-divisions', dsDivisionId], queryFn: () => getGnDivisions(dsDivisionId!), enabled: !!dsDivisionId });
