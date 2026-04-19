import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WizardHeader } from '../../../../components/complaints/WizardHeader';
import { Select } from '../../../../components/ui/Select';
import { useProvinces, useDistricts, useDsDivisions, useGnDivisions } from '../../../../lib/hooks/useGeo';
import { useComplaintDraftStore } from '../../../../lib/store/useComplaintDraftStore';

export default function ComplaintLocationScreen() {
  const router = useRouter();
  const { draft, setDraft } = useComplaintDraftStore();

  const [provinceId, setProvinceId] = useState(draft.incidentProvinceId ?? '');
  const [districtId, setDistrictId] = useState(draft.incidentDistrictId ?? '');
  const [dsDivisionId, setDsDivisionId] = useState(draft.incidentDsDivisionId ?? '');
  const [gnDivisionId, setGnDivisionId] = useState(draft.incidentGnDivisionId ?? '');

  const { data: provinces = [], isLoading } = useProvinces();
  const { data: districts = [] } = useDistricts(provinceId || undefined);
  const { data: dsDivisions = [] } = useDsDivisions(districtId || undefined);
  const { data: gnDivisions = [] } = useGnDivisions(dsDivisionId || undefined);

  const canProceed = !!provinceId && !!districtId && !!dsDivisionId;

  function handleContinue() {
    if (!canProceed) return;
    setDraft({
      incidentProvinceId: provinceId,
      incidentDistrictId: districtId,
      incidentDsDivisionId: dsDivisionId,
      incidentGnDivisionId: gnDivisionId || undefined,
    });
    router.push('/(app)/complaints/new/describe');
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <WizardHeader step={3} onClose={() => router.replace('/(app)')} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-bold text-slate-900 mt-3 mb-2">
          Where did{'\n'}this happen?
        </Text>
        <Text className="text-sm text-slate-500 mb-6 leading-relaxed">
          Specify the location of the incident so it can be routed to the correct
          local authority.
        </Text>

        {/* Location icon visual */}
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center">
            <Ionicons name="location-outline" size={32} color="#1d4ed8" />
          </View>
        </View>

        <View className="gap-4">
          <Select
            label="Province"
            placeholder={isLoading ? 'Loading...' : 'Select province'}
            options={provinces}
            value={provinceId}
            onChange={(id) => { setProvinceId(id); setDistrictId(''); setDsDivisionId(''); setGnDivisionId(''); }}
          />
          <Select
            label="District"
            placeholder="Select district"
            options={districts}
            value={districtId}
            onChange={(id) => { setDistrictId(id); setDsDivisionId(''); setGnDivisionId(''); }}
            disabled={!provinceId}
          />
          <Select
            label="DS Division"
            placeholder="Select DS division"
            options={dsDivisions}
            value={dsDivisionId}
            onChange={(id) => { setDsDivisionId(id); setGnDivisionId(''); }}
            disabled={!districtId}
          />
          <Select
            label="GN Division (optional)"
            placeholder="Select GN division"
            options={gnDivisions}
            value={gnDivisionId}
            onChange={setGnDivisionId}
            disabled={!dsDivisionId}
          />
        </View>
      </ScrollView>

      {/* Bottom buttons */}
      <View className="flex-row gap-3 px-5 py-4 border-t border-slate-100 bg-white">
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          className="flex-1 h-14 rounded-full items-center justify-center border-2 border-blue-700 flex-row gap-2"
        >
          <Ionicons name="arrow-back" size={16} color="#1d4ed8" />
          <Text className="text-blue-700 font-semibold text-base">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!canProceed}
          activeOpacity={0.85}
          className={`flex-1 h-14 rounded-full items-center justify-center flex-row gap-2
            ${canProceed ? 'bg-blue-700' : 'bg-blue-300'}`}
        >
          <Text className="text-white font-semibold text-base">Continue</Text>
          <Ionicons name="arrow-forward" size={16} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
