import { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView, Platform,
  TextInput, TouchableOpacity, ActivityIndicator, Image, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useRouter } from 'expo-router';
import { StepIndicator } from '../../../components/ui/StepIndicator';
import { FloatingOrbs, PressableScale, Reveal } from '../../../components/ui/Motion';
import { useRegistrationStore } from '../../../lib/store/useRegistrationStore';
import { checkAvailability } from '../../../lib/api/auth';

/* ─── Types ─────────────────────────────────────────────── */
type AvailStatus = 'idle' | 'checking' | 'available' | 'taken' | 'error';

/* ─── Helpers ────────────────────────────────────────────── */
function AvailIcon({ status }: { status: AvailStatus }) {
  if (status === 'checking') return <ActivityIndicator size="small" color="#3b82f6" />;
  if (status === 'available') return <Ionicons name="checkmark-circle" size={20} color="#22c55e" />;
  if (status === 'taken') return <Ionicons name="close-circle" size={20} color="#ef4444" />;
  return null;
}

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text className="text-sm font-semibold text-slate-700 mb-1.5">
      {label}{required && <Text className="text-red-500"> *</Text>}
    </Text>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <View className="flex-row items-center gap-1 mt-1">
      <Ionicons name="alert-circle-outline" size={13} color="#ef4444" />
      <Text className="text-xs text-red-500">{msg}</Text>
    </View>
  );
}

function passwordStrength(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 1, label: 'Weak', color: 'bg-red-400' };
  if (score === 2) return { level: 2, label: 'Fair', color: 'bg-orange-400' };
  if (score === 3) return { level: 3, label: 'Good', color: 'bg-yellow-400' };
  return { level: 4, label: 'Strong', color: 'bg-green-500' };
}

/* ─── Screen ─────────────────────────────────────────────── */
export default function RegisterDetailsScreen() {
  const router = useRouter();
  const { draft, setDraft } = useRegistrationStore();

  const [fullName, setFullName] = useState(draft.fullName ?? '');
  const [username, setUsername] = useState(draft.username ?? '');
  const [email, setEmail] = useState(draft.email ?? '');
  const [password, setPassword] = useState(draft.password ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState(draft.mobileNumber ? draft.mobileNumber.slice(2) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [emailStatus, setEmailStatus] = useState<AvailStatus>('idle');
  const emailTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloat, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(heroFloat, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    return () => floatLoop.stop();
  }, [heroFloat]);

  const checkField = useCallback(
    (field: 'email', value: string,
      setStatus: (s: AvailStatus) => void,
      timerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (!value.trim()) { setStatus('idle'); return; }
      setStatus('checking');
      timerRef.current = setTimeout(async () => {
        try {
          const { available } = await checkAvailability(field, value.trim());
          setStatus(available ? 'available' : 'taken');
        } catch { setStatus('error'); }
      }, 600);
    }, [],
  );

  function handleEmailChange(v: string) {
    setEmail(v); setErrors((e) => ({ ...e, email: '' }));
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) checkField('email', v, setEmailStatus, emailTimer);
    else setEmailStatus('idle');
  }

  function handleMobileChange(v: string) {
    const digits = v.replace(/\D/g, '').slice(0, 9);
    setMobile(digits); setErrors((e) => ({ ...e, mobile: '' }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!fullName.trim()) e.fullName = 'Full name is required';
    if (!username.trim()) e.username = 'Username is required';
    else if (username.trim().length < 3) e.username = 'At least 3 characters';
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    else if (emailStatus === 'taken') e.email = 'Email already registered';
    
    if (password.length < 6) e.password = 'At least 6 characters';
    if (!/^7[0-9]{8}$/.test(mobile)) e.mobile = 'Enter a valid number (7X XXX XXXX)';
    
    return e;
  }

  function handleNext() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setDraft({
      fullName: fullName.trim(), username: username.trim(),
      email: email.trim().toLowerCase(), password,
      mobileNumber: `94${mobile}`,
    });
    router.push('/(auth)/register/location');
  }

  const strength = passwordStrength(password);
  const row = 'flex-row items-center border rounded-2xl bg-slate-50 px-4 h-14 gap-3';
  const heroLift = heroFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });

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
        behavior="padding"
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 150 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
        >
          <View className="px-6 pt-5">
          <Reveal delay={0}>
            <StepIndicator total={3} current={1} />
          </Reveal>

          {/* Heading section with image */}
          <Reveal delay={80}>
            <Animated.View className="items-center mt-4 mb-2" style={{ transform: [{ translateY: heroLift }] }}>
              <Image
                source={require('../../../assets/images/registration_hero.png')}
                style={{ width: 180, height: 140 }}
                resizeMode="contain"
              />
              <Text className="text-2xl font-bold text-slate-900 mt-2">Personal Details</Text>
              <Text className="text-slate-500 text-sm mt-1 text-center">
                Tell us a bit about yourself to get started.
              </Text>
            </Animated.View>
          </Reveal>

          <Reveal delay={150}>
          <View className="gap-4 mt-4">
            {/* Full Name */}
            <View>
              <FieldLabel label="Full Name" required />
              <View className={`${row} ${errors.fullName ? 'border-red-400' : 'border-slate-200'}`}>
                <Ionicons name="person-outline" size={18} color="#94a3b8" />
                <TextInput value={fullName} onChangeText={(v) => { setFullName(v); setErrors((e) => ({ ...e, fullName: '' })); }}
                  placeholder="Your full name" placeholderTextColor="#94a3b8"
                  autoCapitalize="words" returnKeyType="next"
                  className="flex-1"
                  android_includeFontPadding={false}
                  style={{ fontSize: 16, color: '#0f172a' }} />
              </View>
              <FieldError msg={errors.fullName} />
            </View>

            {/* Username */}
            <View>
              <FieldLabel label="Username" required />
              <View className={`${row} ${errors.username ? 'border-red-400' : 'border-slate-200'}`}>
                <Ionicons name="at-outline" size={18} color="#94a3b8" />
                <TextInput value={username} onChangeText={(v) => { setUsername(v); setErrors((e) => ({ ...e, username: '' })); }}
                  placeholder="Choose a username" placeholderTextColor="#94a3b8"
                  autoCapitalize="none" autoCorrect={false} returnKeyType="next"
                  className="flex-1"
                  android_includeFontPadding={false}
                  style={{ fontSize: 16, color: '#0f172a' }} />
              </View>
              <FieldError msg={errors.username} />
            </View>

            {/* Email */}
            <View>
              <FieldLabel label="Email Address" required />
              <View className={`${row} ${errors.email ? 'border-red-400' : emailStatus === 'available' ? 'border-green-400' : emailStatus === 'taken' ? 'border-red-400' : 'border-slate-200'}`}>
                <Ionicons name="mail-outline" size={18} color="#94a3b8" />
                <TextInput value={email} onChangeText={handleEmailChange}
                  placeholder="your@email.com" placeholderTextColor="#94a3b8"
                  autoCapitalize="none" keyboardType="email-address" autoComplete="email" returnKeyType="next"
                  className="flex-1"
                  android_includeFontPadding={false}
                  style={{ fontSize: 16, color: '#0f172a' }} />
                <AvailIcon status={emailStatus} />
              </View>
              {emailStatus === 'available' && !errors.email
                ? <Text className="text-xs text-green-600 mt-1">Email is available</Text>
                : <FieldError msg={errors.email || (emailStatus === 'taken' ? 'Email already registered' : undefined)} />}
            </View>

            {/* Password */}
            <View>
              <FieldLabel label="Password" required />
              <View className={`${row} ${errors.password ? 'border-red-400' : 'border-slate-200'}`}>
                <Ionicons name="lock-closed-outline" size={18} color="#94a3b8" />
                <TextInput value={password} onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: '' })); }}
                  placeholder="At least 6 characters" placeholderTextColor="#94a3b8"
                  secureTextEntry={!showPassword} returnKeyType="next"
                  className="flex-1"
                  android_includeFontPadding={false}
                  style={{ fontSize: 16, color: '#0f172a' }} />
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94a3b8" />
                </TouchableOpacity>
              </View>
              {password.length > 0 && (
                <View className="mt-2 gap-1">
                  <View className="flex-row gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <View key={i} className={`flex-1 h-1 rounded-full ${i <= strength.level ? strength.color : 'bg-slate-200'}`} />
                    ))}
                  </View>
                  <Text className={`text-xs font-medium ${strength.level <= 1 ? 'text-red-500' : strength.level === 2 ? 'text-orange-500' : strength.level === 3 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {strength.label}
                  </Text>
                </View>
              )}
              <FieldError msg={errors.password} />
            </View>

            {/* Mobile */}
            <View>
              <FieldLabel label="Mobile Number" required />
              <View className="flex-row gap-2">
                <View className="border border-slate-200 rounded-2xl px-4 h-14 bg-slate-100 items-center justify-center">
                  <Text className="text-base text-slate-700 font-medium">🇱🇰 +94</Text>
                </View>
                <View className={`flex-1 ${row} ${errors.mobile ? 'border-red-400' : 'border-slate-200'}`}>
                  <TextInput value={mobile} onChangeText={handleMobileChange}
                    placeholder="7X XXX XXXX" placeholderTextColor="#94a3b8"
                    keyboardType="phone-pad" maxLength={9} returnKeyType="done"
                    className="flex-1"
                  android_includeFontPadding={false}
                  style={{ fontSize: 16, color: '#0f172a' }} />
                </View>
              </View>
              <FieldError msg={errors.mobile} />
            </View>
          </View>
          </Reveal>

          {/* Continue */}
          <Reveal delay={230}>
            <PressableScale>
              <TouchableOpacity onPress={handleNext} activeOpacity={0.95}
                className="h-14 rounded-2xl items-center justify-center bg-blue-700 mt-6 flex-row gap-2">
                <Text className="text-white font-semibold text-base">Continue</Text>
                <Ionicons name="arrow-forward" size={18} color="white" />
              </TouchableOpacity>
            </PressableScale>
          </Reveal>

          <Reveal delay={300}>
            <View className="flex-row justify-center gap-1 mt-4">
              <Text className="text-slate-500 text-sm">Already have an account?</Text>
              <Text className="text-blue-700 font-semibold text-sm" onPress={() => router.replace('/(auth)/login')}>
                Sign In
              </Text>
            </View>
          </Reveal>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </LinearGradient>
  );
}
