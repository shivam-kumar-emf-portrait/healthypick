import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, Linking, Alert, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../lib/api';
import { ArrowLeft, ExternalLink, ShieldCheck, ShoppingCart, Tag } from 'lucide-react-native';
import { FavoriteButton } from '../../components/FavoriteButton';
import { SHADOWS, RADIUS } from '../../constants/theme';
import { Skeleton } from '../../components/Skeleton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { ImageViewerModal } from '../../components/ImageViewerModal';
import { useTheme } from '../../context/ThemeContext';
import { CompactProductCard } from '../../components/CompactProductCard';
import { useRefreshStore } from '../../store/refreshStore';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { theme } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const { lastProductUpdate } = useRefreshStore();

  useEffect(() => {
    Promise.all([
      api.get(`/products/${id}`),
      api.get('/categories')
    ])
      .then(async ([prodRes, catRes]) => {
        const p = prodRes.data;
        setProduct(p);
        setCategories(catRes.data.filter((c: any) => c.id !== p.categoryId));
        
        if (p.categoryId) {
          try {
            const relRes = await api.get(`/products?categoryId=${p.categoryId}`);
            setRelatedProducts(relRes.data.filter((r: any) => r.id !== id).slice(0, 6));
          } catch (e) {
            console.error('Failed to load related products', e);
          }
        }
      })
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to load product details');
        router.back();
      })
      .finally(() => setLoading(false));
  }, [id, lastProductUpdate]);

  const openLink = (url: string) => {
    if (url) {
      Linking.openURL(url).catch(() => 
        Alert.alert('Error', 'Could not open the link.')
      );
    }
  };

  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerImage, setViewerImage] = useState('');

  if (loading) {
    return (
      <View style={[styles(theme).container, { paddingTop: insets.top }]}>
        <View style={styles(theme).header}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={150} height={20} />
          <Skeleton width={40} height={40} borderRadius={20} />
        </View>
        <Skeleton width="100%" height={350} borderRadius={0} style={{ marginBottom: 24 }} />
        <View style={{ paddingHorizontal: 24, gap: 12 }}>
          <Skeleton width={100} height={16} />
          <Skeleton width="80%" height={32} />
          <Skeleton width="40%" height={28} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <Skeleton width={80} height={32} borderRadius={16} />
            <Skeleton width={100} height={32} borderRadius={16} />
          </View>
        </View>
      </View>
    );
  }

  if (!product) return null;

  const allImages: string[] = [];
  if (product.mainImageUrl) allImages.push(product.mainImageUrl);
  if (product.images) allImages.push(...product.images.map((img: any) => img.url));
  if (allImages.length === 0) allImages.push('https://via.placeholder.com/400');

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    const index = Math.round(x / width);
    if (index !== currentImageIndex && index >= 0 && index < allImages.length) {
      setCurrentImageIndex(index);
    }
  };

  return (
    <View style={[styles(theme).container, { paddingTop: insets.top }]}>
      <View style={styles(theme).header}>
        <AnimatedPressable style={styles(theme).backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.textPrimary} />
        </AnimatedPressable>
        <Text style={styles(theme).headerTitle}>Product Details</Text>
        <View style={styles(theme).favoriteWrapper}>
          <FavoriteButton productId={id as string} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles(theme).scrollContent}>
        <View style={styles(theme).imageCarousel}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false} 
            onMomentumScrollEnd={handleScroll}
          >
            {allImages.map((imgUri, i) => (
              <AnimatedPressable key={i} onPress={() => { setViewerImage(imgUri); setViewerVisible(true); }}>
                <Image 
                  source={{ uri: imgUri }} 
                  style={styles(theme).image} 
                  resizeMode="cover"
                />
              </AnimatedPressable>
            ))}
          </ScrollView>
          
          {allImages.length > 1 && (
            <View style={styles(theme).dotsContainer}>
              {allImages.map((_, i) => (
                <View 
                  key={i} 
                  style={[
                    styles(theme).dot, 
                    i === currentImageIndex 
                      ? { backgroundColor: theme.primary, width: 8, height: 8, borderRadius: 4 } 
                      : { backgroundColor: 'rgba(128,128,128,0.5)', width: 6, height: 6, borderRadius: 3 }
                  ]} 
                />
              ))}
            </View>
          )}
        </View>
        
        <View style={styles(theme).infoContainer}>
          <Text style={styles(theme).brand}>{product.brand}</Text>
          <Text style={styles(theme).name}>{product.name}</Text>
          {product.price && <Text style={styles(theme).price}>₹{Number(product.price).toFixed(2)}</Text>}
          
          {/* Extract potential chips from description (comma separated) */}
          {product.description && (
            <View style={styles(theme).chipsContainer}>
              {product.description.split(',').map((chip: string, index: number) => {
                const trimmed = chip.trim();
                if (trimmed.length > 0 && trimmed.length < 25) {
                  return (
                    <View key={index} style={styles(theme).chip}>
                      <Tag size={12} color={theme.primary} style={{ marginRight: 4 }} />
                      <Text style={styles(theme).chipText}>{trimmed}</Text>
                    </View>
                  );
                }
                return null;
              })}
            </View>
          )}

          {product.ingredients && (
            <View style={styles(theme).ingredientsBox}>
              <View style={styles(theme).ingredientsHeader}>
                <ShieldCheck size={20} color="#059669" />
                <Text style={styles(theme).sectionTitleIcon}>Verified Ingredients</Text>
              </View>
              <Text style={styles(theme).ingredients}>{product.ingredients}</Text>
            </View>
          )}

          {product.nutritionImageUrl && (
            <View style={{ marginBottom: 24 }}>
              <Text style={styles(theme).sectionTitle}>Nutrition Label</Text>
              <AnimatedPressable onPress={() => { setViewerImage(product.nutritionImageUrl); setViewerVisible(true); }}>
                <Image 
                  source={{ uri: product.nutritionImageUrl }} 
                  style={{ width: '100%', height: 300, borderRadius: RADIUS.md, backgroundColor: theme.surface }} 
                  resizeMode="contain"
                />
              </AnimatedPressable>
            </View>
          )}

          <View style={styles(theme).descriptionBox}>
            <Text style={styles(theme).sectionTitle}>Nutrition Facts (per serving)</Text>
            <View style={styles(theme).nutritionGrid}>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Calories</Text><Text style={styles(theme).nutritionValue}>{product.calories ?? '-'}</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Protein</Text><Text style={styles(theme).nutritionValue}>{product.protein ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Carbs</Text><Text style={styles(theme).nutritionValue}>{product.carbohydrates ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Fat</Text><Text style={styles(theme).nutritionValue}>{product.totalFat ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Total Sugar</Text><Text style={styles(theme).nutritionValue}>{product.totalSugar ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Added Sugar</Text><Text style={styles(theme).nutritionValue}>{product.addedSugar ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Sat. Fat</Text><Text style={styles(theme).nutritionValue}>{product.saturatedFat ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Fiber</Text><Text style={styles(theme).nutritionValue}>{product.dietaryFiber ?? '-'}g</Text></View>
              <View style={styles(theme).nutritionCard}><Text style={styles(theme).nutritionLabel}>Sodium</Text><Text style={styles(theme).nutritionValue}>{product.sodium ?? '-'}mg</Text></View>
            </View>
          </View>

          {product.links && product.links.length > 0 && (
            <View style={styles(theme).descriptionBox}>
              <Text style={styles(theme).sectionTitle}>Available At</Text>
              {product.links.map((link: any, i: number) => (
                <AnimatedPressable key={i} style={styles(theme).linkButton} onPress={() => openLink(link.url)}>
                  <ShoppingCart size={20} color={theme.textInverse} style={{ marginRight: 8 }} />
                  <Text style={styles(theme).linkButtonText}>{link.storeName}</Text>
                  <View style={{ flex: 1 }} />
                  <ExternalLink size={20} color={theme.textInverse} />
                </AnimatedPressable>
              ))}
            </View>
          )}

          {relatedProducts.length > 0 && (
            <View style={styles(theme).descriptionBox}>
              <Text style={styles(theme).sectionTitle}>Related Products</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {relatedProducts.map(rp => (
                  <View key={rp.id}>
                    <CompactProductCard item={rp} cardWidth={150} />
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {categories.length > 0 && (
            <View style={styles(theme).descriptionBox}>
              <Text style={styles(theme).sectionTitle}>Explore Other Categories</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {categories.map(c => (
                  <AnimatedPressable 
                    key={c.id} 
                    style={styles(theme).categoryBadge}
                    onPress={() => router.push(`/category/${c.id}`)}
                  >
                    <Text style={styles(theme).categoryBadgeText}>{c.name}</Text>
                  </AnimatedPressable>
                ))}
              </View>
            </View>
          )}

        </View>
      </ScrollView>

      {viewerVisible && (
        <View style={StyleSheet.absoluteFill}>
          <ImageViewerModal 
            imageUrl={viewerImage} 
            onClose={() => setViewerVisible(false)} 
          />
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  backButton: {
    padding: 8,
    borderRadius: RADIUS.full,
    backgroundColor: theme.background,
  },
  favoriteWrapper: {
    padding: 8,
    borderRadius: RADIUS.full,
    backgroundColor: theme.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageCarousel: {
    height: 350,
    backgroundColor: theme.surface,
    position: 'relative',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    // Style applied dynamically based on active state
  },
  image: {
    width: width, 
    height: 350,
    backgroundColor: theme.surface,
  },
  infoContainer: {
    padding: 24,
    backgroundColor: theme.background,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    marginTop: -20,
    ...SHADOWS.medium,
  },
  brand: {
    fontSize: 14,
    color: theme.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.textPrimary,
    marginBottom: 8,
  },
  price: {
    fontSize: 26,
    fontWeight: '900',
    color: theme.primary,
    marginBottom: 16,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: `${theme.primary}30`,
  },
  chipText: {
    fontSize: 12,
    color: theme.primaryDark,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 12,
  },
  sectionTitleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.primary,
    marginLeft: 8,
  },
  ingredientsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  descriptionBox: {
    marginBottom: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  ingredientsBox: {
    marginBottom: 24,
    padding: 20,
    backgroundColor: `${theme.primary}10`,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: `${theme.primary}25`,
  },
  description: {
    fontSize: 15,
    color: theme.textSecondary,
    lineHeight: 24,
  },
  ingredients: {
    fontSize: 15,
    color: theme.textPrimary,
    lineHeight: 22,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nutritionCard: {
    width: '31%',
    backgroundColor: theme.surface,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    alignItems: 'center',
    ...SHADOWS.light,
    borderWidth: 1,
    borderColor: theme.border,
  },
  nutritionLabel: {
    fontSize: 11,
    color: theme.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  nutritionValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  linkButton: {
    backgroundColor: theme.primary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    ...SHADOWS.medium,
  },
  linkButtonText: {
    color: theme.textInverse,
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoryBadge: {
    backgroundColor: theme.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: theme.border,
    ...SHADOWS.light,
  },
  categoryBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textPrimary,
  }
});
