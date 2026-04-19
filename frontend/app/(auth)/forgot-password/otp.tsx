import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, TextInput, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { sendOtp } from '../../../lib/api/auth';

const getErrorMessage = (error: any): string => {
  if (!error?.response) {
    return 'Network error. Please check your connection and try again.';
  }

  const status = error.response?.status;
  const data = error.response?.data;
  const message = data?.message || data?.error || error.message || '';

  if (status === 400) {
    if (message.toLowerCase().includes('otp')) {
      return 'The OTP you entered is invalid or expired.';
    }
    return message || 'Invalid OTP format.';
  }

  if (status === 429) {
    return 'Too many requests. Please wait a few minutes before trying again.';
  }

  if (status === 500) {
    return 'Something went wrong on our end. Please try again later.';
  }

  return message || 'Unable to process your request. Please try again.';
};

export default function ForgotPasswordOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  async function handleVerifyOtp() {
    if (!otp.trim() || otp.length < 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // Navigate to reset password screen
      router.push({
        pathname: '/(auth)/forgot-password/reset',
        params: { email, otp: otp.trim() },
      });
    } catch (err: any) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!email) return;
    setResendLoading(true);
    setError('');
    try {
      await sendOtp({ email });
      setResendTimer(60);
      setOtp('');
    } catch (err: any) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <LinearGradient
      colors={['#e0f2fe', '#f0f9ff', '#ffffff']}
      locations={[0, 0.45, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior="padding"
          className="flex-1"
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 100, paddingHorizontal: 24, paddingVertical: 40 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="px-0 py-0">
              {/* ── Back button ── */}
              <TouchableOpacity
                onPress={() => router.back()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                className="mb-8"
              >
                <Ionicons name="chevron-back" size={28} color="#0f172a" />
              </TouchableOpacity>

              {/* ── Brand row ── */}
              <View className="flex-row items-center gap-3 mb-10">
                <Image
                  source={require('../../../assets/ios-light.png')}
                  style={{ width: 44, height: 44, borderRadius: 10 }}
                  resizeMode="contain"
                />
                <Text className="text-slate-900 text-lg font-bold">GovConnect</Text>
              </View>

              {/* ── Heading ── */}
              <View className="mb-8">
                <Text className="text-3xl font-bold text-slate-900 mb-2">Check Your Email</Text>
                <Text className="text-slate-500 text-sm leading-5">
                  We've sent a 6-digit OTP to{'\n'}
                  <Text className="font-semibold text-slate-700">{email}</Text>
                </Text>
              </View>

              {/* ── Form ── */}
              <View className="gap-5">
                {/* OTP */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    Enter OTP <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="flex-row items-center border border-slate-200 rounded-xl bg-white px-4 gap-3 h-14">
                    <TextInput
                      value={otp}
                      onChangeText={(t) => {
                        if (/^\d*$/.test(t) && t.length <= 6) {
                          setOtp(t);
                          setError('');
                        }
                      }}
                      placeholder="000000"
                      placeholderTextColor="#94a3b8"
                      keyboardType="numeric"
                      returnKeyType="done"
                      onSubmitEditing={handleVerifyOtp}
                      maxLength={6}
                      editable={!loading}
                      className="flex-1 tracking-widest"
                      style={{ fontSize: 20, color: '#0f172a', letterSpacing: 8 }}
                    />
                    <Ionicons name="key-outline" size={20} color="#94a3b8" />
                  </View>
                </View>

                {/* Error */}
                {error ? (
                  <View className="flex-row items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <Ionicons name="alert-circle" size={18} color="#ef4444" style={{ marginTop: 2 }} />
                    <Text className="text-sm text-red-600 flex-1">{error}</Text>
                  </View>
                ) : null}

                {/* Verify button */}
                <TouchableOpacity
                  onPress={handleVerifyOtp}
                  disabled={loading || otp.length < 6}
                  activeOpacity={0.85}
                  className={`h-14 rounded-xl items-center justify-center bg-blue-600 mt-4 ${
                    loading || otp.length < 6 ? 'opacity-60' : ''
                  }`}
                >
                  {loading ? (
                    <View className="flex-row items-center gap-2">
                      <Ionicons name="sync" size={18} color="white" />
                      <Text className="text-white font-semibold text-base">Verifying…</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-semibold text-base">Verify OTP</Text>
                  )}
                </TouchableOpacity>

                {/* Resend OTP */}
                <View className="flex-row items-center justify-center gap-2 mt-2">
                  <Text className="text-slate-500 text-sm">Didn't receive OTP?</Text>
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={resendLoading || resendTimer > 0}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text className={`text-sm font-semibold ${
                      resendTimer > 0 || resendLoading ? 'text-slate-400' : 'text-blue-600'
                    }`}
                    >
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Help text */}
                <View className="mt-4 pt-4 border-t border-slate-200">
                  <Text className="text-xs text-slate-500 text-center">
                    Check your email for the verification code. It may take a few seconds to arrive.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
