import { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, TextInput, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { sendOtp } from '../../../lib/api/auth';

const getErrorMessage = (error: any): string => {
  // Handle network errors
  if (!error?.response) {
    return 'Network error. Please check your connection and try again.';
  }

  const status = error.response?.status;
  const data = error.response?.data;
  const message = data?.message || data?.error || error.message || '';

  if (status === 400) {
    if (message.toLowerCase().includes('email')) {
      return 'Please enter a valid email address.';
    }
    if (message.toLowerCase().includes('required')) {
      return 'Email address is required.';
    }
    return message || 'Invalid email format.';
  }

  if (status === 404) {
    return 'Email address not found in our system.';
  }

  if (status === 429) {
    return 'Too many requests. Please wait a few minutes before trying again.';
  }

  if (status === 500) {
    return 'Something went wrong on our end. Please try again later.';
  }

  return message || 'Unable to process your request. Please try again.';
};

export default function ForgotPasswordEmailScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRequestOtp() {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address (e.g., john@mail.com).');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await sendOtp({ email: email.trim() });
      // Navigate to OTP screen, passing email as parameter
      router.push({
        pathname: '/(auth)/forgot-password/otp',
        params: { email: email.trim() },
      });
    } catch (err: any) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
    } finally {
      setLoading(false);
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
                <Text className="text-3xl font-bold text-slate-900 mb-2">Forgot Password?</Text>
                <Text className="text-slate-500 text-sm leading-5">
                  Enter your email address and we'll send you{'\n'}an OTP to reset your password.
                </Text>
              </View>

              {/* ── Form ── */}
              <View className="gap-5">
                {/* Email */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    Email Address <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="flex-row items-center border border-slate-200 rounded-xl bg-white px-4 gap-3 h-14">
                    <TextInput
                      value={email}
                      onChangeText={(t) => { setEmail(t); setError(''); }}
                      placeholder="eg. john@mail.com"
                      placeholderTextColor="#94a3b8"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoComplete="email"
                      returnKeyType="done"
                      editable={!loading}
                      onSubmitEditing={handleRequestOtp}
                      className="flex-1"
                      style={{ fontSize: 16, color: '#0f172a' }}
                    />
                    <Ionicons name="mail-outline" size={20} color="#94a3b8" />
                  </View>
                </View>

                {/* Success message */}
                {!error && email.trim() ? (
                  <View className="flex-row items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                    <Ionicons name="checkmark-circle" size={18} color="#16a34a" style={{ marginTop: 2 }} />
                    <Text className="text-sm text-green-600 flex-1">
                      We're ready to send you an OTP. Click "Send OTP" to proceed.
                    </Text>
                  </View>
                ) : null}

                {/* Error */}
                {error ? (
                  <View className="flex-row items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <Ionicons name="alert-circle" size={18} color="#ef4444" style={{ marginTop: 2 }} />
                    <Text className="text-sm text-red-600 flex-1">{error}</Text>
                  </View>
                ) : null}

                {/* Submit button */}
                <TouchableOpacity
                  onPress={handleRequestOtp}
                  disabled={loading || !email.trim()}
                  activeOpacity={0.85}
                  className={`h-14 rounded-xl items-center justify-center bg-blue-600 mt-4 ${
                    loading || !email.trim() ? 'opacity-60' : ''
                  }`}
                >
                  {loading ? (
                    <View className="flex-row items-center gap-2">
                      <Ionicons name="sync" size={18} color="white" />
                      <Text className="text-white font-semibold text-base">Sending OTP…</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-semibold text-base">Send OTP</Text>
                  )}
                </TouchableOpacity>

                {/* Help text */}
                <View className="mt-4 pt-4 border-t border-slate-200">
                  <Text className="text-xs text-slate-500 text-center mb-2">
                    We'll send a verification code to your email
                  </Text>
                  <Text className="text-xs text-slate-500 text-center">
                    Make sure you enter the email address associated with your account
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
