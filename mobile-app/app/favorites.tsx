import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../lib/api';
import { useRouter, useFocusEffect } from 'expo-router';
import { ArrowLeft, Heart } from 'lucide-react-native';
import { FavoriteButton } from '../components/FavoriteButton';
import { RADIUS } from '../constants/theme';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useTheme } from '../context/ThemeContext';

export default function FavoritesScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = () => {
    setLoading(true);
    api.get('/favorites')
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const renderProduct = ({ item }: { item: any }) => (
    <AnimatedPressable 
      style={{
        backgroundColor: theme.surface,
        borderRadius: RADIUS.xl,
        marginBottom: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.3 : 0.08,
        shadowRadius: 12,
        elevation: 4,
      }}
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image 
        source={{ uri: item.mainImageUrl || item.images?.[0]?.url || 'https://via.placeholder.com/150' }} 
        style={{ width: '100%', height: 200, backgroundColor: theme.surfaceElevated, resizeMode: 'cover' }}
      />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={{ fontSize: 10, color: theme.primary, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '700', marginBottom: 4 }}>{item.brand}</Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: theme.textPrimary, marginBottom: 8, letterSpacing: -0.2 }} numberOfLines={2}>{item.name}</Text>
          </View>
          <FavoriteButton productId={item.id} />
        </View>
        <Text style={{ fontSize: 17, fontWeight: '800', color: theme.textPrimary }}>
          {item.price ? `₹${Number(item.price).toFixed(2)}` : 'Price Unavailable'}
        </Text>
      </View>
    </AnimatedPressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.surface} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <AnimatedPressable
          style={{ padding: 8, backgroundColor: theme.surfaceGlass, borderRadius: 12, borderWidth: 1, borderColor: theme.surfaceGlassBorder }}
          onPress={() => router.back()}
        >
          <ArrowLeft size={22} color={theme.textPrimary} />
        </AnimatedPressable>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.textPrimary, letterSpacing: -0.3 }}>My Favorites</Text>
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
      ) : products.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.surfaceGlass, justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
            <Heart size={36} color={theme.textTertiary} />
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: theme.textPrimary, marginBottom: 8 }}>No saved products yet.</Text>
          <Text style={{ fontSize: 14, color: theme.textSecondary, textAlign: 'center', lineHeight: 22 }}>Save products you want to come back to later.</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
