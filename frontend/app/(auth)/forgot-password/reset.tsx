import { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, TextInput, TouchableOpacity, Image, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { resetPassword } from '../../../lib/api/auth';

const getErrorMessage = (error: any): string => {
  if (!error?.response) {
    return 'Network error. Please check your connection and try again.';
  }

  const status = error.response?.status;
  const data = error.response?.data;
  const message = data?.message || data?.error || error.message || '';

  if (status === 400) {
    if (message.toLowerCase().includes('password')) {
      return 'Password must be at least 6 characters.';
    }
    if (message.toLowerCase().includes('otp')) {
      return 'The OTP you provided is invalid or expired.';
    }
    return message || 'Invalid request.';
  }

  if (status === 401) {
    return 'The OTP or email is invalid. Please start over.';
  }

  if (status === 404) {
    return 'User not found. Please check your email address.';
  }

  if (status === 429) {
    return 'Too many attempts. Please wait a few minutes before trying again.';
  }

  if (status === 500) {
    return 'Something went wrong on our end. Please try again later.';
  }

  return message || 'Unable to reset password. Please try again.';
};

function PasswordField({
  value, onChangeText, placeholder, onSubmitEditing,
}: { value: string; onChangeText: (t: string) => void; placeholder: string; onSubmitEditing?: () => void }) {
  const [visible, setVisible] = useState(false);
  return (
    <View className="flex-row items-center border border-slate-200 rounded-xl bg-white px-4 gap-3 h-14">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        secureTextEntry={!visible}
        returnKeyType="done"
        onSubmitEditing={onSubmitEditing}
        className="flex-1"
        style={{ fontSize: 16, color: '#0f172a' }}
      />
      <TouchableOpacity
        onPress={() => setVisible((v) => !v)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
      >
        <Ionicons
          name={visible ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color="#94a3b8"
        />
      </TouchableOpacity>
    </View>
  );
}

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email, otp } = useLocalSearchParams<{ email: string; otp: string }>();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleResetPassword() {
    if (!newPassword.trim()) {
      setError('Please enter a new password.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await resetPassword({
        email,
        otp,
        newPassword,
      });
      // Show success and navigate back to login
      router.dismissAll();
      router.replace('/(auth)/login');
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
                <Text className="text-3xl font-bold text-slate-900 mb-2">Reset Password</Text>
                <Text className="text-slate-500 text-sm leading-5">
                  Enter your new password. Make sure it's{'\n'}at least 6 characters long.
                </Text>
              </View>

              {/* ── Form ── */}
              <View className="gap-5">
                {/* New Password */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    New Password <Text className="text-red-500">*</Text>
                  </Text>
                  <PasswordField
                    value={newPassword}
                    onChangeText={(t) => { setNewPassword(t); setError(''); }}
                    placeholder="Enter new password"
                  />
                </View>

                {/* Confirm Password */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    Confirm Password <Text className="text-red-500">*</Text>
                  </Text>
                  <PasswordField
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); setError(''); }}
                    placeholder="Confirm new password"
                    onSubmitEditing={handleResetPassword}
                  />
                </View>

                {/* Error */}
                {error ? (
                  <View className="flex-row items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <Ionicons name="alert-circle" size={18} color="#ef4444" style={{ marginTop: 2 }} />
                    <Text className="text-sm text-red-600 flex-1">{error}</Text>
                  </View>
                ) : null}

                {/* Password requirements */}
                <View className="flex-row items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                  <Ionicons name="information-circle" size={16} color="#3b82f6" style={{ marginTop: 2 }} />
                  <View className="flex-1">
                    <Text className="text-xs text-blue-700 font-semibold mb-1">Password Requirements:</Text>
                    <Text className={`text-xs ${newPassword.length >= 6 ? 'text-green-600' : 'text-blue-600'}`}>
                      • At least 6 characters {newPassword.length >= 6 && <Ionicons name="checkmark-circle" size={12} color="#16a34a" />}
                    </Text>
                    <Text className={`text-xs ${newPassword === confirmPassword && newPassword ? 'text-green-600' : 'text-blue-600'}`}>
                      • Both passwords must match {newPassword === confirmPassword && newPassword && <Ionicons name="checkmark-circle" size={12} color="#16a34a" />}
                    </Text>
                  </View>
                </View>

                {/* Reset button */}
                <TouchableOpacity
                  onPress={handleResetPassword}
                  disabled={loading || !newPassword.trim() || !confirmPassword.trim()}
                  activeOpacity={0.85}
                  className={`h-14 rounded-xl items-center justify-center bg-blue-600 mt-4 ${
                    loading || !newPassword.trim() || !confirmPassword.trim() ? 'opacity-60' : ''
                  }`}
                >
                  {loading ? (
                    <View className="flex-row items-center gap-2">
                      <Ionicons name="sync" size={18} color="white" />
                      <Text className="text-white font-semibold text-base">Resetting Password…</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-semibold text-base">Reset Password</Text>
                  )}
                </TouchableOpacity>

                {/* Security notice */}
                <View className="mt-4 pt-4 border-t border-slate-200">
                  <Text className="text-xs text-slate-500 text-center">
                    <Ionicons name="shield-checkmark" size={12} color="#64748b" /> Your password is securely encrypted. We take your security seriously.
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
