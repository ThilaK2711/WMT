import { useState } from 'react';
import {
  View, Text, ScrollView, KeyboardAvoidingView,
  Platform, Pressable, TextInput, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { login, getMe } from '../../lib/api/auth';
import { useAuthStore } from '../../lib/store/useAuthStore';

/* ─── Password field ──────────────────────────────────────── */
function PasswordField({
  value, onChangeText, onSubmitEditing,
}: { value: string; onChangeText: (t: string) => void; onSubmitEditing?: () => void }) {
  const [visible, setVisible] = useState(false);
  return (
    <View className="flex-row items-center border border-slate-200 rounded-xl bg-white px-4 gap-3 h-14">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Enter your password"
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

/* ─── Screen ──────────────────────────────────────────────── */
export default function LoginScreen() {
  const router = useRouter();
  const setToken = useAuthStore((s) => s.setToken);
  const setProfile = useAuthStore((s) => s.setProfile);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setRefreshToken = useAuthStore((s) => s.setRefreshToken);

  async function handleLogin() {
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your credentials.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await login({ identifier: identifier.trim(), password });
      await setToken(res.accessToken);
      await setRefreshToken(res.refreshToken);
      const profile = await getMe();
      await setProfile(profile);
      router.replace('/(app)');
    } catch {
      setError('Invalid credentials. Please try again.');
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
            showsVerticalScrollIndicator={true}
          >
            <View className="px-0 py-0">

              {/* ── Brand row ── */}
              <View className="flex-row items-center gap-3 mb-10">
                <Image
                  source={require('../../assets/ios-light.png')}
                  style={{ width: 44, height: 44, borderRadius: 10 }}
                  resizeMode="contain"
                />
                <Text className="text-slate-900 text-lg font-bold">GovConnect</Text>
              </View>

              {/* ── Heading ── */}
              <View className="mb-8">
                <Text className="text-3xl font-bold text-slate-900 mb-2">Welcome Back!</Text>
                <Text className="text-slate-500 text-sm leading-5">
                  Please enter your credentials to access{'\n'}GovConnect citizen services.
                </Text>
              </View>

              {/* ── Form ── */}
              <View className="gap-5">

                {/* Username / Email */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    Username or Email <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="flex-row items-center border border-slate-200 rounded-xl bg-white px-4 gap-3 h-14">
                    <TextInput
                      value={identifier}
                      onChangeText={(t) => { setIdentifier(t); setError(''); }}
                      placeholder="eg. john@mail.com"
                      placeholderTextColor="#94a3b8"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      autoComplete="email"
                      returnKeyType="next"
                      className="flex-1"
                      style={{ fontSize: 16, color: '#0f172a' }}
                    />
                  </View>
                </View>

                {/* Password */}
                <View className="gap-1.5">
                  <Text className="text-sm font-semibold text-slate-700">
                    Password <Text className="text-red-500">*</Text>
                  </Text>
                  <PasswordField
                    value={password}
                    onChangeText={(t) => { setPassword(t); setError(''); }}
                    onSubmitEditing={handleLogin}
                  />
                  <Pressable
                    onPress={() => router.push('/(auth)/forgot-password/email')}
                    className="self-end mt-0.5"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text className="text-sm text-blue-600 font-medium">Forgot Password?</Text>
                  </Pressable>
                </View>

                {/* Error */}
                {error ? (
                  <View className="flex-row items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <Ionicons name="alert-circle" size={16} color="#ef4444" />
                    <Text className="text-sm text-red-600 flex-1">{error}</Text>
                  </View>
                ) : null}

                {/* Login button */}
                <TouchableOpacity
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`h-14 rounded-xl items-center justify-center bg-blue-600 mt-4 ${loading ? 'opacity-60' : ''}`}
                >
                  {loading ? (
                    <View className="flex-row items-center gap-2">
                      <Ionicons name="sync" size={18} color="white" />
                      <Text className="text-white font-semibold text-base">Signing in…</Text>
                    </View>
                  ) : (
                    <Text className="text-white font-semibold text-base">Login</Text>
                  )}
                </TouchableOpacity>

                {/* Divider */}
                <View className="flex-row items-center my-4">
                  <View className="flex-1 h-[1px] bg-slate-200" />
                  <Text className="mx-4 text-slate-400 text-xs font-medium">OR</Text>
                  <View className="flex-1 h-[1px] bg-slate-200" />
                </View>

                {/* Register button */}
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/register/details')}
                  activeOpacity={0.7}
                  className="h-14 rounded-xl items-center justify-center border border-blue-600 border-dashed"
                >
                  <Text className="text-blue-600 font-semibold text-base">Create New Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
