import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, SafeAreaView, TextInput, LayoutAnimation, UIManager, Platform, ScrollView, StatusBar } from 'react-native';
import { api } from '../../lib/api';
import { useRouter } from 'expo-router';
import { Search, SlidersHorizontal, X, ArrowUp, ArrowDown, Mic, Leaf } from 'lucide-react-native';
import { FavoriteButton } from '../../components/FavoriteButton';
import { RADIUS } from '../../constants/theme';
import { Skeleton } from '../../components/Skeleton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { useTheme } from '../../context/ThemeContext';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function HomeScreen() {
  const { theme, isDark } = useTheme();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const router = useRouter();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, [debouncedQuery, sortBy, sortOrder]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Fetch categories on first load
      if (categories.length === 0) {
        api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
      }
      const params = new URLSearchParams();
      if (debouncedQuery) params.append('q', debouncedQuery);
      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('order', sortOrder);

      const res = await api.get(`/products?${params.toString()}`);
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFilters = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowFilters(!showFilters);
  };

  const handleSortBy = (criteria: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSortBy(prev => prev === criteria ? null : criteria);
  };

  const handleSortOrder = (order: 'asc' | 'desc') => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSortOrder(order);
  };

  const renderProduct = ({ item }: { item: any }) => (
    <AnimatedPressable 
      style={[styles(theme).productCard]}
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image 
        source={{ uri: item.mainImageUrl || item.images?.[0]?.url || 'https://via.placeholder.com/150' }} 
        style={styles(theme).productImage} 
      />
      <View style={styles(theme).productInfo}>
        <Text style={styles(theme).productBrand}>{item.brand}</Text>
        <Text style={styles(theme).productName} numberOfLines={2}>{item.name}</Text>
        {item.description ? (
          <Text style={styles(theme).productDescription} numberOfLines={2}>{item.description}</Text>
        ) : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles(theme).productPrice}>
            {item.price ? `$${Number(item.price).toFixed(2)}` : 'Price Unavailable'}
          </Text>
          <FavoriteButton productId={item.id} />
        </View>
      </View>
    </AnimatedPressable>
  );

  const renderProductSkeleton = () => (
    <View style={styles(theme).productCard}>
      <Skeleton width={100} height={100} borderRadius={RADIUS.md} />
      <View style={[styles(theme).productInfo, { gap: 8 }]}>
        <Skeleton width="40%" height={12} />
        <Skeleton width="80%" height={16} />
        <Skeleton width="90%" height={12} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <Skeleton width="30%" height={20} />
          <Skeleton width={24} height={24} borderRadius={12} />
        </View>
      </View>
    </View>
  );

  const s = styles(theme);

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <View style={s.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.primaryGlow, borderWidth: 1, borderColor: theme.borderAccent, justifyContent: 'center', alignItems: 'center' }}>
            <Leaf size={18} color={theme.primary} />
          </View>
          <Text style={s.headerTitle}>HealthyPick</Text>
        </View>
      </View>

      <View style={s.searchContainer}>
        <View style={s.searchBar}>
          <Search size={18} color={theme.textSecondary} />
          <TextInput 
            style={s.searchInput}
            placeholder="Search products..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <AnimatedPressable onPress={() => setSearchQuery('')}>
              <X size={18} color={theme.textSecondary} />
            </AnimatedPressable>
          ) : (
            <AnimatedPressable>
              <Mic size={18} color={theme.textSecondary} />
            </AnimatedPressable>
          )}
        </View>
        <AnimatedPressable style={[s.filterButton, showFilters && s.filterButtonActive]} onPress={toggleFilters}>
          <SlidersHorizontal size={18} color={showFilters ? '#fff' : theme.textSecondary} />
        </AnimatedPressable>
      </View>

      {showFilters && (
        <View style={s.filtersPanel}>
          <Text style={s.filterSectionTitle}>Sort By</Text>
          <View style={s.pillContainer}>
            {['price', 'protein', 'sugar'].map((criteria) => (
              <AnimatedPressable 
                key={criteria}
                style={[s.pill, sortBy === criteria && s.pillActive]}
                onPress={() => handleSortBy(criteria)}
              >
                <Text style={[s.pillText, sortBy === criteria && s.pillTextActive]}>
                  {criteria.charAt(0).toUpperCase() + criteria.slice(1)}
                </Text>
              </AnimatedPressable>
            ))}
          </View>
          
          <Text style={s.filterSectionTitle}>Order</Text>
          <View style={s.pillContainer}>
            <AnimatedPressable 
              style={[s.pill, sortOrder === 'asc' && s.pillActive]}
              onPress={() => handleSortOrder('asc')}
            >
              <ArrowUp size={14} color={sortOrder === 'asc' ? '#fff' : theme.textSecondary} style={{marginRight: 4}}/>
              <Text style={[s.pillText, sortOrder === 'asc' && s.pillTextActive]}>Low to High</Text>
            </AnimatedPressable>
            <AnimatedPressable 
              style={[s.pill, sortOrder === 'desc' && s.pillActive]}
              onPress={() => handleSortOrder('desc')}
            >
              <ArrowDown size={14} color={sortOrder === 'desc' ? '#fff' : theme.textSecondary} style={{marginRight: 4}}/>
              <Text style={[s.pillText, sortOrder === 'desc' && s.pillTextActive]}>High to Low</Text>
            </AnimatedPressable>
          </View>
        </View>
      )}

      {loading ? (
        <View style={s.productList}>
          {renderProductSkeleton()}
          {renderProductSkeleton()}
          {renderProductSkeleton()}
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={s.productList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {/* Categories Section */}
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Categories</Text>
                <AnimatedPressable onPress={() => router.push('/categories')}>
                  <Text style={s.viewAllText}>View All →</Text>
                </AnimatedPressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.categoriesScroll}>
                {categories.length > 0 ? categories.map((cat: any) => (
                  <AnimatedPressable key={cat.id} style={s.categoryItem} onPress={() => router.push('/categories')}>
                    <View style={s.categoryCircle}>
                      {cat.imageUrl ? (
                        <Image source={{ uri: cat.imageUrl }} style={s.categoryImage} />
                      ) : (
                        <View style={s.categoryPlaceholder} />
                      )}
                    </View>
                    <Text style={s.categoryName} numberOfLines={1}>{cat.name}</Text>
                  </AnimatedPressable>
                )) : [1,2,3,4,5].map((_, i) => (
                  <View key={i} style={s.categoryItem}>
                    <Skeleton width={68} height={68} borderRadius={34} style={{ marginBottom: 8 }} />
                    <Skeleton width={50} height={10} />
                  </View>
                ))}
              </ScrollView>

              {/* Featured Products Banner */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.promoScroll}>
                {products.slice(0, 5).map((product: any, index) => (
                  <AnimatedPressable 
                    key={index}
                    style={s.promoBanner}
                    onPress={() => router.push(`/product/${product.id}`)}
                  >
                    <View style={s.promoTextContainer}>
                      <Text style={s.promoLabel}>FEATURED</Text>
                      <Text style={s.promoTitle} numberOfLines={1}>{product.name}</Text>
                      <Text style={s.promoSubtitle} numberOfLines={2}>
                        {product.description || 'High protein & healthy'}
                      </Text>
                    </View>
                    <Image 
                      source={{ uri: product.mainImageUrl || product.images?.[0]?.url || 'https://via.placeholder.com/150' }} 
                      style={s.promoImage} 
                    />
                  </AnimatedPressable>
                ))}
                {products.length === 0 && (
                  <AnimatedPressable style={s.promoBanner}>
                    <View style={s.promoTextContainer}>
                      <Text style={s.promoLabel}>FEATURED</Text>
                      <Text style={s.promoTitle}>Healthy Picks</Text>
                      <Text style={s.promoSubtitle}>Discover our top rated products</Text>
                    </View>
                    <View style={s.promoImagePlaceholder} />
                  </AnimatedPressable>
                )}
              </ScrollView>

              <View style={[s.sectionHeader, { marginTop: 24, marginBottom: 16 }]}>
                <Text style={s.sectionTitle}>
                  {debouncedQuery ? `Results (${products.length})` : 'All Products'}
                </Text>
                {!debouncedQuery && <AnimatedPressable><Text style={s.viewAllText}>View All →</Text></AnimatedPressable>}
              </View>
            </View>
          }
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
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: theme.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.primary,
    letterSpacing: -0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceGlass,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    height: 44,
    marginRight: 10,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: theme.textPrimary,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: theme.surfaceGlass,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  filtersPanel: {
    backgroundColor: theme.surface,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  filterSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.textSecondary,
    marginBottom: 8,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceGlass,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  pillActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  pillText: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#ffffff',
  },
  productList: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.textPrimary,
    letterSpacing: -0.3,
  },
  viewAllText: {
    fontSize: 13,
    color: theme.primary,
    fontWeight: '700',
  },
  categoriesScroll: {
    marginBottom: 20,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 18,
    width: 68,
  },
  categoryCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.surfaceGlass,
  },
  categoryName: {
    fontSize: 11,
    color: theme.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  promoScroll: {
    paddingRight: 16,
    marginBottom: 4,
  },
  promoBanner: {
    backgroundColor: theme.primary,
    borderRadius: RADIUS.xl,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 290,
    marginRight: 14,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  promoTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  promoLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  promoTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  promoSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    lineHeight: 17,
  },
  promoImage: {
    width: 75,
    height: 75,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  promoImagePlaceholder: {
    width: 75,
    height: 75,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: RADIUS.md,
  },
  productCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.lg,
    marginBottom: 14,
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme.isDark ? 0.3 : 0.06,
    shadowRadius: 10,
    elevation: 3,
    borderLeftWidth: 3,
    borderLeftColor: theme.borderAccent,
  },
  productImage: {
    width: 95,
    height: 95,
    borderRadius: RADIUS.md,
    backgroundColor: theme.surfaceElevated,
  },
  productInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  productBrand: {
    fontSize: 10,
    color: theme.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 4,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  productDescription: {
    fontSize: 12,
    color: theme.textSecondary,
    marginBottom: 8,
    lineHeight: 17,
  },
  productPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.primary,
  },
});
