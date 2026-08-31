import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TextInput, SafeAreaView, StatusBar, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus, Edit2, Trash2, Search } from 'lucide-react-native';
import { api } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { Skeleton } from '../../../components/Skeleton';
import { useTheme } from '../../../context/ThemeContext';
import { useRefreshStore } from '../../../store/refreshStore';

export default function ProductsList() {
  const { theme, isDark } = useTheme();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const triggerProductRefresh = useRefreshStore(state => state.triggerProductRefresh);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Product', 'Are you sure you want to delete this product?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await api.delete(`/products/${id}`);
          fetchProducts();
          triggerProductRefresh();
          Alert.alert('Success', 'Product deleted successfully.');
        } catch (error) {
          console.error(error);
        }
      }}
    ]);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, padding: 16 }}>
        <Skeleton width="100%" height={48} borderRadius={RADIUS.md} style={{ marginBottom: 16 }} />
        <Skeleton width="100%" height={48} borderRadius={RADIUS.md} style={{ marginBottom: 16 }} />
        <Skeleton width="100%" height={80} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
        <Skeleton width="100%" height={80} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <View style={{ padding: 16, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: RADIUS.md, paddingHorizontal: 12, marginBottom: 14, borderWidth: 1, borderColor: theme.border, height: 48 }}>
          <Search size={18} color={theme.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={{ flex: 1, fontSize: 15, color: theme.textPrimary, height: '100%' }}
            placeholder="Search products..."
            placeholderTextColor={theme.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <AnimatedPressable
          style={{ flexDirection: 'row', backgroundColor: theme.primary, padding: 14, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 }}
          onPress={() => router.push({ pathname: '/(admin)/products/form', params: { id: 'new' } })}
        >
          <Plus color="#fff" size={20} />
          <Text style={{ color: '#fff', fontWeight: '700', marginLeft: 8, fontSize: 15 }}>Add Product</Text>
        </AnimatedPressable>

        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={{ backgroundColor: theme.surface, padding: 14, borderRadius: RADIUS.md, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.border }}>
              {item.mainImageUrl ? (
                <Image source={{ uri: item.mainImageUrl }} style={{ width: 52, height: 52, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: theme.surfaceElevated }} />
              ) : item.images?.[0]?.url ? (
                <Image source={{ uri: item.images[0].url }} style={{ width: 52, height: 52, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: theme.surfaceElevated }} />
              ) : (
                <View style={{ width: 52, height: 52, borderRadius: RADIUS.md, marginRight: 12, backgroundColor: theme.surfaceElevated }} />
              )}
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 2 }} numberOfLines={1}>{item.name}</Text>
                <Text style={{ fontSize: 13, color: theme.textSecondary, marginBottom: 2 }}>{item.brand}</Text>
                <Text style={{ fontSize: 11, color: theme.primary, fontWeight: '600' }}>{item.category?.name || 'Uncategorized'}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AnimatedPressable style={{ padding: 8 }} onPress={() => router.push({ pathname: '/(admin)/products/form', params: { id: item.id } })}>
                  <Edit2 color="#3b82f6" size={20} />
                </AnimatedPressable>
                <AnimatedPressable style={{ padding: 8 }} onPress={() => handleDelete(item.id)}>
                  <Trash2 color={theme.error} size={20} />
                </AnimatedPressable>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
