import { View, Text, ScrollView, StatusBar, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { LayoutList, Package, ArrowLeft } from 'lucide-react-native';
import { RADIUS } from '../../constants/theme';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { useTheme } from '../../context/ThemeContext';

export default function AdminDashboard() {
  const { theme, isDark } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      <View style={{ paddingHorizontal: 20, paddingVertical: 16, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Text style={{ fontSize: 26, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.5 }}>Admin Dashboard</Text>
        <Text style={{ fontSize: 13, color: theme.textSecondary, marginTop: 4 }}>Manage your store content.</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={{ gap: 14 }}>
          <AnimatedPressable
            style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.25 : 0.06, shadowRadius: 8, elevation: 3 }}
            onPress={() => router.push('/(admin)/categories')}
          >
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: theme.primaryGlow, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
              <LayoutList size={28} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>Manage Categories</Text>
              <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 18 }}>Add, edit, or remove product categories</Text>
            </View>
          </AnimatedPressable>

          <AnimatedPressable
            style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.25 : 0.06, shadowRadius: 8, elevation: 3 }}
            onPress={() => router.push('/(admin)/products')}
          >
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: 'rgba(99,102,241,0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
              <Package size={28} color="#818cf8" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>Manage Products</Text>
              <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 18 }}>Update product details, descriptions, and images</Text>
            </View>
          </AnimatedPressable>

          <AnimatedPressable
            style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.25 : 0.06, shadowRadius: 8, elevation: 3 }}
            onPress={() => router.push('/(admin)/advertisements' as any)}
          >
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.md, backgroundColor: 'rgba(236,72,153,0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
              <LayoutList size={28} color="#f472b6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>Manage Advertisements</Text>
              <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 18 }}>Create and manage dynamic featured cards</Text>
            </View>
          </AnimatedPressable>
        </View>

        <AnimatedPressable
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, marginTop: 28, backgroundColor: theme.surfaceGlass, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: theme.border }}
          onPress={() => router.replace('/(tabs)/profile')}
        >
          <ArrowLeft size={18} color={theme.textSecondary} />
          <Text style={{ marginLeft: 8, fontSize: 15, fontWeight: '600', color: theme.textSecondary }}>Back to Profile</Text>
        </AnimatedPressable>
      </ScrollView>
    </SafeAreaView>
  );
}
