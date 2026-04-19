import { useState, useRef, useCallback, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WizardHeader } from '../../../../components/complaints/WizardHeader';
import { analyseWithGemini } from '../../../../lib/api/ai';
import { useComplaintDraftStore } from '../../../../lib/store/useComplaintDraftStore';
import type { GeminiAnalysis } from '../../../../lib/api/types';

const MIN_CHARS = 10;
const GOOD_CHARS = 50;

export default function DescribeScreen() {
  const router = useRouter();
  const { draft, setDraft } = useComplaintDraftStore();
  const [description, setDescription] = useState(draft.descriptionText ?? '');
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(draft.geminiAnalysis ?? null);
  const [analysing, setAnalysing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, []);

  const triggerAnalysis = useCallback(async (text: string) => {
    if (text.trim().length < 20) return;
    setAnalysing(true);
    try { setAnalysis(await analyseWithGemini(text.trim())); }
    catch { /* silent fail */ }
    finally { setAnalysing(false); }
  }, []);

  function handleTextChange(text: string) {
    setDescription(text);
    setAnalysis(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => triggerAnalysis(text), 1500);
  }

  function handleContinue() {
    if (description.trim().length < MIN_CHARS) return;
    setDraft({ descriptionText: description.trim(), geminiAnalysis: analysis });
    router.push('/(app)/complaints/new/evidence');
  }

  const charCount = description.trim().length;
  const canProceed = charCount >= MIN_CHARS;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <WizardHeader step={4} onClose={() => router.replace('/(app)')} />

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <Text className="text-2xl font-bold text-slate-900 mt-3 mb-2">
          Describe{'\n'}the issue
        </Text>
        <Text className="text-sm text-slate-500 mb-6 leading-relaxed">
          Provide as much detail as possible to help authorities investigate faster.
        </Text>

        {/* Text area */}
        <View className="gap-1.5 mb-4">
          <Text className="text-sm font-semibold text-slate-700">Description</Text>
          <TextInput
            value={description}
            onChangeText={handleTextChange}
            placeholder="Describe the issue in detail — what happened, when, and the impact it is having..."
            multiline
            numberOfLines={7}
            textAlignVertical="top"
            placeholderTextColor="#94a3b8"
            android_includeFontPadding={false}
            style={{ minHeight: 160 }}
            className="border-2 border-slate-100 rounded-2xl px-4 py-3.5 text-base text-slate-900 bg-white"
          />
          <View className="flex-row justify-between items-center mt-1">
            <Text className={`text-xs ${charCount >= GOOD_CHARS ? 'text-green-600' : charCount >= MIN_CHARS ? 'text-amber-500' : 'text-slate-400'}`}>
              {charCount < MIN_CHARS
                ? `Minimum ${MIN_CHARS} characters`
                : charCount < GOOD_CHARS
                  ? 'Add more details for better routing'
                  : 'Great level of detail'}
            </Text>
            <Text className="text-xs text-slate-400">{charCount} chars</Text>
          </View>
        </View>

        {/* Tips */}
        <View className="bg-slate-50 rounded-2xl p-4 gap-2">
            <Text className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Tips for a strong complaint</Text>
            {[
              'State the date and time of the incident',
              'Describe the exact location clearly',
              'Explain the impact on you or the community',
              'Mention any previous reports if applicable',
            ].map((tip) => (
              <View key={tip} className="flex-row gap-2 items-start">
                <View className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                <Text className="text-xs text-slate-500 flex-1">{tip}</Text>
              </View>
            ))}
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
