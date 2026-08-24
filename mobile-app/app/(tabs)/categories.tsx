import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, Image, StatusBar } from 'react-native';
import { api } from '../../lib/api';
import { useRouter } from 'expo-router';
import { RADIUS } from '../../constants/theme';
import { Skeleton } from '../../components/Skeleton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { LayoutGrid } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

export default function CategoriesScreen() {
  const { theme, isDark } = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api.get('/categories')
      .then(res => setCategories(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const renderCategory = ({ item }: { item: any }) => (
    <AnimatedPressable style={styles(theme).categoryCard}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles(theme).categoryImage} resizeMode="cover" />
      ) : (
        <View style={styles(theme).imagePlaceholder}>
          <LayoutGrid size={28} color={theme.primary} opacity={0.5} />
        </View>
      )}
      <View style={styles(theme).categoryInfo}>
        <Text style={styles(theme).categoryName} numberOfLines={1}>{item.name}</Text>
        {item.description && <Text style={styles(theme).categoryDesc} numberOfLines={2}>{item.description}</Text>}
      </View>
    </AnimatedPressable>
  );

  const renderSkeleton = () => (
    <View style={styles(theme).categoryCard}>
      <Skeleton width="100%" height={100} borderRadius={0} />
      <View style={styles(theme).categoryInfo}>
        <Skeleton width="80%" height={14} style={{ marginBottom: 6 }} />
        <Skeleton width="60%" height={11} />
      </View>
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
    <SafeAreaView style={styles(theme).container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      <View style={styles(theme).header}>
        <Text style={styles(theme).headerTitle}>Explore</Text>
        <Text style={styles(theme).headerSubtitle}>Browse all categories</Text>
      </View>

      {loading ? (
        <View style={styles(theme).list}>
          <View style={styles(theme).row}>
            {renderSkeleton()}
            {renderSkeleton()}
          </View>
          <View style={styles(theme).row}>
            {renderSkeleton()}
            {renderSkeleton()}
          </View>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategory}
          contentContainerStyle={[styles(theme).list, categories.length === 0 && { flex: 1 }]}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          columnWrapperStyle={styles(theme).row}
          ListEmptyComponent={renderEmptyState}
        />
      )}
    </SafeAreaView>
  );
}

const styles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: theme.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  list: {
    padding: 14,
    paddingBottom: 110,
  },
  row: {
    justifyContent: 'space-between',
  },
  categoryCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    marginBottom: 14,
    width: '48%',
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.isDark ? 0.25 : 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    minHeight: 155,
  },
  categoryImage: {
    width: '100%',
    height: 100,
    backgroundColor: theme.surfaceElevated,
  },
  imagePlaceholder: {
    width: '100%',
    height: 100,
    backgroundColor: theme.surfaceGlass,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  categoryInfo: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryDesc: {
    fontSize: 11,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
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
