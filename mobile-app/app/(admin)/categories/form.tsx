import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Image, ActivityIndicator, Alert, SafeAreaView, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Save } from 'lucide-react-native';
import { api } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { useTheme } from '../../../context/ThemeContext';

export default function CategoryForm() {
  const { theme, isDark } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const isEditing = id !== 'new';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [order, setOrder] = useState('0');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [imageFile, setImageFile] = useState<any>(null);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const inputStyle = {
    backgroundColor: theme.surfaceGlass,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: RADIUS.md,
    padding: 12,
    fontSize: 15,
    color: theme.textPrimary,
  };

  useEffect(() => {
    if (isEditing) {
      api.get(`/categories/${id}`)
        .then(res => {
          setName(res.data.name);
          setDescription(res.data.description || '');
          setIsActive(res.data.isActive ?? true);
          setOrder(res.data.order?.toString() || '0');
          setImageUrl(res.data.imageUrl || '');
          setImagePath(res.data.imagePath || '');
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageFile(result.assets[0]);
      setImageUrl(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert('Error', 'Name is required');
    setSaving(true);
    try {
      let finalImageUrl = imageUrl;
      let finalImagePath = imagePath;
      if (imageFile) {
        const formData = new FormData();
        formData.append('file', { uri: imageFile.uri, name: 'category.jpg', type: 'image/jpeg' } as any);
        const uploadRes = await api.post('/images/category', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        finalImageUrl = uploadRes.data.url;
        finalImagePath = uploadRes.data.path;
      }
      const payload = { name, description, isActive, order: parseInt(order) || 0, imageUrl: finalImageUrl, imagePath: finalImagePath };
      if (isEditing) {
        await api.patch(`/categories/${id}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      router.back();
    } catch (error: any) {
      console.error(error?.response?.data || error);
      Alert.alert('Error', 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
      <ActivityIndicator size="large" color={theme.primary} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: theme.textPrimary, marginBottom: 24, letterSpacing: -0.3 }}>
          {isEditing ? 'Edit Category' : 'New Category'}
        </Text>

        {/* Image Picker */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <AnimatedPressable
            style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.border, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}
            onPress={pickImage}
          >
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Camera size={32} color={theme.textSecondary} />
                <Text style={{ color: theme.textSecondary, marginTop: 8, fontSize: 12 }}>Add Photo</Text>
              </View>
            )}
          </AnimatedPressable>
        </View>

        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Name *</Text>
          <TextInput style={inputStyle} value={name} onChangeText={setName} placeholder="e.g. Protein Bars" placeholderTextColor={theme.textTertiary} />
        </View>

        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Description</Text>
          <TextInput style={[inputStyle, { height: 100, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} placeholder="Brief description..." placeholderTextColor={theme.textTertiary} multiline />
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 24 }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Order</Text>
            <TextInput style={inputStyle} value={order} onChangeText={setOrder} keyboardType="numeric" placeholderTextColor={theme.textTertiary} />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</Text>
            <AnimatedPressable
              style={{ padding: 12, borderRadius: RADIUS.md, alignItems: 'center', borderWidth: 1.5, borderColor: isActive ? theme.primary : theme.error, backgroundColor: isActive ? theme.primaryGlow : theme.errorGlass, height: 48, justifyContent: 'center' }}
              onPress={() => setIsActive(!isActive)}
            >
              <Text style={{ fontWeight: '700', color: isActive ? theme.primary : theme.error }}>{isActive ? '● Active' : '○ Inactive'}</Text>
            </AnimatedPressable>
          </View>
        </View>

        <AnimatedPressable
          style={{ backgroundColor: theme.primary, flexDirection: 'row', padding: 16, borderRadius: RADIUS.lg, justifyContent: 'center', alignItems: 'center', shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 }}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : (
            <>
              <Save color="#fff" size={20} />
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16, marginLeft: 8 }}>Save Category</Text>
            </>
          )}
        </AnimatedPressable>
      </ScrollView>
    </SafeAreaView>
  );
}
