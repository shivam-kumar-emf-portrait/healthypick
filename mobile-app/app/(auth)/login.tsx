import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, Leaf } from 'lucide-react-native';
import { useSignIn, useOAuth } from '@clerk/clerk-expo';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useTheme } from '../../context/ThemeContext';

// Warm up the android browser to improve UX
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { theme, isDark } = useTheme();
  const { signIn, setActive, isLoaded } = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const router = useRouter();

  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

  const handleGoogleOAuth = useCallback(async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/(tabs)/profile', { scheme: 'myapp' }),
      });
      if (createdSessionId) {
        setActive!({ session: createdSessionId });
        router.replace('/(tabs)/profile');
      }
    } catch (err: any) {
      console.error('OAuth error', err);
      Alert.alert('Google Sign-In Failed', err.message || 'An error occurred during Google Sign-In.');
    }
  }, []);

  const handleForgotPassword = async () => {
    if (!isLoaded || !signIn) return;
    if (!email) return Alert.alert('Error', 'Please enter your email address first.');
    setLoading(true);
    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      setIsResetting(true);
      Alert.alert('Code Sent', 'Check your email for the password reset code.');
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Password Reset Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!isLoaded || !signIn) return;
    if (!resetCode || !newPassword) return Alert.alert('Error', 'Please enter the code and a new password.');
    setLoading(true);
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: resetCode,
        password: newPassword,
      });
      if (result.status === 'complete') {
        await setActive!({ session: result.createdSessionId });
        router.replace('/(tabs)/profile');
      } else {
        Alert.alert('Verification Failed', 'Invalid code or something went wrong.');
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Password Reset Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!isLoaded) return;
    if (!email || !password) return Alert.alert('Error', 'Please enter email and password');
    setLoading(true);
    try {
      const completeSignIn = await signIn.create({
        identifier: email,
        password,
      });
      if (completeSignIn.status === 'complete') {
        await setActive({ session: completeSignIn.createdSessionId });
        router.replace('/(tabs)/profile');
      } else if (completeSignIn.status === 'needs_second_factor') {
        const factor = completeSignIn.supportedSecondFactors?.find((f: any) => f.strategy === 'email_code');
        if (factor && 'emailAddressId' in factor) {
          await signIn.prepareSecondFactor({
            strategy: 'email_code',
            emailAddressId: factor.emailAddressId,
          });
          setIsVerifying2FA(true);
        } else {
          Alert.alert('Unsupported 2FA', 'Your account requires a 2FA method that is not supported by this app yet.');
        }
      } else {
        console.error('SignIn incomplete:', completeSignIn);
        Alert.alert('Sign In Incomplete', `Status is ${completeSignIn.status}. Please check your account.`);
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Login Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (!isLoaded || !signIn) return;
    if (!twoFactorCode) return Alert.alert('Error', 'Please enter the 6-digit code.');
    setLoading(true);
    try {
      const result = await signIn.attemptSecondFactor({
        strategy: 'email_code',
        code: twoFactorCode,
      });
      if (result.status === 'complete') {
        await setActive!({ session: result.createdSessionId });
        router.replace('/(tabs)/profile');
      } else {
        Alert.alert('Verification Failed', 'Invalid code or something went wrong.');
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Verification Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend2FA = async () => {
    if (!isLoaded || !signIn) return;
    setLoading(true);
    try {
      const factor = signIn.supportedSecondFactors?.find((f: any) => f.strategy === 'email_code');
      if (factor && 'emailAddressId' in factor) {
        await signIn.prepareSecondFactor({
          strategy: 'email_code',
          emailAddressId: factor.emailAddressId,
        });
        Alert.alert('Code Sent', 'A new verification code has been sent to your email.');
      }
    } catch (err: any) {
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Error', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field: string) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.surfaceGlass,
    borderWidth: 1.5,
    borderColor: focusedField === field ? theme.primary : theme.surfaceGlassBorder,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    ...(Platform.OS === 'ios' ? {
      shadowColor: focusedField === field ? theme.primary : 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: focusedField === field ? 0.4 : 0,
      shadowRadius: 10,
    } : {})
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ padding: 16 }}>
          <TouchableOpacity
            style={{ padding: 8, alignSelf: 'flex-start', backgroundColor: theme.surfaceGlass, borderRadius: 12, borderWidth: 1, borderColor: theme.surfaceGlassBorder }}
            onPress={() => {
              if (isResetting) setIsResetting(false);
              else if (isVerifying2FA) setIsVerifying2FA(false);
              else router.back();
            }}
          >
            <ArrowLeft size={22} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
          {/* Brand */}
          <View style={{ alignItems: 'center', marginBottom: 40 }}>
            <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.borderAccent, justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20 }}>
              <Leaf size={32} color={theme.primary} />
            </View>
            <Text style={{ fontSize: 30, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 }}>
              {isResetting ? 'Reset Password' : isVerifying2FA ? "Verify it's you" : 'Welcome Back'}
            </Text>
            <Text style={{ fontSize: 15, color: theme.textSecondary, marginTop: 6, textAlign: 'center', paddingHorizontal: 16 }}>
              {isResetting ? 'Enter the code sent to your email.' : isVerifying2FA ? "We've sent a verification code to your registered email." : 'Sign in to your HealthyPick account'}
            </Text>
          </View>

          {!isResetting && !isVerifying2FA ? (
            <>
              <View style={{ marginBottom: 18 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>Email Address</Text>
                <View style={inputStyle('email')}>
                  <Mail size={20} color={focusedField === 'email' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 16, color: theme.textPrimary }}
                    placeholder="you@example.com"
                    placeholderTextColor={theme.textTertiary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>Password</Text>
                <View style={inputStyle('password')}>
                  <Lock size={20} color={focusedField === 'password' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 16, color: theme.textPrimary }}
                    placeholder="••••••••"
                    placeholderTextColor={theme.textTertiary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 8 }}>
                    {showPassword ? <EyeOff size={20} color={theme.textSecondary} /> : <Eye size={20} color={theme.textSecondary} />}
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={handleForgotPassword} style={{ alignSelf: 'flex-end', marginTop: 10 }}>
                  <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 }}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 }}>Sign In</Text>}
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 24 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
                <Text style={{ marginHorizontal: 16, color: theme.textTertiary, fontWeight: '600', fontSize: 13 }}>or</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.surfaceGlass, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: theme.surfaceGlassBorder, marginBottom: 12 }}
                onPress={handleGoogleOAuth}
              >
                <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700' }}>Continue with Google</Text>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
                <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                  <Text style={{ color: theme.primary, fontSize: 14, fontWeight: '800' }}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : isVerifying2FA ? (
            <>
              <View style={{ marginBottom: 18 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>Enter 6-digit code</Text>
                <View style={inputStyle('2facode')}>
                  <Lock size={20} color={focusedField === '2facode' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 18, color: theme.textPrimary, letterSpacing: 8 }}
                    placeholder="------"
                    placeholderTextColor={theme.textTertiary}
                    value={twoFactorCode}
                    onChangeText={setTwoFactorCode}
                    keyboardType="number-pad"
                    maxLength={6}
                    onFocus={() => setFocusedField('2facode')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
                <TouchableOpacity onPress={handleResend2FA} style={{ alignSelf: 'flex-start', marginTop: 12 }}>
                  <Text style={{ color: theme.textSecondary, fontSize: 14, fontWeight: '600' }}>Resend code</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 12, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 }}
                onPress={handleVerify2FA}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Verify</Text>}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={{ marginBottom: 18 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>Verification Code</Text>
                <View style={inputStyle('code')}>
                  <Lock size={20} color={focusedField === 'code' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 16, color: theme.textPrimary }}
                    placeholder="123456"
                    placeholderTextColor={theme.textTertiary}
                    value={resetCode}
                    onChangeText={setResetCode}
                    keyboardType="number-pad"
                    onFocus={() => setFocusedField('code')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 18 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>New Password</Text>
                <View style={inputStyle('newpassword')}>
                  <Lock size={20} color={focusedField === 'newpassword' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 16, color: theme.textPrimary }}
                    placeholder="••••••••"
                    placeholderTextColor={theme.textTertiary}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showPassword}
                    onFocus={() => setFocusedField('newpassword')}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 8 }}>
                    {showPassword ? <EyeOff size={20} color={theme.textSecondary} /> : <Eye size={20} color={theme.textSecondary} />}
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: 12, color: theme.textTertiary, marginTop: 8, marginLeft: 4 }}>Password must be at least 8 characters long.</Text>
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 8, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 }}
                onPress={handleResetPassword}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Reset Password & Login</Text>}
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
