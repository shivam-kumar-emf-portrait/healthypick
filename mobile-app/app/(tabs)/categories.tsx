import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, StatusBar, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../lib/api';
import { useRouter } from 'expo-router';
import { RADIUS } from '../../constants/theme';
import { Skeleton } from '../../components/Skeleton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { LayoutGrid, ArrowRight } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useRefreshStore } from '../../store/refreshStore';

export default function CategoriesScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { lastCategoryUpdate } = useRefreshStore();

  useEffect(() => {
    api.get('/categories')
      .then(res => setCategories(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [lastCategoryUpdate]);

  const renderCategory = ({ item, index }: { item: any, index: number }) => {
    return (
      <AnimatedPressable 
        style={styles(theme).categoryCard}
        onPress={() => router.push(`/category/${item.id}` as any)}
      >
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.surfaceGlass }]} />
        )}
        <LinearGradient
          colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.85)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          locations={[0, 0.4, 0.6, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles(theme).cardContent}>
          <View style={styles(theme).textContainer}>
            <Text style={styles(theme).featuredText}>
              EXPLORE SECTION
            </Text>
            <Text style={styles(theme).categoryName}>
              {item.name}
            </Text>
            <Text style={styles(theme).subtitle}>
              {item.description || 'Discover fresh products'}
            </Text>
          </View>
          
          <View style={styles(theme).iconWrapper}>
            <ArrowRight size={24} color="#000" />
          </View>
        </View>
      </AnimatedPressable>
    );
  };

  const renderSkeleton = () => (
    <View style={[styles(theme).categoryCard, { backgroundColor: theme.surfaceElevated }]}>
      <Skeleton width="100%" height="100%" />
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles(theme).emptyContainer}>
      <View style={{ width: 80, height: 80, borderRadius: 24, backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border, justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
        <LayoutGrid size={36} color={theme.textSecondary} />
      </View>
      <Text style={styles(theme).emptyTitle}>No Categories Yet</Text>
      <Text style={styles(theme).emptySubtitle}>Categories will appear here once they are added by the admin.</Text>
    </View>
  );

  return (
    <View style={[styles(theme).container, { paddingTop: insets.top }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <View style={styles(theme).header}>
        <Text style={styles(theme).headerTitle}>Categories</Text>
        <Text style={styles(theme).headerSubtitle}>{categories.length} SECTIONS AVAILABLE</Text>
      </View>

      {loading ? (
        <View style={styles(theme).list}>
          {renderSkeleton()}
          {renderSkeleton()}
          {renderSkeleton()}
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategory}
          contentContainerStyle={[styles(theme).list, categories.length === 0 && { flex: 1 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
        />
      )}
    </View>
  );
}

const styles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: theme.background,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.textPrimary,
    letterSpacing: -1,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: theme.primary,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    gap: 16,
  },
  categoryCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    height: 160,
    backgroundColor: theme.surfaceElevated,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  textContainer: {
    flex: 1,
    paddingRight: 16,
    justifyContent: 'center',
  },
  featuredText: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
