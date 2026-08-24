import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, User, Leaf } from 'lucide-react-native';
import { useSignUp, useOAuth } from '@clerk/clerk-expo';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useTheme } from '../../context/ThemeContext';

// Warm up the android browser to improve UX
WebBrowser.maybeCompleteAuthSession();

export default function RegisterScreen() {
  const { theme, isDark } = useTheme();
  const { isLoaded, signUp, setActive } = useSignUp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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

  const handleRegister = async () => {
    if (!isLoaded) return;
    if (!fullName || !email || !password) return Alert.alert('Error', 'Please enter your name, email and password');
    setLoading(true);
    try {
      await signUp.create({
        emailAddress: email,
        password,
        firstName: fullName,
      });

      // Send the OTP
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      const errMsg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || err.message || JSON.stringify(err);
      Alert.alert('Registration Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const onVerifyPress = async () => {
    if (!isLoaded) return;
    if (!code) return Alert.alert('Error', 'Please enter the verification code sent to your email.');
    setLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        router.replace('/(tabs)/profile');
      } else {
        console.error(JSON.stringify(completeSignUp, null, 2));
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
              if (pendingVerification) setPendingVerification(false);
              else router.back();
            }}
          >
            <ArrowLeft size={22} color={theme.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}>
          {/* Brand */}
          <View style={{ alignItems: 'center', marginBottom: 36 }}>
            <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.borderAccent, justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20 }}>
              <Leaf size={32} color={theme.primary} />
            </View>
            <Text style={{ fontSize: 30, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 }}>
              {pendingVerification ? 'Verify Email' : 'Create Account'}
            </Text>
            <Text style={{ fontSize: 15, color: theme.textSecondary, marginTop: 6 }}>
              {pendingVerification ? 'We sent a 6-digit code to your email.' : 'Join HealthyPick today'}
            </Text>
          </View>

          {!pendingVerification ? (
            <>
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>Full Name</Text>
                <View style={inputStyle('name')}>
                  <User size={20} color={focusedField === 'name' ? theme.primary : theme.textSecondary} style={{ marginRight: 12 }} />
                  <TextInput
                    style={{ flex: 1, height: '100%', fontSize: 16, color: theme.textPrimary }}
                    placeholder="John Doe"
                    placeholderTextColor={theme.textTertiary}
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              <View style={{ marginBottom: 16 }}>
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
                <Text style={{ fontSize: 12, color: theme.textTertiary, marginTop: 8, marginLeft: 4 }}>Password must be at least 8 characters long.</Text>
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 20, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 }}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 }}>Sign Up</Text>}
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 22 }}>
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

              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16 }}>
                <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Already have an account? </Text>
                <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
                  <Text style={{ color: theme.primary, fontSize: 14, fontWeight: '800' }}>Sign In</Text>
                </TouchableOpacity>
              </View>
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
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    onFocus={() => setFocusedField('code')}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={{ backgroundColor: theme.primary, borderRadius: 16, height: 56, justifyContent: 'center', alignItems: 'center', marginTop: 8, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 }}
                onPress={onVerifyPress}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>Verify & Login</Text>}
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
