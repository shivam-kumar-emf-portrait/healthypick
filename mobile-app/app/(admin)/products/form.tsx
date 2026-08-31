import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, ActivityIndicator, Alert, Image, TouchableOpacity, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Save, ArrowLeft, Plus, Trash2, Check, X, RefreshCw } from 'lucide-react-native';
import { api, uploadImage } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { useTheme } from '../../../context/ThemeContext';
import { useRefreshStore } from '../../../store/refreshStore';

const ImageUploaderUI = ({ title, aspect, pendingFile, confirmedFile, existingUrl, isExistingRemoved, onPick, onConfirm, onCancel, onRemoveConfirmed, onRemoveExisting, theme }: any) => {
  const ratio = aspect[0] / aspect[1];
  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</Text>
      
      {pendingFile ? (
        <View style={{ width: '100%', aspectRatio: ratio, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 2, borderColor: theme.primary }}>
          <Image source={{ uri: pendingFile.uri }} style={{ width: '100%', height: '100%', resizeMode: 'contain' }} />
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, justifyContent: 'space-around' }}>
            <TouchableOpacity onPress={onCancel} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Trash2 color="#ef4444" size={20} />
              <Text style={{ color: '#ef4444', fontWeight: 'bold', marginLeft: 4 }}>Remove</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onPick} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <RefreshCw color="#fff" size={20} />
              <Text style={{ color: '#fff', fontWeight: 'bold', marginLeft: 4 }}>Replace</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Check color="#3b82f6" size={20} />
              <Text style={{ color: '#3b82f6', fontWeight: 'bold', marginLeft: 4 }}>Confirm ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : confirmedFile ? (
        <View style={{ width: '100%', aspectRatio: ratio, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border }}>
          <Image source={{ uri: confirmedFile.uri }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
          <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row' }}>
            <TouchableOpacity onPress={onPick} style={{ backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20, marginRight: 8 }}>
              <RefreshCw color="#fff" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onRemoveConfirmed} style={{ backgroundColor: 'rgba(239,68,68,0.9)', padding: 8, borderRadius: 20 }}>
              <Trash2 color="#fff" size={16} />
            </TouchableOpacity>
          </View>
          <View style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(34,197,94,0.9)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✓ Ready</Text>
          </View>
        </View>
      ) : (!isExistingRemoved && existingUrl) ? (
        <View style={{ width: '100%', aspectRatio: ratio, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border }}>
          <Image source={{ uri: existingUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
          <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row' }}>
            <TouchableOpacity onPress={onPick} style={{ backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20, marginRight: 8 }}>
              <RefreshCw color="#fff" size={16} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onRemoveExisting} style={{ backgroundColor: 'rgba(239,68,68,0.9)', padding: 8, borderRadius: 20 }}>
              <Trash2 color="#fff" size={16} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <AnimatedPressable
          style={{ width: '100%', aspectRatio: ratio, borderRadius: RADIUS.md, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.border, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center' }}
          onPress={onPick}
        >
          <Camera size={32} color={theme.textSecondary} />
          <Text style={{ color: theme.textSecondary, marginTop: 8, fontSize: 14, fontWeight: '600' }}>Select Image</Text>
        </AnimatedPressable>
      )}
    </View>
  );
};

export default function ProductForm() {
  const { theme, isDark } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const isEditing = id !== 'new';
  const triggerProductRefresh = useRefreshStore(state => state.triggerProductRefresh);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [price, setPrice] = useState('');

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

  const [links, setLinks] = useState<{ id?: string, storeName: string, url: string }[]>([]);

  // Main Image States
  const [existingMainImageUrl, setExistingMainImageUrl] = useState('');
  const [existingMainImagePath, setExistingMainImagePath] = useState('');
  const [pendingMainImageFile, setPendingMainImageFile] = useState<any>(null);
  const [confirmedMainImageFile, setConfirmedMainImageFile] = useState<any>(null);
  const [isMainRemoved, setIsMainRemoved] = useState(false);

  // Nutrition Image States
  const [existingNutritionImageUrl, setExistingNutritionImageUrl] = useState('');
  const [existingNutritionImagePath, setExistingNutritionImagePath] = useState('');
  const [pendingNutritionImageFile, setPendingNutritionImageFile] = useState<any>(null);
  const [confirmedNutritionImageFile, setConfirmedNutritionImageFile] = useState<any>(null);
  const [isNutritionRemoved, setIsNutritionRemoved] = useState(false);

  // Additional Images States
  const [additionalImages, setAdditionalImages] = useState<{ id?: string, url: string, path?: string, pendingFile?: any, confirmedFile?: any }[]>([]);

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
        
        setExistingMainImageUrl(p.mainImageUrl || '');
        setExistingMainImagePath(p.mainImagePath || '');
        setExistingNutritionImageUrl(p.nutritionImageUrl || '');
        setExistingNutritionImagePath(p.nutritionImagePath || '');
        
        if (p.links) setLinks(p.links);
        if (p.images) setAdditionalImages(p.images.map((img: any) => ({ ...img })));
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async (type: 'main' | 'nutrition' | 'additional') => {
    let options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    };

    if (type === 'main' || type === 'additional') {
      options.aspect = [1, 1];
    }
    // For 'nutrition', omit 'aspect' to allow free cropping

    let result = await ImagePicker.launchImageLibraryAsync(options);

    if (!result.canceled) {
      if (type === 'main') {
        setPendingMainImageFile(result.assets[0]);
      } else if (type === 'nutrition') {
        setPendingNutritionImageFile(result.assets[0]);
      } else {
        setAdditionalImages([...additionalImages, { url: '', pendingFile: result.assets[0] }]);
      }
    }
  };

  const addLink = () => setLinks([...links, { storeName: '', url: '' }]);
  const updateLink = (index: number, field: 'storeName' | 'url', value: string) => {
    const newLinks = [...links];
    newLinks[index][field] = value;
    setLinks(newLinks);
  };
  const removeLink = (index: number) => setLinks(links.filter((_, i) => i !== index));

  const handleSave = async () => {
    if (!name || !brand || !categoryId || !description) {
      return Alert.alert('Error', 'Name, Brand, Category, and Description are required');
    }
    if (pendingMainImageFile || pendingNutritionImageFile || additionalImages.some(img => img.pendingFile)) {
      return Alert.alert('Notice', 'Please confirm the selected image before saving.');
    }
    
    setSaving(true);
    
    try {
      let finalMainImgUrl = isMainRemoved ? null : existingMainImageUrl;
      let finalMainImgPath = isMainRemoved ? null : existingMainImagePath;
      let finalNutrImgUrl = isNutritionRemoved ? null : existingNutritionImageUrl;
      let finalNutrImgPath = isNutritionRemoved ? null : existingNutritionImagePath;

      // Upload main image if new
      if (confirmedMainImageFile) {
        const uploadRes = await uploadImage('/images/product-main', confirmedMainImageFile.uri, 'main.jpg');
        finalMainImgUrl = uploadRes.url;
        finalMainImgPath = uploadRes.path;
      }

      // Upload nutrition image if new (Fixed endpoint to match backend @Post('nutrition'))
      if (confirmedNutritionImageFile) {
        const uploadRes = await uploadImage('/images/nutrition', confirmedNutritionImageFile.uri, 'nutrition.jpg');
        finalNutrImgUrl = uploadRes.url;
        finalNutrImgPath = uploadRes.path;
      }

      // Upload additional images (Fixed endpoint to match backend @Post('product-additional'))
      const uploadedAdditionalImages = await Promise.all(additionalImages.filter(img => !img.pendingFile).map(async (img) => {
        if (img.confirmedFile) {
          const uploadRes = await uploadImage('/images/product-additional', img.confirmedFile.uri, 'add.jpg');
          return { url: uploadRes.url, path: uploadRes.path };
        }
        return { id: img.id, url: img.url, path: img.path };
      }));

      // Strip ₹ or any other characters from price before sending
      const cleanPrice = price ? parseFloat(price.replace(/[^0-9.]/g, '')) : undefined;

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
        price: cleanPrice,
        mainImageUrl: finalMainImgUrl || undefined,
        mainImagePath: finalMainImgPath || undefined,
        nutritionImageUrl: finalNutrImgUrl || undefined,
        nutritionImagePath: finalNutrImgPath || undefined,
        links: links.filter(l => l.storeName && l.url),
        images: uploadedAdditionalImages,
      };

      if (isEditing) {
        await api.patch(`/products/${id}`, payload);
        Alert.alert('Success', 'Product updated successfully.');
      } else {
        await api.post('/products', payload);
        Alert.alert('Success', 'Product created successfully.');
      }

      triggerProductRefresh();
      router.back();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Upload Error', error.message || 'Failed to save product. Please try again.');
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
  };

  if (loading) return <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}><ActivityIndicator size="large" color={theme.primary} /></SafeAreaView>;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
    <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView style={s.container}>
        <AnimatedPressable style={{ marginBottom: 16 }} onPress={() => router.back()}>
        <ArrowLeft size={24} color={theme.textPrimary} />
      </AnimatedPressable>

      <Text style={s.title}>{isEditing ? 'Edit Product' : 'New Product'}</Text>

      {/* Main Image Uploader */}
      <ImageUploaderUI
        title="Main Image (1:1)"
        aspect={[1, 1]}
        pendingFile={pendingMainImageFile}
        confirmedFile={confirmedMainImageFile}
        existingUrl={existingMainImageUrl}
        isExistingRemoved={isMainRemoved}
        onPick={() => pickImage('main')}
        onConfirm={() => { setConfirmedMainImageFile(pendingMainImageFile); setPendingMainImageFile(null); }}
        onCancel={() => setPendingMainImageFile(null)}
        onRemoveConfirmed={() => Alert.alert('Remove', 'Are you sure?', [{text: 'Cancel', style: 'cancel'}, {text: 'Remove', style: 'destructive', onPress: () => setConfirmedMainImageFile(null)}])}
        onRemoveExisting={() => Alert.alert('Remove', 'Are you sure?', [{text: 'Cancel', style: 'cancel'}, {text: 'Remove', style: 'destructive', onPress: () => setIsMainRemoved(true)}])}
        theme={theme}
      />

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
          <Text style={s.label}>Price (INR)</Text>
          <TextInput style={s.input} value={price} onChangeText={(val) => {
            const num = val.replace(/[^0-9.]/g, '');
            setPrice(num ? `₹ ${num}` : '');
          }} keyboardType="numeric" placeholder="₹ 0.00" placeholderTextColor={theme.textTertiary} />
        </View>
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={s.label}>Category *</Text>
        <TextInput 
          style={[s.input, { marginBottom: 8 }]} 
          value={categorySearchQuery} 
          onChangeText={setCategorySearchQuery} 
          placeholder="Search categories..." 
          placeholderTextColor={theme.textTertiary} 
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.filter(c => c.name.toLowerCase().includes(categorySearchQuery.toLowerCase())).map(c => (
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

      <Text style={s.sectionTitle}>Nutrition Facts (per 100g/serving)</Text>
      
      {/* Nutrition Image Uploader */}
      <ImageUploaderUI
        title="Nutrition Label Image (Free Crop)"
        aspect={[3, 4]} // Fallback for UI container ratio
        pendingFile={pendingNutritionImageFile}
        confirmedFile={confirmedNutritionImageFile}
        existingUrl={existingNutritionImageUrl}
        isExistingRemoved={isNutritionRemoved}
        onPick={() => pickImage('nutrition')}
        onConfirm={() => { setConfirmedNutritionImageFile(pendingNutritionImageFile); setPendingNutritionImageFile(null); }}
        onCancel={() => setPendingNutritionImageFile(null)}
        onRemoveConfirmed={() => Alert.alert('Remove', 'Are you sure?', [{text: 'Cancel', style: 'cancel'}, {text: 'Remove', style: 'destructive', onPress: () => setConfirmedNutritionImageFile(null)}])}
        onRemoveExisting={() => Alert.alert('Remove', 'Are you sure?', [{text: 'Cancel', style: 'cancel'}, {text: 'Remove', style: 'destructive', onPress: () => setIsNutritionRemoved(true)}])}
        theme={theme}
      />

      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 4, marginBottom: 12 }}><Text style={s.label}>Calories</Text><TextInput style={s.input} value={calories} onChangeText={setCalories} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Protein (g)</Text><TextInput style={s.input} value={protein} onChangeText={setProtein} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Carbs (g)</Text><TextInput style={s.input} value={carbs} onChangeText={setCarbs} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginLeft: 4, marginBottom: 12 }}><Text style={s.label}>Fat (g)</Text><TextInput style={s.input} value={fat} onChangeText={setFat} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
      </View>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1, marginRight: 4, marginBottom: 12 }}><Text style={s.label}>Total Sugar</Text><TextInput style={s.input} value={totalSugar} onChangeText={setTotalSugar} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
        <View style={{ flex: 1, marginHorizontal: 4, marginBottom: 12 }}><Text style={s.label}>Added Sugar</Text><TextInput style={s.input} value={addedSugar} onChangeText={setAddedSugar} keyboardType="numeric" placeholderTextColor={theme.textTertiary} /></View>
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

      {/* Additional Images Section */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginTop: 16 }}>
        <Text style={s.sectionTitle}>Additional Images (1:1)</Text>
        <TouchableOpacity onPress={() => pickImage('additional')} style={{ backgroundColor: theme.primaryGlow, padding: 8, borderRadius: 20 }}>
          <Plus size={20} color={theme.primary} />
        </TouchableOpacity>
      </View>
      
      {additionalImages.map((img, i) => (
        <View key={i} style={{ marginBottom: 16 }}>
          <ImageUploaderUI
            title={`Additional Image ${i + 1}`}
            aspect={[1, 1]}
            pendingFile={img.pendingFile}
            confirmedFile={img.confirmedFile}
            existingUrl={img.url}
            isExistingRemoved={false}
            onPick={() => {}} // Disabled picking again for this slot
            onConfirm={() => {
              const newImgs = [...additionalImages];
              newImgs[i].confirmedFile = newImgs[i].pendingFile;
              newImgs[i].pendingFile = null;
              setAdditionalImages(newImgs);
            }}
            onCancel={() => {
              setAdditionalImages(additionalImages.filter((_, idx) => idx !== i));
            }}
            onRemoveConfirmed={() => {
              Alert.alert('Remove', 'Are you sure?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => setAdditionalImages(additionalImages.filter((_, idx) => idx !== i)) }
              ]);
            }}
            onRemoveExisting={() => {
              Alert.alert('Remove', 'Are you sure?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => setAdditionalImages(additionalImages.filter((_, idx) => idx !== i)) }
              ]);
            }}
            theme={theme}
          />
        </View>
      ))}

      {additionalImages.length === 0 && <Text style={s.hint}>No additional images.</Text>}

      <AnimatedPressable
        style={{ backgroundColor: saving ? theme.textTertiary : theme.primary, flexDirection: 'row', padding: 16, borderRadius: RADIUS.lg, justifyContent: 'center', alignItems: 'center', marginTop: 16, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 }}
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
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
