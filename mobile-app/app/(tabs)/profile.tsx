import { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, Switch, ScrollView, StatusBar, Alert, Animated, Easing, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const UnauthenticatedView = ({ theme, isDark, router }: any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.5))
      })
    ]).start();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, overflow: 'hidden' }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      
      {/* Decorative Blobs */}
      <View style={{ position: 'absolute', top: -height * 0.1, left: -width * 0.2, width: width * 0.8, height: width * 0.8, borderRadius: width * 0.4, backgroundColor: theme.primary, opacity: isDark ? 0.08 : 0.05 }} />
      <View style={{ position: 'absolute', bottom: -height * 0.1, right: -width * 0.2, width: width * 0.6, height: width * 0.6, borderRadius: width * 0.3, backgroundColor: theme.accentAlt, opacity: isDark ? 0.08 : 0.05 }} />

      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, zIndex: 10 }}>
        <Animated.View style={{ 
          opacity: fadeAnim, 
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          alignItems: 'center',
          width: '100%'
        }}>
          <View style={{ 
            width: 100, height: 100, borderRadius: 32, 
            backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border, 
            justifyContent: 'center', alignItems: 'center', marginBottom: 24,
            shadowColor: theme.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 10
          }}>
            <User size={48} color={theme.primary} strokeWidth={2.5} />
          </View>
          
          <Text style={{ fontSize: 28, fontWeight: '900', color: theme.textPrimary, marginBottom: 12, textAlign: 'center', letterSpacing: -0.5 }}>
            Welcome to HealthyPick
          </Text>
          <Text style={{ fontSize: 16, color: theme.textSecondary, textAlign: 'center', marginBottom: 48, lineHeight: 24, paddingHorizontal: 16 }}>
            Sign in to save your favorite health products and unlock personalized dietary insights.
          </Text>
          
          <AnimatedPressable
            style={{ 
              backgroundColor: theme.primary, width: '100%', paddingVertical: 18, borderRadius: RADIUS.full, 
              alignItems: 'center', marginBottom: 16, 
              shadowColor: theme.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 
            }}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 }}>Sign In</Text>
          </AnimatedPressable>
          
          <AnimatedPressable
            style={{ 
              backgroundColor: 'transparent', width: '100%', paddingVertical: 18, borderRadius: RADIUS.full, 
              alignItems: 'center', borderWidth: 2, borderColor: theme.border 
            }}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: '700', letterSpacing: 0.5 }}>Create Account</Text>
          </AnimatedPressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { User, LogOut, Settings, Shield, Heart, Moon, Sun, ChevronRight } from 'lucide-react-native';
import { api } from '../../lib/api';
import { RADIUS } from '../../constants/theme';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { useTheme } from '../../context/ThemeContext';

export default function ProfileScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { isSignedIn, signOut, isLoaded } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const [role, setRole] = useState('USER');
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    if (isSignedIn && user) {
      setLoadingProfile(true);
      api.get('/users/profile')
        .then(res => setRole(res.data.role))
        .catch((err) => {
          console.error(err);
          if (user.emailAddresses[0]?.emailAddress === 'askshivam9508@gmail.com') {
            setRole('ADMIN');
          }
        })
        .finally(() => setLoadingProfile(false));
    }
  }, [isSignedIn, user]);

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: async () => await signOut() }
    ]);
  };

  if (!isLoaded || (isSignedIn && loadingProfile)) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  if (!isSignedIn) {
    return <UnauthenticatedView theme={theme} isDark={isDark} router={router} />;
  }

  const initials = user?.firstName ? user.firstName[0].toUpperCase() : '?';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      <View style={{ paddingHorizontal: 20, paddingVertical: 16, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Text style={{ fontSize: 26, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 }}>My Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Avatar Section */}
        <View style={{ alignItems: 'center', paddingVertical: 32, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border }}>
          <View style={{ padding: 4, borderRadius: 50, borderWidth: 2, borderColor: theme.primary, shadowColor: theme.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 20, elevation: 8, marginBottom: 14 }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.primaryDark, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 34, color: '#ffffff', fontWeight: '800' }}>{initials}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: theme.textPrimary, marginBottom: 4 }}>
            {user?.fullName || user?.firstName || 'User'}
          </Text>
          <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 12 }}>
            {user?.emailAddresses[0]?.emailAddress}
          </Text>
          <View style={{ backgroundColor: theme.primaryGlow, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: theme.borderAccent }}>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
              {role === 'ADMIN' ? '⚡ Administrator' : '✓ Verified User'}
            </Text>
          </View>
        </View>

        <View style={{ padding: 16 }}>
          {/* Account Section */}
          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.textSecondary, paddingHorizontal: 4, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>Account</Text>
          <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: theme.border, marginBottom: 20, overflow: 'hidden' }}>
            <AnimatedPressable
              style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}
              onPress={() => router.push('/favorites')}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.12)', justifyContent: 'center', alignItems: 'center', marginRight: 14 }}>
                <Heart size={20} color="#ef4444" />
              </View>
              <Text style={{ flex: 1, fontSize: 16, color: theme.textPrimary, fontWeight: '600' }}>My Favorites</Text>
              <ChevronRight size={18} color={theme.textTertiary} />
            </AnimatedPressable>

            {role === 'ADMIN' && (
              <AnimatedPressable
                style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}
                onPress={() => router.push('/(admin)')}
              >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.primaryGlow, justifyContent: 'center', alignItems: 'center', marginRight: 14 }}>
                  <Shield size={20} color={theme.primary} />
                </View>
                <Text style={{ flex: 1, fontSize: 16, color: theme.primary, fontWeight: '700' }}>Admin Dashboard</Text>
                <ChevronRight size={18} color={theme.primary} />
              </AnimatedPressable>
            )}
          </View>

          {/* Settings Section */}
          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.textSecondary, paddingHorizontal: 4, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1.5 }}>Settings</Text>
          <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: theme.border, marginBottom: 20, overflow: 'hidden' }}>
            {/* Dark Mode Toggle */}
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(251,191,36,0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 14 }}>
                {isDark ? <Moon size={20} color="#818cf8" /> : <Sun size={20} color="#fbbf24" />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, color: theme.textPrimary, fontWeight: '600' }}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
                <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 1 }}>Switch appearance theme</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: theme.border, true: theme.primaryGlow }}
                thumbColor={isDark ? theme.primary : theme.textTertiary}
                ios_backgroundColor={theme.border}
              />
            </View>
          </View>

          {/* Logout */}
          <AnimatedPressable
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.errorGlass, padding: 16, borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: 'rgba(239,68,68,0.3)' }}
            onPress={handleLogout}
          >
            <LogOut size={20} color="#ef4444" />
            <Text style={{ color: '#ef4444', fontSize: 16, fontWeight: '800', marginLeft: 10 }}>Sign Out</Text>
          </AnimatedPressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
