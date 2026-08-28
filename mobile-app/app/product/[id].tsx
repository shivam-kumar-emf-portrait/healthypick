import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, Linking, Alert, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../lib/api';
import { ArrowLeft, ExternalLink, ShieldCheck, ShoppingCart, Tag } from 'lucide-react-native';
import { FavoriteButton } from '../../components/FavoriteButton';
import { COLORS, SHADOWS, RADIUS } from '../../constants/theme';
import { Skeleton } from '../../components/Skeleton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { ImageViewerModal } from '../../components/ImageViewerModal';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to load product details');
        router.back();
      })
      .finally(() => setLoading(false));
  }, [id]);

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
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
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

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <AnimatedPressable style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={COLORS.textPrimary} />
        </AnimatedPressable>
        <Text style={styles.headerTitle}>Product Details</Text>
        <View style={styles.favoriteWrapper}>
          <FavoriteButton productId={id as string} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageCarousel}>
          <AnimatedPressable onPress={() => { setViewerImage(product.mainImageUrl || product.images?.[0]?.url || 'https://via.placeholder.com/400'); setViewerVisible(true); }}>
            <Image 
              source={{ uri: product.mainImageUrl || product.images?.[0]?.url || 'https://via.placeholder.com/400' }} 
              style={styles.image} 
              resizeMode="cover"
            />
          </AnimatedPressable>
          {product.images?.map((img: any, i: number) => (
            <AnimatedPressable key={i} onPress={() => { setViewerImage(img.url); setViewerVisible(true); }}>
              <Image 
                source={{ uri: img.url }} 
                style={styles.image} 
                resizeMode="cover"
              />
            </AnimatedPressable>
          ))}
        </ScrollView>
        
        <View style={styles.infoContainer}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name}>{product.name}</Text>
          {product.price && <Text style={styles.price}>₹{Number(product.price).toFixed(2)}</Text>}
          
          {/* Extract potential chips from description (comma separated) */}
          {product.description && (
            <View style={styles.chipsContainer}>
              {product.description.split(',').map((chip: string, index: number) => {
                const trimmed = chip.trim();
                if (trimmed.length > 0 && trimmed.length < 25) {
                  return (
                    <View key={index} style={styles.chip}>
                      <Tag size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
                      <Text style={styles.chipText}>{trimmed}</Text>
                    </View>
                  );
                }
                return null;
              })}
            </View>
          )}

          <View style={styles.descriptionBox}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {product.ingredients && (
            <View style={styles.ingredientsBox}>
              <View style={styles.ingredientsHeader}>
                <ShieldCheck size={20} color="#059669" />
                <Text style={styles.sectionTitleIcon}>Verified Ingredients</Text>
              </View>
              <Text style={styles.ingredients}>{product.ingredients}</Text>
            </View>
          )}

          {product.nutritionImageUrl && (
            <View style={{ marginBottom: 24 }}>
              <Text style={styles.sectionTitle}>Nutrition Label</Text>
              <AnimatedPressable onPress={() => { setViewerImage(product.nutritionImageUrl); setViewerVisible(true); }}>
                <Image 
                  source={{ uri: product.nutritionImageUrl }} 
                  style={{ width: '100%', height: 300, borderRadius: RADIUS.md, backgroundColor: COLORS.surface }} 
                  resizeMode="contain"
                />
              </AnimatedPressable>
            </View>
          )}

          <View style={styles.descriptionBox}>
            <Text style={styles.sectionTitle}>Nutrition Facts (per serving)</Text>
            <View style={styles.nutritionGrid}>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Calories</Text><Text style={styles.nutritionValue}>{product.calories ?? '-'}</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Protein</Text><Text style={styles.nutritionValue}>{product.protein ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Carbs</Text><Text style={styles.nutritionValue}>{product.carbohydrates ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Fat</Text><Text style={styles.nutritionValue}>{product.totalFat ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Total Sugar</Text><Text style={styles.nutritionValue}>{product.totalSugar ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Added Sugar</Text><Text style={styles.nutritionValue}>{product.addedSugar ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Sat. Fat</Text><Text style={styles.nutritionValue}>{product.saturatedFat ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Fiber</Text><Text style={styles.nutritionValue}>{product.dietaryFiber ?? '-'}g</Text></View>
              <View style={styles.nutritionCard}><Text style={styles.nutritionLabel}>Sodium</Text><Text style={styles.nutritionValue}>{product.sodium ?? '-'}mg</Text></View>
            </View>
          </View>

          {product.links && product.links.length > 0 && (
            <View style={styles.descriptionBox}>
              <Text style={styles.sectionTitle}>Available At</Text>
              {product.links.map((link: any, i: number) => (
                <AnimatedPressable key={i} style={styles.linkButton} onPress={() => openLink(link.url)}>
                  <ShoppingCart size={20} color={COLORS.textInverse} style={{ marginRight: 8 }} />
                  <Text style={styles.linkButtonText}>{link.storeName}</Text>
                  <View style={{ flex: 1 }} />
                  <ExternalLink size={20} color={COLORS.textInverse} />
                </AnimatedPressable>
              ))}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
  },
  favoriteWrapper: {
    padding: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageCarousel: {
    height: 350,
    backgroundColor: COLORS.surface,
  },
  image: {
    width: width, 
    height: 350,
    backgroundColor: COLORS.surface,
  },
  infoContainer: {
    padding: 24,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    marginTop: -20,
  },
  brand: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  price: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.primary,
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
    backgroundColor: '#d1fae5', // Light emerald tint
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  chipText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  sectionTitleIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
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
    borderTopColor: COLORS.border,
  },
  ingredientsBox: {
    marginBottom: 24,
    padding: 20,
    backgroundColor: '#ecfdf5',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  description: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  ingredients: {
    fontSize: 15,
    color: '#065f46',
    lineHeight: 22,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nutritionCard: {
    width: '31%',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: 12,
    alignItems: 'center',
    ...SHADOWS.light,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  nutritionLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  nutritionValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  linkButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    ...SHADOWS.medium,
  },
  linkButtonText: {
    color: COLORS.textInverse,
    fontSize: 16,
    fontWeight: 'bold',
  }
});
