import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WizardHeader } from '../../../../components/complaints/WizardHeader';
import { useComplaintDraftStore } from '../../../../lib/store/useComplaintDraftStore';

const CATEGORIES = [
  { code: 'road_infrastructure', label: 'Road &\nInfrastructure', icon: 'construct-outline' },
  { code: 'water_supply',        label: 'Water Supply',          icon: 'water-outline' },
  { code: 'electricity',         label: 'Electricity',           icon: 'flash-outline' },
  { code: 'waste_management',    label: 'Waste\nManagement',     icon: 'trash-outline' },
  { code: 'public_health',       label: 'Public Health',         icon: 'medkit-outline' },
  { code: 'education',           label: 'Education',             icon: 'school-outline' },
  { code: 'police_security',     label: 'Police &\nSecurity',    icon: 'shield-outline' },
  { code: 'environment',         label: 'Environment',           icon: 'leaf-outline' },
  { code: 'land_housing',        label: 'Land &\nHousing',       icon: 'home-outline' },
  { code: 'other',               label: 'Other',                 icon: 'help-circle-outline' },
] as const;

export default function CategoryScreen() {
  const router = useRouter();
  const { draft, setDraft } = useComplaintDraftStore();
  const [selected, setSelected] = useState(draft.categoryCode ?? '');

  function handleContinue() {
    if (!selected) return;
    setDraft({ categoryCode: selected });
    router.push('/(app)/complaints/new/target');
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <WizardHeader step={1} onClose={() => router.replace('/(app)')} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-bold text-slate-900 mt-3 mb-2">
          What is your{'\n'}complaint about?
        </Text>
        <Text className="text-sm text-slate-500 mb-6 leading-relaxed">
          Select the category that best describes the issue you are facing. This helps us
          route your concern to the right department.
        </Text>

        <View className="flex-row flex-wrap gap-3">
          {CATEGORIES.map((cat) => {
            const active = selected === cat.code;
            return (
              <TouchableOpacity
                key={cat.code}
                onPress={() => setSelected(cat.code)}
                activeOpacity={0.8}
                style={{ width: '47%' }}
                className={`bg-white rounded-2xl p-4 items-center gap-3 border-2
                  ${active ? 'border-blue-700' : 'border-slate-100'}`}
              >
                <View className={`w-12 h-12 rounded-full items-center justify-center
                  ${active ? 'bg-blue-100' : 'bg-slate-100'}`}>
                  <Ionicons name={cat.icon as any} size={22} color={active ? '#1d4ed8' : '#475569'} />
                </View>
                <Text className={`text-sm font-semibold text-center leading-snug
                  ${active ? 'text-blue-700' : 'text-slate-700'}`}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom buttons */}
      <View className="flex-row gap-3 px-5 py-4 border-t border-slate-100 bg-white">
        <TouchableOpacity
          onPress={() => router.replace('/(app)')}
          activeOpacity={0.8}
          className="flex-1 h-14 rounded-full items-center justify-center border-2 border-blue-700 flex-row gap-2"
        >
          <Ionicons name="arrow-back" size={16} color="#1d4ed8" />
          <Text className="text-blue-700 font-semibold text-base">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}
          className={`flex-1 h-14 rounded-full items-center justify-center flex-row gap-2
            ${selected ? 'bg-blue-700' : 'bg-blue-300'}`}
        >
          <Text className="text-white font-semibold text-base">Continue</Text>
          <Ionicons name="arrow-forward" size={16} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
