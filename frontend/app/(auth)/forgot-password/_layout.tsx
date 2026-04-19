import { Stack } from 'expo-router';

export default function ForgotPasswordLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="email" options={{ title: 'Forgot Password' }} />
      <Stack.Screen name="otp" options={{ title: 'Verify OTP' }} />
      <Stack.Screen name="reset" options={{ title: 'Reset Password' }} />
    </Stack>
  );
}
