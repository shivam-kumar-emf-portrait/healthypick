import { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, SafeAreaView, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Edit2, Trash2 } from 'lucide-react-native';
import { api } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { Skeleton } from '../../../components/Skeleton';
import { useTheme } from '../../../context/ThemeContext';

export default function CategoriesList() {
  const { theme, isDark } = useTheme();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => { fetchCategories(); }, []);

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

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (error) {
      console.error(error);
    }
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <View style={{ padding: 16 }}>
        <AnimatedPressable
          style={{ flexDirection: 'row', backgroundColor: theme.primary, padding: 14, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 }}
          onPress={() => router.push({ pathname: '/(admin)/categories/form', params: { id: 'new' } })}
        >
          <Plus color="#fff" size={20} />
          <Text style={{ color: '#fff', fontWeight: '700', marginLeft: 8, fontSize: 15 }}>Add Category</Text>
        </AnimatedPressable>

        <FlatList
          data={categories}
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
