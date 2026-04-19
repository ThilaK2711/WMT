import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useRouter } from 'expo-router';
import { FloatingOrbs, PressableScale, Reveal } from '../../../components/ui/Motion';
import { Select } from '../../../components/ui/Select';
import { StepIndicator } from '../../../components/ui/StepIndicator';
import { useProvinces, useDistricts, useDsDivisions, useGnDivisions } from '../../../lib/hooks/useGeo';
import { useRegistrationStore } from '../../../lib/store/useRegistrationStore';

export default function RegisterLocationScreen() {
  const router = useRouter();
  const { draft, setDraft } = useRegistrationStore();
  const [provinceId, setProvinceId] = useState(draft.provinceId ?? '');
  const [districtId, setDistrictId] = useState(draft.districtId ?? '');
  const [districtName, setDistrictName] = useState(draft.districtName ?? '');
  const [dsDivisionId, setDsDivisionId] = useState(draft.dsDivisionId ?? '');
  const [gnDivisionId, setGnDivisionId] = useState(draft.gnDivisionId ?? '');
  const [submitted, setSubmitted] = useState(false);
  const heroFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloat, {
          toValue: 1,
          duration: 1900,
          useNativeDriver: true,
        }),
        Animated.timing(heroFloat, {
          toValue: 0,
          duration: 1900,
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    return () => floatLoop.stop();
  }, [heroFloat]);

  const { data: provinces = [], isLoading } = useProvinces();
  const { data: districts = [] } = useDistricts(provinceId || undefined);
  const { data: dsDivisions = [] } = useDsDivisions(districtId || undefined);
  const { data: gnDivisions = [] } = useGnDivisions(dsDivisionId || undefined);

  const missingProvince = submitted && !provinceId;
  const missingDistrict = submitted && !districtId;
  const missingDs = submitted && !dsDivisionId;
  const heroLift = heroFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  function handleNext() {
    setSubmitted(true);
    if (!provinceId || !districtId || !dsDivisionId) return;
    setDraft({ provinceId, districtId, districtName, dsDivisionId, gnDivisionId: gnDivisionId || undefined });
    router.push('/(auth)/register/otp');
  }

  return (
    <LinearGradient
      colors={['#e0f2fe', '#f0f9ff', '#ffffff']}
      locations={[0, 0.45, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{ flex: 1 }}
    >
    <FloatingOrbs />
    <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 100, paddingHorizontal: 24, paddingTop: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
        >
          <Reveal delay={0}>
            <StepIndicator total={3} current={2} />
          </Reveal>

        {/* Lottie + heading */}
        <Reveal delay={70}>
          <Animated.View className="items-center mt-4 mb-2" style={{ transform: [{ translateY: heroLift }] }}>
            <LottieView
              source={require('../../../assets/animations/register_location.json')}
              autoPlay loop
              style={{ width: 160, height: 160 }}
            />
            <Text className="text-2xl font-bold text-slate-900 mt-2">Your Location</Text>
            <Text className="text-slate-500 text-sm mt-1 text-center">
              We use this to route complaints to the right authority.
            </Text>
          </Animated.View>
        </Reveal>

        {/* Location info card */}
        <Reveal delay={130}>
          <View className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 flex-row items-start gap-3">
            <Ionicons name="information-circle-outline" size={18} color="#2563EB" style={{ marginTop: 1 }} />
            <Text className="text-sm text-blue-700 flex-1">
              Select your administrative divisions from Province down to GN Division. Province, District
              and DS Division are required.
            </Text>
          </View>
        </Reveal>

        <Reveal delay={190}>
        <View className="gap-5">
          {/* Province */}
          <View>
            <Text className="text-sm font-semibold text-slate-700 mb-1.5">
              Province <Text className="text-red-500">*</Text>
            </Text>
            <Select
              placeholder={isLoading ? 'Loading…' : 'Select province'}
              options={provinces}
              value={provinceId}
              onChange={(id) => {
                setProvinceId(id);
                setDistrictId('');
                setDsDivisionId('');
                setGnDivisionId('');
              }}
              searchable
            />
            {missingProvince && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
                <Text className="text-xs text-red-500">Province is required</Text>
              </View>
            )}
          </View>

          {/* District */}
          <View>
            <Text className="text-sm font-semibold text-slate-700 mb-1.5">
              District <Text className="text-red-500">*</Text>
            </Text>
            <Select
              placeholder="Select district"
              options={districts}
              value={districtId}
              onChange={(id) => {
                setDistrictId(id);
                setDistrictName(districts.find((d) => d.id === id)?.name ?? '');
                setDsDivisionId('');
                setGnDivisionId('');
              }}
              disabled={!provinceId}
              searchable
            />
            {missingDistrict && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
                <Text className="text-xs text-red-500">District is required</Text>
              </View>
            )}
          </View>

          {/* DS Division */}
          <View>
            <Text className="text-sm font-semibold text-slate-700 mb-1.5">
              DS Division <Text className="text-red-500">*</Text>
            </Text>
            <Select
              placeholder="Select DS division"
              options={dsDivisions}
              value={dsDivisionId}
              onChange={(id) => {
                setDsDivisionId(id);
                setGnDivisionId('');
              }}
              disabled={!districtId}
              searchable
            />
            {missingDs && (
              <View className="flex-row items-center gap-1 mt-1">
                <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
                <Text className="text-xs text-red-500">DS Division is required</Text>
              </View>
            )}
          </View>

          {/* GN Division (optional) */}
          <View>
            <Text className="text-sm font-semibold text-slate-700 mb-1.5">
              GN Division
              <Text className="text-slate-400 font-normal"> (optional)</Text>
            </Text>
            <Select
              placeholder="Select GN division"
              options={gnDivisions}
              value={gnDivisionId}
              onChange={setGnDivisionId}
              disabled={!dsDivisionId}
              searchable
            />
          </View>
        </View>
        </Reveal>

        {/* Buttons */}
        <Reveal delay={260}>
          <View className="flex-row gap-3 mt-2">
            <PressableScale style={{ flex: 1 }}>
              <TouchableOpacity
                onPress={() => router.back()}
                activeOpacity={0.95}
                className="h-14 rounded-2xl items-center justify-center border border-slate-200 bg-white flex-row gap-2"
              >
                <Ionicons name="arrow-back" size={18} color="#2563EB" />
                <Text className="text-blue-700 font-semibold text-base">Back</Text>
              </TouchableOpacity>
            </PressableScale>

            <PressableScale style={{ flex: 1 }}>
              <TouchableOpacity
                onPress={handleNext}
                activeOpacity={0.95}
                className="h-14 rounded-2xl items-center justify-center bg-blue-700 flex-row gap-2"
              >
                <Text className="text-white font-semibold text-base">Continue</Text>
                <Ionicons name="arrow-forward" size={18} color="white" />
              </TouchableOpacity>
            </PressableScale>
          </View>
        </Reveal>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </LinearGradient>
  );
}
