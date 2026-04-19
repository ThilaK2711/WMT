import { View, Text, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WizardHeader } from '../../../../components/complaints/WizardHeader';
import { Select } from '../../../../components/ui/Select';
import { useDepartments, useStatutoryBoards } from '../../../../lib/hooks/useDepartments';
import { useComplaintDraftStore } from '../../../../lib/store/useComplaintDraftStore';
import type { TargetType } from '../../../../lib/api/types';

type Option = { key: TargetType; label: string; subtitle: string; icon: string };

const OPTIONS: Option[] = [
  { key: 'district',       label: 'District Authority',       subtitle: 'Report to the local district office', icon: 'business-outline' },
  { key: 'department',     label: 'Government Department',    subtitle: 'Route to a specific ministry or department', icon: 'library-outline' },
  { key: 'statutory_board',label: 'Statutory Board',          subtitle: 'Target a statutory or regulatory body', icon: 'ribbon-outline' },
  { key: 'official',       label: 'Named Official',           subtitle: 'Complaint against a specific person', icon: 'person-outline' },
];

export default function TargetScreen() {
  const router = useRouter();
  const { draft, setDraft } = useComplaintDraftStore();

  const initial = draft.targetType ?? 'district';
  const [selected, setSelected] = useState<TargetType>(initial);
  const [departmentId, setDepartmentId] = useState(draft.selectedDepartmentId ?? '');
  const [boardId, setBoardId] = useState(draft.selectedStatutoryBoardId ?? '');
  const [officialName, setOfficialName] = useState(draft.officialName ?? '');
  const [officialRole, setOfficialRole] = useState(draft.officialRole ?? '');
  const [officialOffice, setOfficialOffice] = useState(draft.officialOffice ?? '');

  const { data: departments = [] } = useDepartments();
  const { data: boards = [] } = useStatutoryBoards(departmentId || undefined);

  function canProceed() {
    if (selected === 'department') return !!departmentId;
    if (selected === 'statutory_board') return !!departmentId && !!boardId;
    if (selected === 'official') return !!officialName.trim() && !!officialRole.trim();
    return true; // district
  }

  function handleContinue() {
    if (!canProceed()) return;
    if (selected === 'official') {
      setDraft({ targetType: 'official', selectedDepartmentId: undefined, selectedStatutoryBoardId: undefined, officialName, officialRole, officialOffice });
    } else if (selected === 'statutory_board') {
      setDraft({ targetType: 'statutory_board', selectedDepartmentId: departmentId, selectedStatutoryBoardId: boardId, officialName: '', officialRole: '', officialOffice: '' });
    } else if (selected === 'department') {
      setDraft({ targetType: 'department', selectedDepartmentId: departmentId, selectedStatutoryBoardId: undefined, officialName: '', officialRole: '', officialOffice: '' });
    } else {
      setDraft({ targetType: 'district', selectedDepartmentId: undefined, selectedStatutoryBoardId: undefined, officialName: '', officialRole: '', officialOffice: '' });
    }
    router.push('/(app)/complaints/new/location');
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <WizardHeader step={2} onClose={() => router.replace('/(app)')} />

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <Text className="text-2xl font-bold text-slate-900 mt-3 mb-2">
          Who should{'\n'}handle this?
        </Text>
        <Text className="text-sm text-slate-500 mb-6 leading-relaxed">
          Select who you want to direct your complaint to. You can target a department,
          board, or a specific official.
        </Text>

        <View className="gap-3">
          {OPTIONS.map((opt) => {
            const active = selected === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setSelected(opt.key)}
                activeOpacity={0.8}
                className={`rounded-2xl border-2 p-4 flex-row items-center gap-4
                  ${active ? 'border-blue-700 bg-blue-50' : 'border-slate-100 bg-white'}`}
              >
                <View className={`w-12 h-12 rounded-full items-center justify-center flex-shrink-0
                  ${active ? 'bg-blue-100' : 'bg-slate-100'}`}>
                  <Ionicons name={opt.icon as any} size={22} color={active ? '#1d4ed8' : '#475569'} />
                </View>
                <View className="flex-1">
                  <Text className={`text-base font-semibold ${active ? 'text-blue-700' : 'text-slate-800'}`}>
                    {opt.label}
                  </Text>
                  <Text className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {opt.subtitle}
                  </Text>
                </View>
                {active && (
                  <View className="w-6 h-6 rounded-full bg-blue-700 items-center justify-center flex-shrink-0">
                    <Ionicons name="checkmark" size={14} color="white" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Expanded fields */}
        {selected === 'department' && (
          <View className="mt-5 gap-4">
            <Select
              label="Department"
              placeholder="Search department..."
              options={departments}
              value={departmentId}
              onChange={(id) => { setDepartmentId(id); setBoardId(''); }}
              searchable
            />
          </View>
        )}

        {selected === 'statutory_board' && (
          <View className="mt-5 gap-4">
            <Select
              label="Department"
              placeholder="Search department..."
              options={departments}
              value={departmentId}
              onChange={(id) => { setDepartmentId(id); setBoardId(''); }}
              searchable
            />
            {departmentId && (
              <Select
                label="Statutory Board"
                placeholder="Select board..."
                options={boards}
                value={boardId}
                onChange={setBoardId}
                disabled={!departmentId}
              />
            )}
          </View>
        )}

        {selected === 'official' && (
          <View className="mt-5 gap-4">
            <FieldInput label="Official's Name" placeholder="Full name" value={officialName} onChangeText={setOfficialName} />
            <FieldInput label="Role / Title" placeholder="e.g. District Engineer" value={officialRole} onChangeText={setOfficialRole} />
            <FieldInput label="Office / Department" placeholder="e.g. Road Development Authority" value={officialOffice} onChangeText={setOfficialOffice} />
          </View>
        )}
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
            disabled={!canProceed()}
            activeOpacity={0.85}
            className={`flex-1 h-14 rounded-full items-center justify-center flex-row gap-2
              ${canProceed() ? 'bg-blue-700' : 'bg-blue-300'}`}
          >
            <Text className="text-white font-semibold text-base">Continue</Text>
            <Ionicons name="arrow-forward" size={16} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldInput({ label, placeholder, value, onChangeText }: { label: string; placeholder: string; value: string; onChangeText: (t: string) => void }) {
  return (
    <View className="gap-1.5">
      <Text className="text-sm font-semibold text-slate-700">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        android_includeFontPadding={false}
        className="border-2 border-slate-100 rounded-2xl px-4 py-3.5 text-base text-slate-900 bg-white"
      />
    </View>
  );
}
