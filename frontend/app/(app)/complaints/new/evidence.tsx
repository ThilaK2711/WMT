import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useMutation } from '@tanstack/react-query';
import { WizardHeader } from '../../../../components/complaints/WizardHeader';
import { createComplaint } from '../../../../lib/api/complaints';
import { uploadAttachments } from '../../../../lib/api/attachments';
import { useComplaintDraftStore, type PendingFile } from '../../../../lib/store/useComplaintDraftStore';

const MAX_FILES = 5;
const MAX_SIZE = 20 * 1024 * 1024;

export default function EvidenceScreen() {
  const router = useRouter();
  const { draft, clearDraft } = useComplaintDraftStore();
  const [files, setFiles] = useState<PendingFile[]>(draft.files ?? []);

  async function addImages() {
    if (files.length >= MAX_FILES) { Alert.alert('Limit reached', 'Maximum 5 files allowed.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const newFiles: PendingFile[] = result.assets
      .slice(0, MAX_FILES - files.length)
      .filter((a) => !a.fileSize || a.fileSize <= MAX_SIZE)
      .map((a) => ({
        uri: a.uri,
        name: a.fileName ?? `image_${Date.now()}.jpg`,
        mimeType: a.mimeType ?? 'image/jpeg',
        isImage: true,
      }));
    if (newFiles.length < result.assets.slice(0, MAX_FILES - files.length).length) {
      Alert.alert('Too large', 'Some files were skipped (max 20 MB each).');
    }
    setFiles((prev) => [...prev, ...newFiles]);
  }

  async function addDocument() {
    if (files.length >= MAX_FILES) { Alert.alert('Limit reached', 'Maximum 5 files allowed.'); return; }
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (asset.size && asset.size > MAX_SIZE) { Alert.alert('Too large', 'Maximum 20 MB per file.'); return; }
    setFiles((prev) => [...prev, { uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? 'application/octet-stream', isImage: false }]);
  }

  const submitMutation = useMutation({
    mutationFn: async () => {
      const complaint = await createComplaint({
        categoryCode: draft.categoryCode!,
        descriptionText:
          draft.targetType === 'official' && draft.officialName
            ? `${draft.descriptionText ?? ''}\n\n---\nOfficial: ${draft.officialName}, ${draft.officialRole ?? ''}, ${draft.officialOffice ?? ''}`
            : draft.descriptionText!,
        targetType: draft.targetType ?? 'district',
        selectedDepartmentId: draft.selectedDepartmentId,
        selectedStatutoryBoardId: draft.selectedStatutoryBoardId,
        incidentProvinceId: draft.incidentProvinceId!,
        incidentDistrictId: draft.incidentDistrictId!,
        incidentDsDivisionId: draft.incidentDsDivisionId!,
        incidentGnDivisionId: draft.incidentGnDivisionId,
        aiPriority: draft.geminiAnalysis?.priority,
        aiSummary: draft.geminiAnalysis?.summary,
      });
      if (files.length > 0) await uploadAttachments(complaint.id, files);
      return complaint;
    },
    onSuccess: () => {
      Alert.alert('Complaint Submitted!', 'Your complaint has been received and will be reviewed shortly.', [
        { text: 'View My Complaints', onPress: () => { clearDraft(); router.replace('/(app)/complaints/'); } },
        { text: 'Go Home', onPress: () => { clearDraft(); router.replace('/(app)'); } },
      ]);
    },
    onError: () => Alert.alert('Submission Failed', 'Please check your connection and try again.'),
  });

  const isSubmitting = submitMutation.isPending;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <WizardHeader step={5} onClose={() => router.replace('/(app)')} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-bold text-slate-900 mt-3 mb-2">
          Add Evidence{'\n'}
          <Text className="text-slate-400 font-normal text-xl">(Optional)</Text>
        </Text>
        <Text className="text-sm text-slate-500 mb-6 leading-relaxed">
          Photos, videos, or documents help authorities investigate faster.
          Max {MAX_FILES} files, 20 MB each.
        </Text>

        {/* File list */}
        {files.length > 0 && (
          <View className="mb-4 gap-2">
            {files.map((file, i) => (
              <FileCard
                key={file.uri}
                file={file}
                onRemove={() => setFiles((p) => p.filter((_, idx) => idx !== i))}
              />
            ))}
          </View>
        )}

        {/* Add buttons */}
        {files.length < MAX_FILES && (
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={addImages}
              activeOpacity={0.8}
              className="flex-1 border-2 border-dashed border-slate-200 rounded-2xl py-5 items-center gap-2"
            >
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                <Ionicons name="image-outline" size={20} color="#1d4ed8" />
              </View>
              <Text className="text-sm font-semibold text-slate-700">Photo / Video</Text>
              <Text className="text-xs text-slate-400">JPG, PNG, MP4</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={addDocument}
              activeOpacity={0.8}
              className="flex-1 border-2 border-dashed border-slate-200 rounded-2xl py-5 items-center gap-2"
            >
              <View className="w-10 h-10 bg-blue-50 rounded-full items-center justify-center">
                <Ionicons name="document-outline" size={20} color="#1d4ed8" />
              </View>
              <Text className="text-sm font-semibold text-slate-700">Document</Text>
              <Text className="text-xs text-slate-400">PDF, DOC</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Empty state hint */}
        {files.length === 0 && (
          <View className="bg-slate-50 rounded-2xl p-4 flex-row gap-3 items-start">
            <Ionicons name="information-circle-outline" size={18} color="#64748b" style={{ marginTop: 1 }} />
            <Text className="text-sm text-slate-500 flex-1 leading-relaxed">
              You can submit without evidence. If you have relevant photos or documents,
              adding them increases the chances of a faster resolution.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom buttons */}
      <View className="flex-row gap-3 px-5 py-4 border-t border-slate-100 bg-white">
        <TouchableOpacity
          onPress={() => router.back()}
          disabled={isSubmitting}
          activeOpacity={0.8}
          className="flex-1 h-14 rounded-full items-center justify-center border-2 border-blue-700 flex-row gap-2"
        >
          <Ionicons name="arrow-back" size={16} color="#1d4ed8" />
          <Text className="text-blue-700 font-semibold text-base">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => submitMutation.mutate()}
          disabled={isSubmitting}
          activeOpacity={0.85}
          className={`flex-1 h-14 rounded-full items-center justify-center flex-row gap-2
            ${isSubmitting ? 'bg-blue-300' : 'bg-blue-700'}`}
        >
          {isSubmitting
            ? <ActivityIndicator size="small" color="white" />
            : <Ionicons name="checkmark-circle-outline" size={18} color="white" />
          }
          <Text className="text-white font-semibold text-base">
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function FileCard({ file, onRemove }: { file: PendingFile; onRemove: () => void }) {
  const ext = file.name.split('.').pop()?.toUpperCase() ?? 'FILE';

  return (
    <View className="flex-row items-center gap-3 bg-slate-50 rounded-2xl p-3 border border-slate-100">
      <View className="w-14 h-14 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0">
        {file.isImage ? (
          <Image source={{ uri: file.uri }} className="w-full h-full" resizeMode="cover" />
        ) : (
          <View className="w-full h-full items-center justify-center">
            <Ionicons name="document-text-outline" size={24} color="#64748b" />
          </View>
        )}
      </View>

      <View className="flex-1 gap-1">
        <Text className="text-sm font-semibold text-slate-800" numberOfLines={1}>{file.name}</Text>
        <Text className="text-xs text-slate-400">{ext} file</Text>
      </View>

      <TouchableOpacity onPress={onRemove} className="p-2" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="close-circle-outline" size={20} color="#94a3b8" />
      </TouchableOpacity>
    </View>
  );
}
