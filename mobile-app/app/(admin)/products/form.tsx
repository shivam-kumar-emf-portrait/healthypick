import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, ActivityIndicator, Alert, Image, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Save, ArrowLeft, Plus, Trash2 } from 'lucide-react-native';
import { api } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { useTheme } from '../../../context/ThemeContext';

export default function ProductForm() {
  const { theme, isDark } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const isEditing = id !== 'new';
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  // Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [price, setPrice] = useState('');

  // Nutrition Facts
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [totalSugar, setTotalSugar] = useState('');
  const [addedSugar, setAddedSugar] = useState('');
  const [fat, setFat] = useState('');
  const [saturatedFat, setSaturatedFat] = useState('');
  const [dietaryFiber, setDietaryFiber] = useState('');
  const [sodium, setSodium] = useState('');
  const [nutritionText, setNutritionText] = useState('');

  // Links
  const [links, setLinks] = useState<{ id?: string, storeName: string, url: string }[]>([]);

  // Image states
  const [mainImageUri, setMainImageUri] = useState('');
  const [mainImagePath, setMainImagePath] = useState('');
  const [mainImageFile, setMainImageFile] = useState<any>(null);
  
  const [nutritionImageUri, setNutritionImageUri] = useState('');
  const [nutritionImagePath, setNutritionImagePath] = useState('');
  const [nutritionImageFile, setNutritionImageFile] = useState<any>(null);

  const [additionalImages, setAdditionalImages] = useState<{ id?: string, url: string, path?: string, file?: any }[]>([]);

  useEffect(() => {
    fetchInitialData();
  }, [id, isEditing]);

  const fetchInitialData = async () => {
    try {
      const catsRes = await api.get('/categories');
      setCategories(catsRes.data);

      if (isEditing) {
        const prodRes = await api.get(`/products/${id}`);
        const p = prodRes.data;
        setName(p.name);
        setBrand(p.brand);
        setCategoryId(p.categoryId);
        setDescription(p.description || '');
        setIngredients(p.ingredients || '');
        setNutritionText(p.nutritionText || '');
        setIsVisible(p.isVisible ?? true);
        
        setCalories(p.calories?.toString() || '');
        setProtein(p.protein?.toString() || '');
        setCarbs(p.carbohydrates?.toString() || '');
        setTotalSugar(p.totalSugar?.toString() || '');
        setAddedSugar(p.addedSugar?.toString() || '');
        setFat(p.totalFat?.toString() || '');
        setSaturatedFat(p.saturatedFat?.toString() || '');
        setDietaryFiber(p.dietaryFiber?.toString() || '');
        setSodium(p.sodium?.toString() || '');
        
        setPrice(p.price?.toString() || '');
        
        setMainImageUri(p.mainImageUrl || '');
        setMainImagePath(p.mainImagePath || '');
        setNutritionImageUri(p.nutritionImageUrl || '');
        setNutritionImagePath(p.nutritionImagePath || '');
        
        if (p.links) setLinks(p.links);
        if (p.images) setAdditionalImages(p.images);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async (type: 'main' | 'nutrition' | 'additional') => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'nutrition' ? [3, 4] : [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (type === 'main') {
        setMainImageFile(result.assets[0]);
        setMainImageUri(result.assets[0].uri);
      } else if (type === 'nutrition') {
        setNutritionImageFile(result.assets[0]);
        setNutritionImageUri(result.assets[0].uri);
      } else {
        setAdditionalImages([...additionalImages, { url: result.assets[0].uri, file: result.assets[0] }]);
      }
    }
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalImages(additionalImages.filter((_, i) => i !== index));
  };

  const addLink = () => {
    setLinks([...links, { storeName: '', url: '' }]);
  };

  const updateLink = (index: number, field: 'storeName' | 'url', value: string) => {
    const newLinks = [...links];
    newLinks[index][field] = value;
    setLinks(newLinks);
  };

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name || !brand || !categoryId || !description) {
      return Alert.alert('Error', 'Name, Brand, Category, and Description are required');
    }
    setSaving(true);
    
    try {
      let finalMainImgUrl = mainImageUri;
      let finalMainImgPath = mainImagePath;
      let finalNutrImgUrl = nutritionImageUri;
      let finalNutrImgPath = nutritionImagePath;

      // Upload main image if new
      if (mainImageFile) {
        const formData = new FormData();
        formData.append('file', { uri: mainImageFile.uri, name: 'main.jpg', type: 'image/jpeg' } as any);
        const res = await api.post('/images/product-main', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        finalMainImgUrl = res.data.url;
        finalMainImgPath = res.data.path;
      }

      // Upload nutrition image if new
      if (nutritionImageFile) {
        const formData = new FormData();
        formData.append('file', { uri: nutritionImageFile.uri, name: 'nutr.jpg', type: 'image/jpeg' } as any);
        const res = await api.post('/images/product-nutrition', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
        finalNutrImgUrl = res.data.url;
        finalNutrImgPath = res.data.path;
      }

      // Upload additional images
      const uploadedAdditionalImages = await Promise.all(additionalImages.map(async (img) => {
        if (img.file) {
          const formData = new FormData();
          formData.append('file', { uri: img.file.uri, name: 'add.jpg', type: 'image/jpeg' } as any);
          const res = await api.post('/images/product', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
          return { url: res.data.url, path: res.data.path };
        }
        return { id: img.id, url: img.url, path: img.path };
      }));

      const payload: any = {
        name,
        brand,
        categoryId,
        description,
        ingredients,
        nutritionText,
        isVisible,
        calories: calories ? parseFloat(calories) : undefined,
        protein: protein ? parseFloat(protein) : undefined,
        carbohydrates: carbs ? parseFloat(carbs) : undefined,
        totalSugar: totalSugar ? parseFloat(totalSugar) : undefined,
        addedSugar: addedSugar ? parseFloat(addedSugar) : undefined,
        totalFat: fat ? parseFloat(fat) : undefined,
        saturatedFat: saturatedFat ? parseFloat(saturatedFat) : undefined,
        dietaryFiber: dietaryFiber ? parseFloat(dietaryFiber) : undefined,
        sodium: sodium ? parseFloat(sodium) : undefined,
        price: price ? parseFloat(price) : undefined,
        mainImageUrl: finalMainImgUrl || undefined,
        mainImagePath: finalMainImgPath || undefined,
        nutritionImageUrl: finalNutrImgUrl || undefined,
        nutritionImagePath: finalNutrImgPath || undefined,
        links: links.filter(l => l.storeName && l.url),
        images: uploadedAdditionalImages,
      };

      if (isEditing) {
        await api.patch(`/products/${id}`, payload);
      } else {
        await api.post('/products', payload);
      }

      router.back();
    } catch (error: any) {
      console.error(error?.response?.data || error);
      Alert.alert('Error', 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const s = {
    container: { flex: 1, backgroundColor: theme.background, padding: 20 },
    title: { fontSize: 24, fontWeight: '800' as const, color: theme.textPrimary, marginBottom: 24, letterSpacing: -0.3 },
    sectionTitle: { fontSize: 16, fontWeight: '700' as const, color: theme.textPrimary, marginBottom: 10, marginTop: 14 },
    label: { fontSize: 13, fontWeight: '600' as const, color: theme.textSecondary, marginBottom: 6, textTransform: 'uppercase' as const, letterSpacing: 0.4 },
    hint: { fontSize: 12, color: theme.textTertiary, marginBottom: 8, fontStyle: 'italic' as const },
    input: { backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border, borderRadius: RADIUS.md, padding: 12, fontSize: 14, color: theme.textPrimary },
    catBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surfaceGlass, marginRight: 8, borderWidth: 1, borderColor: theme.border },
    catBadgeActive: { backgroundColor: theme.primaryGlow, borderColor: theme.primary },
    catBadgeText: { color: theme.textSecondary, fontWeight: '600' as const },
    catBadgeTextActive: { color: theme.primary, fontWeight: '700' as const },
    imagePicker: { width: 100, height: 100, borderRadius: RADIUS.md, backgroundColor: theme.surfaceGlass, justifyContent: 'center' as const, alignItems: 'center' as const, overflow: 'hidden' as const, borderWidth: 1, borderColor: theme.border, marginTop: 8 },
  };

  if (loading) return <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}><ActivityIndicator size="large" color={theme.primary} /></SafeAreaView>;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
    <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
    <ScrollView style={s.container}>
      <AnimatedPressable style={{ marginBottom: 16 }} onPress={() => router.back()}>
        <ArrowLeft size={24} color={theme.textPrimary} />
      </AnimatedPressable>

      <Text style={s.title}>{isEditing ? 'Edit Product' : 'New Product'}</Text>

      {/* Basic Info */}
      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Product Name *</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholderTextColor={theme.textTertiary} />
      </View>

      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 8, marginBottom: 16 }}>
          <Text style={s.label}>Brand *</Text>
          <TextInput style={s.input} value={brand} onChangeText={setBrand} placeholderTextColor={theme.textTertiary} />
        </View>
        <View style={{ flex: 1, marginLeft: 8, marginBottom: 16 }}>
          <Text style={s.label}>Price</Text>
          <TextInput style={s.input} value={price} onChangeText={setPrice} keyboardType="numeric" placeholderTextColor={theme.textTertiary} />
        </View>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Category *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map(c => (
            <AnimatedPressable
              key={c.id}
              style={[s.catBadge, categoryId === c.id && s.catBadgeActive]}
              onPress={() => setCategoryId(c.id)}
            >
              <Text style={[s.catBadgeText, categoryId === c.id && s.catBadgeTextActive]}>{c.name}</Text>
            </AnimatedPressable>
          ))}
        </ScrollView>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Description (Attributes) *</Text>
        <Text style={s.hint}>Used by AI (e.g. "No Added Sugar, High Protein")</Text>
        <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} multiline placeholderTextColor={theme.textTertiary} />
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Ingredients</Text>
        <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} value={ingredients} onChangeText={setIngredients} multiline placeholderTextColor={theme.textTertiary} />
      </View>

      {/* Nutrition Facts */}
      <Text style={s.sectionTitle}>Nutrition Facts (per 100g/serving)</Text>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 4, marginBottom: 12 }}><Text style={s.label}>Calories</Text><TextInput style={s.input} value={calories} onChangeText={setCalories} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Protein (g)</Text><TextInput style={s.input} value={protein} onChangeText={setProtein} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Carbs (g)</Text><TextInput style={s.input} value={carbs} onChangeText={setCarbs} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginLeft: 4, marginBottom: 12 }}><Text style={s.label}>Fat (g)</Text><TextInput style={s.input} value={fat} onChangeText={setFat} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
      </View>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 4, marginBottom: 12 }}><Text style={s.label}>Total Sugar(g)</Text><TextInput style={s.input} value={totalSugar} onChangeText={setTotalSugar} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Added Sugar(g)</Text><TextInput style={s.input} value={addedSugar} onChangeText={setAddedSugar} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Sat. Fat(g)</Text><TextInput style={s.input} value={saturatedFat} onChangeText={setSaturatedFat} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginLeft: 4, marginBottom: 12 }}><Text style={s.label}>Fiber (g)</Text><TextInput style={s.input} value={dietaryFiber} onChangeText={setDietaryFiber} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
      </View>
      <View style={{ width: '25%', marginBottom: 12 }}>
        <Text style={s.label}>Sodium (mg)</Text>
        <TextInput style={s.input} value={sodium} onChangeText={setSodium} keyboardType="numeric" placeholderTextColor={theme.textTertiary} />
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Nutrition Label Text</Text>
        <Text style={s.hint}>Raw text from nutrition label for AI consumption.</Text>
        <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} value={nutritionText} onChangeText={setNutritionText} multiline placeholderTextColor={theme.textTertiary} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginTop: 8 }}>
        <Text style={s.sectionTitle}>External Links</Text>
        <AnimatedPressable style={{ padding: 4 }} onPress={addLink}><Plus size={22} color={theme.primary} /></AnimatedPressable>
      </View>
      {links.map((link, index) => (
        <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <TextInput
            style={[s.input, { flex: 1, marginRight: 8 }]}
            placeholder="Store Name"
            placeholderTextColor={theme.textTertiary}
            value={link.storeName}
            onChangeText={(v) => updateLink(index, 'storeName', v)}
          />
          <TextInput
            style={[s.input, { flex: 2, marginRight: 8 }]}
            placeholder="URL (https://...)"
            placeholderTextColor={theme.textTertiary}
            value={link.url}
            onChangeText={(v) => updateLink(index, 'url', v)}
          />
          <TouchableOpacity onPress={() => removeLink(index)} style={{ padding: 8 }}>
            <Trash2 size={20} color={theme.error} />
          </TouchableOpacity>
        </View>
      ))}
      {links.length === 0 && <Text style={s.hint}>No links added yet.</Text>}

      {/* Images Section */}
      <Text style={[s.sectionTitle, { marginTop: 16 }]}>Images</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24, marginTop: 8 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={s.label}>Main Image</Text>
          <AnimatedPressable style={s.imagePicker} onPress={() => pickImage('main')}>
            {mainImageUri ? (
              <Image source={{ uri: mainImageUri }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <View style={{ alignItems: 'center' }}><Camera size={24} color={theme.textSecondary} /></View>
            )}
          </AnimatedPressable>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={s.label}>Nutrition Label</Text>
          <AnimatedPressable style={s.imagePicker} onPress={() => pickImage('nutrition')}>
            {nutritionImageUri ? (
              <Image source={{ uri: nutritionImageUri }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <View style={{ alignItems: 'center' }}><Camera size={24} color={theme.textSecondary} /></View>
            )}
          </AnimatedPressable>
        </View>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={s.label}>Additional Images</Text>
        <TouchableOpacity onPress={() => pickImage('additional')}><Plus size={20} color={theme.primary} /></TouchableOpacity>
      </View>
      <ScrollView horizontal style={{ marginBottom: 16 }}>
        {additionalImages.map((img, i) => (
          <View key={i} style={{ marginRight: 12, position: 'relative' }}>
            <Image source={{ uri: img.url }} style={{ width: 80, height: 80, borderRadius: RADIUS.sm, backgroundColor: theme.surfaceElevated }} />
            <TouchableOpacity style={{ position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(239,68,68,0.9)', borderRadius: 12, padding: 4 }} onPress={() => removeAdditionalImage(i)}>
              <Trash2 size={16} color="white" />
            </TouchableOpacity>
          </View>
        ))}
        {additionalImages.length === 0 && <Text style={s.hint}>No additional images.</Text>}
      </ScrollView>

      <AnimatedPressable
        style={{ backgroundColor: theme.primary, flexDirection: 'row', padding: 16, borderRadius: RADIUS.lg, justifyContent: 'center', alignItems: 'center', marginTop: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 }}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? <ActivityIndicator color="#fff" /> : (
          <>
            <Save color="#fff" size={20} />
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16, marginLeft: 8 }}>Save Product</Text>
          </>
        )}
      </AnimatedPressable>
      <View style={{ height: 60 }} />
    </ScrollView>
    </SafeAreaView>
  );
}

// Styles now inline via `s` object built from theme inside the component
