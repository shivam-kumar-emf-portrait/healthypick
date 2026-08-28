import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TextInput, LayoutAnimation, UIManager, Platform, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../../lib/api';
import { useRouter } from 'expo-router';
import { Search, SlidersHorizontal, X, ArrowUp, ArrowDown, Leaf, Box, Tag, Layers } from 'lucide-react-native';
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
  const insets = useSafeAreaInsets();
  
  // Data State
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [advertisements, setAdvertisements] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  
  // Loading State
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  
  // Search & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const router = useRouter();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Initial Data Load (Categories, Advertisements, initial Products)
  useEffect(() => {
    const loadInitialData = async () => {
      // Fetch Categories independently
      api.get('/categories')
        .then(res => setCategories(res.data))
        .catch(e => console.error("Error loading categories", e));
        
      // Fetch Advertisements independently
      api.get('/advertisements')
        .then(res => setAdvertisements(res.data))
        .catch(e => console.error("Error loading advertisements", e));
    };
    loadInitialData();
  }, []);

  // Fetch Normal Feed OR Search Results
  useEffect(() => {
    if (debouncedQuery.trim() === '') {
      fetchProductsFeed();
    } else {
      fetchSearchResults();
    }
  }, [debouncedQuery, sortBy, sortOrder]);

  const fetchProductsFeed = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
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

  const fetchSearchResults = async () => {
    setSearching(true);
    try {
      const res = await api.get(`/products/search?q=${encodeURIComponent(debouncedQuery)}`);
      setSearchResults(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setSearching(false);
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
  
  const handleSearchResultTap = (item: any) => {
    if (item.type === 'PRODUCT') {
      router.push(`/product/${item.id}`);
    } else if (item.type === 'CATEGORY') {
      router.push(`/category/${item.id}`);
    } else if (item.type === 'BRAND') {
      // Navigate to normal search with brand filter (or just rely on the search bar)
      // For now, keep it in search mode, perhaps navigating to a generic products list if we had one
      setSearchQuery(item.title);
    }
  };
  
  const handleAdvertisementTap = (adv: any) => {
    if (adv.destinationType === 'PRODUCT' && adv.destinationId) {
      router.push(`/product/${adv.destinationId}`);
    } else if (adv.destinationType === 'CATEGORY' && adv.destinationId) {
      router.push(`/category/${adv.destinationId}`);
    }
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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles(theme).productBrand}>{item.brand}</Text>
            <Text style={styles(theme).productName} numberOfLines={2}>{item.name}</Text>
            {item.description ? (
              <Text style={styles(theme).productDescription} numberOfLines={2}>{item.description}</Text>
            ) : null}
          </View>
          <FavoriteButton productId={item.id} />
        </View>
        <Text style={styles(theme).productPrice}>
          {item.price ? `₹${Number(item.price).toFixed(2)}` : 'Price Unavailable'}
        </Text>
      </View>
    </AnimatedPressable>
  );

  const renderSearchResult = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles(theme).searchResultCard}
      onPress={() => handleSearchResultTap(item)}
      activeOpacity={0.7}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles(theme).searchResultImage} />
      ) : (
        <View style={[styles(theme).searchResultImage, { justifyContent: 'center', alignItems: 'center' }]}>
          {item.type === 'BRAND' ? <Tag color={theme.textTertiary} size={24} /> : <Box color={theme.textTertiary} size={24} />}
        </View>
      )}
      
      <View style={styles(theme).searchResultInfo}>
        <Text style={styles(theme).searchResultTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles(theme).searchResultSubtitle} numberOfLines={1}>{item.subtitle}</Text>
      </View>
      
      <View style={[styles(theme).searchResultBadge, 
        item.type === 'PRODUCT' ? { backgroundColor: 'rgba(59, 130, 246, 0.1)' } :
        item.type === 'BRAND' ? { backgroundColor: 'rgba(139, 92, 246, 0.1)' } :
        { backgroundColor: 'rgba(16, 185, 129, 0.1)' }
      ]}>
        <Text style={[styles(theme).searchResultBadgeText,
          item.type === 'PRODUCT' ? { color: '#3b82f6' } :
          item.type === 'BRAND' ? { color: '#8b5cf6' } :
          { color: '#10b981' }
        ]}>{item.type}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderProductSkeleton = () => (
    <View style={styles(theme).productCard}>
      <Skeleton width="100%" height={200} />
      <View style={[styles(theme).productInfo, { gap: 8 }]}>
        <Skeleton width="40%" height={12} />
        <Skeleton width="80%" height={16} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <Skeleton width="30%" height={20} />
          <Skeleton width={24} height={24} borderRadius={12} />
        </View>
      </View>
    </View>
  );

  const s = styles(theme);
  const isSearchMode = searchQuery.trim() !== '';

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      
      {/* Header */}
      <View style={s.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.primaryGlow, borderWidth: 1, borderColor: theme.borderAccent, justifyContent: 'center', alignItems: 'center' }}>
            <Leaf size={18} color={theme.primary} />
          </View>
          <Text style={s.headerTitle}>HealthyPick</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={s.searchContainer}>
        <View style={s.searchBar}>
          <Search size={18} color={theme.textSecondary} />
          <TextInput 
            style={s.searchInput}
            placeholder="Search for products, brands, or categories..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <AnimatedPressable onPress={() => setSearchQuery('')}>
              <X size={18} color={theme.textSecondary} />
            </AnimatedPressable>
          )}
        </View>
        <AnimatedPressable style={[s.filterButton, showFilters && s.filterButtonActive]} onPress={toggleFilters}>
          <SlidersHorizontal size={18} color={showFilters ? '#fff' : theme.textSecondary} />
        </AnimatedPressable>
      </View>

      {/* Filters Panel */}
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

      {/* Main Content Area */}
      {isSearchMode ? (
        /* SEARCH MODE */
        searching ? (
          <View style={{ flex: 1, padding: 16 }}>
            <Skeleton width="100%" height={70} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
            <Skeleton width="100%" height={70} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
            <Skeleton width="100%" height={70} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
          </View>
        ) : searchResults.length > 0 ? (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            renderItem={renderSearchResult}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
            <Search size={48} color={theme.border} style={{ marginBottom: 16 }} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: theme.textSecondary }}>No results found</Text>
            <Text style={{ fontSize: 14, color: theme.textTertiary, textAlign: 'center', marginTop: 8 }}>
              Try searching for a different product, brand, or category.
            </Text>
          </View>
        )
      ) : (
        /* NORMAL HOME MODE */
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
                <AnimatedPressable onPress={() => router.navigate('/(tabs)/categories')}>
                  <Text style={s.viewAllText}>View All →</Text>
                </AnimatedPressable>
              </View>
              <View style={s.categoriesScroll}>
                {categories.length > 0 ? categories.slice(0, 4).map((cat: any) => (
                  <AnimatedPressable key={cat.id} style={s.categoryHomeCard} onPress={() => router.push(`/category/${cat.id}`)}>
                    {cat.imageUrl ? (
                      <Image source={{ uri: cat.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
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
                    <View style={s.categoryHomeContent}>
                      <View style={{ flex: 1, paddingRight: 16 }}>
                        <Text style={s.categoryHomeName} numberOfLines={1}>{cat.name}</Text>
                        <Text style={s.categoryHomeDesc} numberOfLines={1}>{cat.description || 'Discover fresh products'}</Text>
                      </View>
                      <View style={s.categoryHomeArrow}>
                        <ArrowUp size={16} color="#000" style={{ transform: [{ rotate: '90deg' }] }} />
                      </View>
                    </View>
                  </AnimatedPressable>
                )) : [1,2,3,4].map((_, i) => (
                  <Skeleton key={i} width="100%" height={100} borderRadius={RADIUS.xl} style={{ marginBottom: 12 }} />
                ))}
              </View>

              {/* Dynamic Advertisements Banner */}
              {advertisements.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.promoScroll} decelerationRate="fast" snapToInterval={314} snapToAlignment="start">
                  {advertisements.map((adv: any, index) => (
                    <AnimatedPressable 
                      key={adv.id}
                      style={s.promoBanner}
                      onPress={() => handleAdvertisementTap(adv)}
                    >
                      {adv.imageUrl ? (
                        <Image source={{ uri: adv.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                      ) : (
                        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.primary }]} />
                      )}
                      <LinearGradient
                        colors={['rgba(0,0,0,0.7)', 'transparent', 'rgba(0,0,0,0.9)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={s.promoTextContainer}>
                        <View style={s.promoBadge}>
                          <Text style={s.promoLabel}>FEATURED</Text>
                        </View>
                        <View style={{ marginTop: 'auto' }}>
                          <Text style={s.promoTitle} numberOfLines={2}>{adv.title}</Text>
                          {adv.subtitle ? (
                            <Text style={s.promoSubtitle} numberOfLines={2}>{adv.subtitle}</Text>
                          ) : null}
                        </View>
                      </View>
                    </AnimatedPressable>
                  ))}
                </ScrollView>
              )}

              <View style={[s.sectionHeader, { marginTop: 24, marginBottom: 16 }]}>
                <Text style={s.sectionTitle}>All Products</Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <View>
                {renderProductSkeleton()}
                {renderProductSkeleton()}
              </View>
            ) : null
          }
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
    marginBottom: 24,
  },
  categoryHomeCard: {
    height: 100,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: 12,
    justifyContent: 'center',
    backgroundColor: theme.surfaceElevated,
  },
  categoryHomeContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  categoryHomeName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  categoryHomeDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  categoryHomeArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  promoScroll: {
    marginBottom: 4,
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  promoBanner: {
    backgroundColor: theme.surfaceElevated,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    width: 300,
    height: 180,
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  promoTextContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  promoBadge: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  promoLabel: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  promoTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  promoSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  productCard: {
    backgroundColor: theme.surface,
    borderRadius: RADIUS.xl,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: theme.isDark ? 0.3 : 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  productImage: {
    width: '100%',
    height: 200,
    backgroundColor: theme.surfaceElevated,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: 16,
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
  searchResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    padding: 12,
    borderRadius: RADIUS.lg,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  searchResultImage: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: theme.surfaceGlass,
    marginRight: 12,
  },
  searchResultInfo: {
    flex: 1,
    marginRight: 12,
  },
  searchResultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 4,
  },
  searchResultSubtitle: {
    fontSize: 13,
    color: theme.textSecondary,
  },
  searchResultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  searchResultBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  }
});
