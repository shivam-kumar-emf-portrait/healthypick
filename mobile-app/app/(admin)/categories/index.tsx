import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, SafeAreaView, StatusBar, Alert, TextInput } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus, Edit2, Trash2, Search } from 'lucide-react-native';
import { api } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { Skeleton } from '../../../components/Skeleton';
import { useTheme } from '../../../context/ThemeContext';
import { useRefreshStore } from '../../../store/refreshStore';

export default function CategoriesList() {
  const { theme, isDark } = useTheme();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerCategoryRefresh = useRefreshStore(state => state.triggerCategoryRefresh);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
    }, [])
  );

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);

    try {
      // 1. Fetch products to check dependencies
      const res = await api.get('/products');
      const categoryProducts = res.data.filter((p: any) => p.categoryId === id);

      if (categoryProducts.length === 0) {
        // 2. Safe to delete
        Alert.alert('Delete Category', 'Are you sure you want to delete this category?', [
          { text: 'Cancel', style: 'cancel', onPress: () => setDeletingId(null) },
          { 
            text: 'Delete', 
            style: 'destructive', 
            onPress: async () => {
              try {
                await api.delete(`/categories/${id}`);
                fetchCategories();
                triggerCategoryRefresh();
                Alert.alert('Success', 'Category deleted successfully.');
              } catch (error) {
                console.error(error);
                Alert.alert('Error', 'Failed to delete category.');
              } finally {
                setDeletingId(null);
              }
            }
          }
        ]);
      } else {
        // 3. Category contains products
        Alert.alert(
          'Products exist in this category',
          `This category contains ${categoryProducts.length} product(s). What would you like to do?`,
          [
            { 
              text: 'Cancel', 
              style: 'cancel',
              onPress: () => setDeletingId(null)
            },
            {
              text: 'Select products to delete',
              onPress: () => {
                setDeletingId(null);
                router.push({ pathname: '/(admin)/categories/delete-products', params: { categoryId: id } });
              }
            },
            {
              text: 'Delete all products',
              style: 'destructive',
              onPress: () => confirmBulkDelete(id, categoryProducts)
            }
          ]
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to verify category dependencies.');
      setDeletingId(null);
    }
  };

  const confirmBulkDelete = (categoryId: string, products: any[]) => {
    Alert.alert(
      'Delete all products?',
      `This will permanently delete all ${products.length} product(s) in this category.`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => setDeletingId(null) },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            let hasError = false;
            // 4. Sequential DELETE
            for (const product of products) {
              try {
                await api.delete(`/products/${product.id}`);
              } catch (err) {
                console.error(`Failed to delete product ${product.id}`, err);
                hasError = true;
                break; // Stop on first failure
              }
            }

            if (hasError) {
              setDeletingId(null);
              Alert.alert('Error', 'Category was not deleted because some products could not be deleted.');
              return;
            }

            // 5. Delete category after successful product deletions
            try {
              await api.delete(`/categories/${categoryId}`);
              fetchCategories();
              triggerCategoryRefresh();
              Alert.alert('Success', 'Category and products deleted successfully.');
            } catch (err) {
              console.error(err);
              Alert.alert('Error', 'Products were deleted, but failed to delete the category.');
            } finally {
              setDeletingId(null);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, padding: 16 }}>
        <Skeleton width="100%" height={48} borderRadius={RADIUS.md} style={{ marginBottom: 16 }} />
        <Skeleton width="100%" height={72} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
        <Skeleton width="100%" height={72} borderRadius={RADIUS.md} style={{ marginBottom: 12 }} />
      </SafeAreaView>
    );
  }

  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <View style={{ padding: 16, flex: 1 }}>
        <AnimatedPressable
          style={{ flexDirection: 'row', backgroundColor: theme.primary, padding: 14, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 }}
          onPress={() => router.push({ pathname: '/(admin)/categories/form', params: { id: 'new' } })}
        >
          <Plus color="#fff" size={20} />
          <Text style={{ color: '#fff', fontWeight: '700', marginLeft: 8, fontSize: 15 }}>Add Category</Text>
        </AnimatedPressable>

        <View style={{ flexDirection: 'row', backgroundColor: theme.surface, paddingHorizontal: 12, paddingVertical: 10, borderRadius: RADIUS.md, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: theme.border }}>
          <Search color={theme.textTertiary} size={18} />
          <TextInput
            placeholder="Search categories..."
            placeholderTextColor={theme.textTertiary}
            style={{ flex: 1, marginLeft: 8, color: theme.textPrimary, fontSize: 15 }}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={{ backgroundColor: theme.surface, padding: 16, borderRadius: RADIUS.md, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.border }}>
              {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={{ width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: theme.surfaceElevated }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: theme.textPrimary }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: item.isActive ? theme.primary : theme.error, marginTop: 2, fontWeight: '600' }}>
                  {item.isActive ? 'Active' : 'Inactive'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <AnimatedPressable style={{ padding: 8 }} onPress={() => router.push({ pathname: '/(admin)/categories/form', params: { id: item.id } })}>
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
