import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useRouter } from 'expo-router';
import { FloatingOrbs, PressableScale, Reveal } from '../../../components/ui/Motion';
import { StepIndicator } from '../../../components/ui/StepIndicator';
import { sendOtp, register, getMe } from '../../../lib/api/auth';
import { useAuthStore } from '../../../lib/store/useAuthStore';
import { useRegistrationStore } from '../../../lib/store/useRegistrationStore';

const OTP_LENGTH = 6;

export default function RegisterOtpScreen() {
  const router = useRouter();
  const setToken = useAuthStore((s) => s.setToken);
  const setRefreshToken = useAuthStore((s) => s.setRefreshToken);
  const setProfile = useAuthStore((s) => s.setProfile);
  const { draft, clearDraft } = useRegistrationStore();

  const [otpValue, setOtpValue] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const hiddenInputRef = useRef<TextInput>(null);
  const hasSentRef = useRef(false);
  const heroFloat = useRef(new Animated.Value(0)).current;
  const activeDigitScale = useRef(new Animated.Value(1)).current;
  const countdownProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloat, {
          toValue: 1,
          duration: 1700,
          useNativeDriver: true,
        }),
        Animated.timing(heroFloat, {
          toValue: 0,
          duration: 1700,
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    return () => floatLoop.stop();
  }, [heroFloat]);

  useEffect(() => {
    if (otpValue.length === 0) return;

    Animated.sequence([
      Animated.spring(activeDigitScale, {
        toValue: 1.12,
        speed: 20,
        bounciness: 8,
        useNativeDriver: true,
      }),
      Animated.spring(activeDigitScale, {
        toValue: 1,
        speed: 22,
        bounciness: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activeDigitScale, otpValue]);

  useEffect(() => {
    Animated.timing(countdownProgress, {
      toValue: Math.max(countdown, 0) / 60,
      duration: 240,
      useNativeDriver: false,
    }).start();
  }, [countdown, countdownProgress]);

  const getApiErrorMessage = (err: unknown): string => {
    const responseData = (err as { response?: { data?: unknown } })?.response?.data;
    if (responseData && typeof responseData === 'object') {
      const directMessage =
        (responseData as { message?: string; error?: string }).message
        || (responseData as { message?: string; error?: string }).error;
      if (directMessage) return directMessage;

      const nestedMessage = (responseData as { data?: { message?: string } }).data?.message;
      if (nestedMessage) return nestedMessage;
    }
    return '';
  };

  useEffect(() => {
    if (!draft.mobileNumber) {
      router.replace('/(auth)/register/details');
      return;
    }

    if (!hasSentRef.current) {
      hasSentRef.current = true;
      sendOtp({ mobileNumber: draft.mobileNumber }).catch((err: unknown) => {
        const message = getApiErrorMessage(err);
        setError(message || 'Failed to send OTP. Please try again.');
      });
    }
  }, [draft.mobileNumber, router]);

  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  function handleChange(v: string) {
    const digits = v.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setOtpValue(digits);
    setError('');
  }

  async function handleResend() {
    setCanResend(false);
    setCountdown(60);
    setOtpValue('');
    setError('');
    hiddenInputRef.current?.focus();

    try {
      await sendOtp({ mobileNumber: draft.mobileNumber! });
    } catch (err: unknown) {
      const message = getApiErrorMessage(err);
      setError(message || 'Failed to resend OTP. Please try again.');
    }
  }

  async function handleSubmit() {
    if (otpValue.length < OTP_LENGTH) {
      setError('Enter all 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await register({
        username: draft.username!,
        email: draft.email!,
        password: draft.password!,
        mobileNumber: draft.mobileNumber!,
        otp: otpValue,
        fullName: draft.fullName!,
        districtName: draft.districtName,
      });

      setSuccess(true);
      await setToken(res.accessToken);
      await setRefreshToken(res.refreshToken);
      clearDraft();
      router.replace('/(app)');

      // Do not block navigation on profile fetch failures.
      getMe()
        .then((profile) => setProfile(profile))
        .catch(() => {});
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const msg = getApiErrorMessage(err);
      const lowerMsg = msg.toLowerCase();

      if (status === 409 || lowerMsg.includes('already')) {
        setError('Account already exists. Please go back and use different details.');
      } else if (lowerMsg.includes('otp') || lowerMsg.includes('code') || lowerMsg.includes('expired')) {
        setError('Invalid or expired OTP. Please request a new one.');
      } else if (msg) {
        setError(msg);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  const filled = otpValue.length;
  const heroLift = heroFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const progressWidth = countdownProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const displayMobile = draft.mobileNumber
    ? `+${draft.mobileNumber.slice(0, 2)} ${draft.mobileNumber.slice(2, 4)} ${draft.mobileNumber.slice(4, 7)} ${draft.mobileNumber.slice(7)}`
    : '';

  const isVerifyDisabled = loading || filled < OTP_LENGTH || success;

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
              <StepIndicator total={3} current={3} />
            </Reveal>

            <Reveal delay={70}>
              <Animated.View className="items-center mt-4 mb-2" style={{ transform: [{ translateY: heroLift }] }}>
                <LottieView
                  source={require('../../../assets/animations/register_otp.json')}
                  autoPlay
                  loop
                  style={{ width: 160, height: 160 }}
                />
                <Text className="text-2xl font-bold text-slate-900 mt-2">Verify Mobile</Text>
                <Text className="text-slate-500 text-sm mt-1">We sent a 6-digit code to</Text>
                <Text className="text-slate-900 font-semibold mt-0.5">{displayMobile}</Text>
              </Animated.View>
            </Reveal>

            <Reveal delay={120}>
              <View className="w-full h-1.5 bg-blue-100 rounded-full overflow-hidden mb-2">
                <Animated.View className="h-full bg-blue-600 rounded-full" style={{ width: progressWidth }} />
              </View>
            </Reveal>

            <Reveal delay={160}>
              <TouchableOpacity activeOpacity={1} onPress={() => hiddenInputRef.current?.focus()}>
                <View className="flex-row gap-2.5 justify-center">
                  {Array.from({ length: OTP_LENGTH }, (_, i) => {
                    const digit = otpValue[i] ?? '';
                    const isActive = i === filled && filled < OTP_LENGTH;

                    return (
                      <Animated.View
                        key={i}
                        className={`w-12 h-14 rounded-2xl items-center justify-center
                          ${digit
                            ? 'bg-blue-700 border-2 border-blue-700'
                            : isActive
                              ? 'bg-slate-50 border-2 border-blue-400'
                              : 'bg-slate-50 border-2 border-slate-200'
                          }
                          ${error && !digit ? 'border-red-300' : ''}`}
                        style={isActive ? { transform: [{ scale: activeDigitScale }] } : undefined}
                      >
                        <Text className={`text-xl font-bold ${digit ? 'text-white' : 'text-slate-300'}`}>
                          {digit || '-'}
                        </Text>
                      </Animated.View>
                    );
                  })}
                </View>
              </TouchableOpacity>
            </Reveal>

            <TextInput
              ref={hiddenInputRef}
              value={otpValue}
              onChangeText={handleChange}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              autoFocus
              style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
            />

            <Reveal delay={200}>
              <View className="flex-row justify-center gap-1.5">
                {Array.from({ length: OTP_LENGTH }, (_, i) => (
                  <View
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${i < filled ? 'bg-blue-700' : 'bg-slate-200'}`}
                  />
                ))}
              </View>
            </Reveal>

            {error ? (
              <Reveal delay={0}>
                <View className="flex-row items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  <Ionicons name="alert-circle" size={16} color="#ef4444" />
                  <Text className="text-sm text-red-600 flex-1">{error}</Text>
                </View>
              </Reveal>
            ) : null}

            <Reveal delay={240}>
              <View className="items-center">
                {canResend ? (
                  <TouchableOpacity onPress={handleResend} className="flex-row items-center gap-1.5">
                    <Ionicons name="refresh-outline" size={16} color="#2563EB" />
                    <Text className="text-blue-700 font-semibold text-sm">Resend Code</Text>
                  </TouchableOpacity>
                ) : (
                  <View className="flex-row items-center gap-1.5">
                    <Ionicons name="time-outline" size={15} color="#94a3b8" />
                    <Text className="text-slate-400 text-sm">
                      Resend in <Text className="font-semibold text-slate-600">{countdown}s</Text>
                    </Text>
                  </View>
                )}
              </View>
            </Reveal>

            <Reveal delay={300}>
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

                <PressableScale style={{ flex: 1 }} disabled={isVerifyDisabled}>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isVerifyDisabled}
                    activeOpacity={0.95}
                    className={`h-14 rounded-2xl items-center justify-center flex-row gap-2
                      ${isVerifyDisabled ? 'bg-blue-300' : 'bg-blue-700'}`}
                  >
                    {loading ? (
                      <>
                        <Ionicons name="sync" size={18} color="white" />
                        <Text className="text-white font-semibold text-base">Verifying...</Text>
                      </>
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={18} color="white" />
                        <Text className="text-white font-semibold text-base">Verify</Text>
                      </>
                    )}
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
